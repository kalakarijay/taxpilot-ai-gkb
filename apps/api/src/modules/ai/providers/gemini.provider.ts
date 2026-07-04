import { Injectable } from '@nestjs/common';
import type { AiProviderAdapter, AiCompletion } from '../ai.interface';
import type { PromptPair } from '@taxpilot/shared';

/** Google Gemini adapter. SDK imported lazily. */
@Injectable()
export class GeminiProvider implements AiProviderAdapter {
  readonly name = 'gemini';

  async complete(prompt: PromptPair, opts?: { model?: string }): Promise<AiCompletion> {
    const started = Date.now();
    const { GoogleGenerativeAI } = await import('@google/generative-ai').catch(() => {
      throw new Error('Install `@google/generative-ai` to use AI_DRIVER=gemini');
    });
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY ?? '');
    const modelName = opts?.model ?? 'gemini-1.5-pro';
    const model = genAI.getGenerativeModel({ model: modelName, systemInstruction: prompt.system });
    const res = await model.generateContent(prompt.user);
    const text = res.response.text();
    return {
      text, model: modelName,
      promptTokens: res.response.usageMetadata?.promptTokenCount ?? 0,
      outputTokens: res.response.usageMetadata?.candidatesTokenCount ?? 0,
      latencyMs: Date.now() - started,
    };
  }
}
