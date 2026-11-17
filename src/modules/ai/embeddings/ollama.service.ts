import { env } from '../../../config/env';
import { logger } from '../../../core/logger/logger';
import { AI_CONSTANTS } from '../ai-shared/ai.constants';

export interface OllamaHealthStatus {
  isHealthy: boolean;
  baseUrl: string;
  version?: string;
  models: string[];
}

export interface OllamaChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export class OllamaService {
  private readonly baseUrl: string;

  constructor(baseUrl?: string) {
    this.baseUrl = (baseUrl ?? env.OLLAMA_BASE_URL).replace(/\/+$/, '');
  }

  public getBaseUrl(): string {
    return this.baseUrl;
  }

  public async checkHealth(): Promise<OllamaHealthStatus> {
    try {
      const response = await fetch(`${this.baseUrl}/api/tags`, {
        method: 'GET',
        headers: { 'Accept': 'application/json' },
      });

      if (!response.ok) {
        return {
          isHealthy: false,
          baseUrl: this.baseUrl,
          models: [],
        };
      }

      const data = (await response.json()) as { models?: Array<{ name: string }> };
      const models = (data.models || []).map((m) => m.name);

      return {
        isHealthy: true,
        baseUrl: this.baseUrl,
        models,
      };
    } catch (error) {
      logger.warn(`Ollama service check failed at ${this.baseUrl}: ${(error as Error).message}`);
      return {
        isHealthy: false,
        baseUrl: this.baseUrl,
        models: [],
      };
    }
  }

  public async listModels(): Promise<string[]> {
    const health = await this.checkHealth();
    return health.models;
  }

  public async isModelAvailable(modelName: string): Promise<boolean> {
    const models = await this.listModels();
    const normalizedTarget = modelName.toLowerCase();
    return models.some((m) => m.toLowerCase().includes(normalizedTarget));
  }

  public async generateEmbedding(
    prompt: string,
    modelName: string = AI_CONSTANTS.DEFAULT_EMBED_MODEL
  ): Promise<number[]> {
    try {
      // Ollama embedding endpoint: POST /api/embeddings { model, prompt }
      const response = await fetch(`${this.baseUrl}/api/embeddings`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: modelName,
          prompt,
        }),
      });

      if (!response.ok) {
        throw new Error(`Ollama embeddings HTTP error: ${response.status} ${response.statusText}`);
      }

      const data = (await response.json()) as { embedding?: number[] };
      if (!data.embedding || !Array.isArray(data.embedding)) {
        throw new Error('Ollama returned invalid embedding payload');
      }

      return data.embedding;
    } catch (error) {
      throw new Error(`Failed to generate embedding with Ollama model '${modelName}': ${(error as Error).message}`);
    }
  }

  public async chatCompletion(
    messages: OllamaChatMessage[],
    modelName: string = AI_CONSTANTS.DEFAULT_CHAT_MODEL,
    options?: Record<string, unknown>
  ): Promise<{
    message: OllamaChatMessage;
    totalDuration?: number;
    promptEvalCount?: number;
    evalCount?: number;
  }> {
    try {
      const response = await fetch(`${this.baseUrl}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: modelName,
          messages,
          stream: false,
          options,
        }),
      });

      if (!response.ok) {
        throw new Error(`Ollama chat HTTP error: ${response.status} ${response.statusText}`);
      }

      const data = (await response.json()) as {
        message: OllamaChatMessage;
        total_duration?: number;
        prompt_eval_count?: number;
        eval_count?: number;
      };

      return {
        message: data.message,
        totalDuration: data.total_duration,
        promptEvalCount: data.prompt_eval_count,
        evalCount: data.eval_count,
      };
    } catch (error) {
      throw new Error(`Ollama chat completion failed with model '${modelName}': ${(error as Error).message}`);
    }
  }
}
