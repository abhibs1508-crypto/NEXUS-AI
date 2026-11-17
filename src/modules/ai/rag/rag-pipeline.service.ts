import { RetrievalService } from '../retrieval/retrieval.service';
import { ContextBuilderService } from '../retrieval/context-builder.service';
import { VectorSearchService } from '../vector-db/vector-search.service';
import { EmbeddingService } from '../embeddings/embedding.service';
import { CitationFormatterEngine } from '../ai-engines/citation-formatter.engine';
import { AI_CONSTANTS } from '../ai-shared/ai.constants';
import { RagPromptPayload, RagRetrievalQuery } from '../ai-shared/ai.types';

export class RagPipelineService {
  private readonly vectorSearchService: VectorSearchService;
  private readonly embeddingService: EmbeddingService;
  private readonly contextBuilderService: ContextBuilderService;

  constructor(
    vectorSearchService?: VectorSearchService,
    embeddingService?: EmbeddingService,
    contextBuilderService?: ContextBuilderService,
    _retrievalService?: RetrievalService
  ) {
    this.vectorSearchService = vectorSearchService ?? new VectorSearchService();
    this.embeddingService = embeddingService ?? new EmbeddingService();
    this.contextBuilderService = contextBuilderService ?? new ContextBuilderService();
  }

  public async constructRagPayload(
    params: RagRetrievalQuery,
    customSystemPrompt?: string
  ): Promise<RagPromptPayload> {
    const {
      query,
      organizationId,
      targetCollections = ['documents', 'policies', 'knowledge'],
      topK = AI_CONSTANTS.DEFAULT_TOP_K,
      scoreThreshold = AI_CONSTANTS.DEFAULT_SCORE_THRESHOLD,
      maxContextTokens = AI_CONSTANTS.MAX_CONTEXT_TOKENS,
    } = params;

    // 1. Generate query embedding
    const queryEmbedding = await this.embeddingService.generateEmbedding(query);

    // 2. Vector search across target collections
    const rawResults = await this.vectorSearchService.searchMultiCollections(
      targetCollections,
      queryEmbedding.vector,
      organizationId,
      topK,
      scoreThreshold
    );

    // 3. Assemble RAG context
    const ragContext = this.contextBuilderService.buildContextFromSearchResults(
      rawResults,
      maxContextTokens
    );

    // 4. Format prompt
    const defaultSystemPrompt =
      'You are NEXUS AI, an enterprise intelligence assistant. Answer the user question based strictly on the provided context information. Cite source tags [Source N: ...] when referencing facts. If the information is not present in the context, explicitly indicate that.';

    const systemPrompt = customSystemPrompt ?? defaultSystemPrompt;

    const { assembledUserPrompt } = CitationFormatterEngine.formatPromptWithContext(
      systemPrompt,
      ragContext.formattedContext,
      query
    );

    return {
      systemPrompt,
      userPrompt: query,
      ragContext,
      model: AI_CONSTANTS.DEFAULT_CHAT_MODEL,
      assembledPayload: {
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: assembledUserPrompt },
        ],
      },
    };
  }
}
