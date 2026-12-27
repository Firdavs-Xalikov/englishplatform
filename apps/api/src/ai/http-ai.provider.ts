import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AIProvider, ChatMessage } from './ai-provider.interface';

/**
 * OpenAI-compatible chat-completions provider.
 * Configure via env: AI_BASE_URL, AI_API_KEY, AI_MODEL.
 * Works with OpenAI, OpenRouter, Together, local Ollama, etc.
 */
@Injectable()
export class HttpAIProvider implements AIProvider {
  name = 'http';
  private logger = new Logger(HttpAIProvider.name);

  constructor(private config: ConfigService) {}

  private get baseUrl() {
    return this.config.get<string>('AI_BASE_URL', 'https://api.openai.com/v1');
  }
  private get apiKey() {
    return this.config.get<string>('AI_API_KEY', '');
  }
  private get model() {
    return this.config.get<string>('AI_MODEL', 'gpt-4o-mini');
  }

  async chat(messages: ChatMessage[]): Promise<string> {
    const res = await fetch(`${this.baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify({ model: this.model, messages, temperature: 0.4 }),
    });
    if (!res.ok) {
      const text = await res.text();
      this.logger.warn(
        `AI provider error ${res.status}: ${text.slice(0, 200)}`,
      );
      throw new Error(`AI provider error ${res.status}`);
    }
    const data: any = await res.json();
    return data.choices?.[0]?.message?.content ?? '';
  }
}
