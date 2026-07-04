import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { AI_PROVIDER, type AiProviderAdapter } from './ai.interface';
import {
  PROMPT_BUILDERS, type NoticeContext, type AiAnalysisType,
} from '@taxpilot/shared';
import { AiProvider as AiProviderEnum, Prisma } from '@taxpilot/database';

// Analysis types whose prompts request JSON output.
const JSON_TYPES = new Set<AiAnalysisType>([
  'SUMMARY', 'RISK', 'LEGAL_RESEARCH', 'REQUIRED_DOCUMENTS', 'DEFENCE_STRATEGY',
]);

@Injectable()
export class AiService {
  constructor(
    private readonly prisma: PrismaService,
    @Inject(AI_PROVIDER) private readonly provider: AiProviderAdapter,
  ) {}

  private providerEnum(): AiProviderEnum {
    switch (this.provider.name) {
      case 'openai': return AiProviderEnum.OPENAI;
      case 'anthropic': return AiProviderEnum.ANTHROPIC;
      case 'gemini': return AiProviderEnum.GEMINI;
      default: return AiProviderEnum.STUB;
    }
  }

  /** Build the notice context object consumed by the prompt library. */
  private async buildContext(noticeId: string, orgId: string): Promise<{ ctx: NoticeContext; clientName: string }> {
    const notice = await this.prisma.notice.findFirst({
      where: { id: noticeId, orgId },
      include: { client: true },
    });
    if (!notice) throw new NotFoundException('Notice not found');
    return {
      clientName: notice.client.businessName,
      ctx: {
        noticeType: notice.noticeType,
        noticeNumber: notice.noticeNumber,
        taxPeriod: notice.taxPeriod,
        gstin: notice.gstin,
        demandAmount: notice.demandAmount ? Number(notice.demandAmount) : null,
        issuedDate: notice.issuedDate?.toISOString().slice(0, 10) ?? null,
        dueDate: notice.dueDate?.toISOString().slice(0, 10) ?? null,
        clientName: notice.client.businessName,
        ocrText: notice.ocrText ?? notice.summary ?? 'No OCR text extracted yet.',
      },
    };
  }

  /** Run one analysis type against a notice, persist the result and consume a credit. */
  async analyze(orgId: string, noticeId: string, type: AiAnalysisType, extra?: { grounds?: string }) {
    const { ctx } = await this.buildContext(noticeId, orgId);

    const builder = PROMPT_BUILDERS[type];
    const prompt =
      type === 'DRAFT_REPLY'
        ? (builder as typeof PROMPT_BUILDERS.DRAFT_REPLY)(ctx, { grounds: extra?.grounds })
        : type === 'LEGAL_RESEARCH'
          ? (builder as typeof PROMPT_BUILDERS.LEGAL_RESEARCH)(ctx, extra?.grounds)
          : (builder as (c: NoticeContext) => { system: string; user: string })(ctx);

    const wantJson = JSON_TYPES.has(type);
    const completion = await this.provider.complete(prompt, { json: wantJson });

    let structured: Prisma.InputJsonValue = { raw: completion.text };
    if (wantJson) {
      const parsed = this.extractJson(completion.text);
      structured = parsed ?? { raw: completion.text, parseError: true };
    }

    const analysis = await this.prisma.aiAnalysis.create({
      data: {
        orgId, noticeId, type, provider: this.providerEnum(), model: completion.model,
        prompt: prompt.user, result: structured, resultText: completion.text,
        promptTokens: completion.promptTokens, outputTokens: completion.outputTokens,
        costCents: Math.ceil((completion.promptTokens + completion.outputTokens) / 1000),
        latencyMs: completion.latencyMs,
      },
    });

    // Consume 1 credit per analysis (best-effort running balance).
    const last = await this.prisma.creditTxn.findFirst({ where: { orgId }, orderBy: { createdAt: 'desc' } });
    const balance = (last?.balance ?? 0) - 1;
    await this.prisma.creditTxn.create({
      data: { orgId, type: 'CONSUME', amount: -1, balance, reason: `AI ${type}`, refType: 'ai', refId: analysis.id },
    });

    // Snapshot summary text onto the notice for quick display.
    if (type === 'SUMMARY') {
      const headline = (structured as any)?.headline ?? completion.text.slice(0, 240);
      await this.prisma.notice.update({ where: { id: noticeId }, data: { summary: headline } });
    }
    if (type === 'RISK') {
      const level = (structured as any)?.level;
      if (['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'].includes(level)) {
        await this.prisma.notice.update({ where: { id: noticeId }, data: { riskLevel: level } });
      }
    }

    return analysis;
  }

  async analyzeMany(orgId: string, noticeId: string, types: AiAnalysisType[], extra?: { grounds?: string }) {
    const results = [];
    for (const t of types) results.push(await this.analyze(orgId, noticeId, t, extra));
    return results;
  }

  listForNotice(orgId: string, noticeId: string) {
    return this.prisma.aiAnalysis.findMany({ where: { orgId, noticeId }, orderBy: { createdAt: 'desc' } });
  }

  /**
   * Robustly extract a JSON object from an LLM response: tolerates markdown
   * code fences and prose before/after the object.
   */
  private extractJson(text: string): Prisma.InputJsonValue | null {
    const candidates: string[] = [];
    const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/i)?.[1];
    if (fenced) candidates.push(fenced.trim());
    candidates.push(text.trim());
    const first = text.indexOf('{');
    const last = text.lastIndexOf('}');
    if (first !== -1 && last > first) candidates.push(text.slice(first, last + 1));
    for (const c of candidates) {
      try {
        const v = JSON.parse(c);
        if (v && typeof v === 'object') return v;
      } catch { /* try next */ }
    }
    return null;
  }
}
