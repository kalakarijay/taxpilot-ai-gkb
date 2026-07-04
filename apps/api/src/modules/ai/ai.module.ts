import { Global, Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AI_PROVIDER } from './ai.interface';
import { StubAiProvider } from './providers/stub.provider';
import { OpenAiProvider } from './providers/openai.provider';
import { AnthropicProvider } from './providers/anthropic.provider';
import { GeminiProvider } from './providers/gemini.provider';
import { AiService } from './ai.service';

@Global()
@Module({
  providers: [
    StubAiProvider, OpenAiProvider, AnthropicProvider, GeminiProvider,
    {
      provide: AI_PROVIDER,
      inject: [ConfigService, StubAiProvider, OpenAiProvider, AnthropicProvider, GeminiProvider],
      useFactory: (c: ConfigService, stub: StubAiProvider, openai: OpenAiProvider, anthropic: AnthropicProvider, gemini: GeminiProvider) => {
        switch (c.get('drivers.ai')) {
          case 'openai': return openai;
          case 'anthropic': return anthropic;
          case 'gemini': return gemini;
          default: return stub;
        }
      },
    },
    AiService,
  ],
  exports: [AiService],
})
export class AiModule {}
