import { Injectable, Logger } from '@nestjs/common';
import type { AiProviderAdapter, AiCompletion } from '../ai.interface';
import type { PromptPair } from '@taxpilot/shared';

/**
 * Anthropic (Claude) adapter — the production AI driver.
 * Model via AI_DEFAULT_MODEL (default: claude-sonnet-5).
 * Retries transient errors (429/5xx/overloaded) with exponential backoff.
 */
@Injectable()
export class AnthropicProvider implements AiProviderAdapter {
  readonly name = 'anthropic';
  private readonly logger = new Logger('AnthropicProvider');

  async complete(prompt: PromptPair, opts?: { model?: string; json?: boolean }): Promise<AiCompletion> {
    const started = Date.now();
    if (!process.env.ANTHROPIC_API_KEY) {
      throw new Error('ANTHROPIC_API_KEY is not set. Add it in your environment (Render dashboard → taxpilot-api → Environment).');
    }
    const { default: Anthropic } = await import('@anthropic-ai/sdk').catch(() => {
      throw new Error('Install `@anthropic-ai/sdk` to use AI_DRIVER=anthropic');
    });
    const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
    const model = opts?.model ?? process.env.AI_DEFAULT_MODEL ?? 'claude-sonnet-5';

    const maxAttempts = 3;
    let lastError: unknown;
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        const res = await client.messages.create({
          model,
          max_tokens: 4096,
          system: prompt.system,
          messages: [{ role: 'user', content: prompt.user }],
        });
        const text = res.content.map((b: any) => (b.type === 'text' ? b.text : '')).join('');
        return {
          text,
          model,
          promptTokens: res.usage?.input_tokens ?? 0,
          outputTokens: res.usage?.output_tokens ?? 0,
          latencyMs: Date.now() - started,
        };
      } catch (err: any) {
        lastError = err;
        const status = err?.status ?? err?.response?.status;
        const retriable = status === 429 || status === 529 || (status >= 500 && status < 600) || err?.name === 'APIConnectionError';
        if (!retriable || attempt === maxAttempts) break;
        const delay = 1000 * 2 ** (attempt - 1);
        this.logger.warn(`Anthropic call failed (status ${status}), retry ${attempt}/${maxAttempts - 1} in ${delay}ms`);
        await new Promise((r) => setTimeout(r, delay));
      }
    }
    const msg = (lastError as any)?.message ?? String(lastError);
    throw new Error(`Anthropic request failed: ${msg}`);
  }
}
