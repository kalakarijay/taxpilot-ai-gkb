import type { PromptPair } from '@taxpilot/shared';

export interface AiCompletion {
  text: string;
  model: string;
  promptTokens: number;
  outputTokens: number;
  latencyMs: number;
}
export interface AiProviderAdapter {
  readonly name: string;
  complete(prompt: PromptPair, opts?: { json?: boolean; model?: string }): Promise<AiCompletion>;
}
export const AI_PROVIDER = Symbol('AI_PROVIDER');
