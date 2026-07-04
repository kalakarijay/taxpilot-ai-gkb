import { Injectable } from '@nestjs/common';
import type { AiProviderAdapter, AiCompletion } from '../ai.interface';
import type { PromptPair } from '@taxpilot/shared';

/** OpenAI adapter. SDK imported lazily so it is optional unless AI_DRIVER=openai. */
@Injectable()
export class OpenAiProvider implements AiProviderAdapter {
  readonly name = 'openai';

  async complete(prompt: PromptPair, opts?: { json?: boolean; model?: string }): Promise<AiCompletion> {
    const started = Date.now();
    const { default: OpenAI } = await import('openai').catch(() => {
      throw new Error('Install `openai` to use AI_DRIVER=openai');
    });
    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const model = opts?.model ?? process.env.AI_DEFAULT_MODEL ?? 'gpt-5';
    const res = await client.chat.completions.create({
      model,
      messages: [
        { role: 'system', content: prompt.system },
        { role: 'user', content: prompt.user },
      ],
      response_format: opts?.json ? { type: 'json_object' } : undefined,
      temperature: 0.2,
    });
    return {
      text: res.choices[0]?.message?.content ?? '',
      model,
      promptTokens: res.usage?.prompt_tokens ?? 0,
      outputTokens: res.usage?.completion_tokens ?? 0,
      latencyMs: Date.now() - started,
    };
  }
}
