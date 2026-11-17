import { RagContext, RagContextItem, VectorSearchResultItem } from '../ai-shared/ai.types';
import { ChunkOptimizerEngine } from '../ai-engines/chunk-optimizer.engine';
import { CitationFormatterEngine } from '../ai-engines/citation-formatter.engine';
import { AI_CONSTANTS } from '../ai-shared/ai.constants';

export class ContextBuilderService {
  public buildContextFromSearchResults(
    items: VectorSearchResultItem[],
    maxTokens: number = AI_CONSTANTS.MAX_CONTEXT_TOKENS
  ): RagContext {
    const seenChunkKeys = new Set<string>();
    const contextItems: RagContextItem[] = [];
    let currentTokenEstimate = 0;
    let citationCounter = 1;

    for (const item of items) {
      const payload = item.payload;
      const dedupeKey = `${payload.sourceId}:${payload.chunkIndex}`;

      if (seenChunkKeys.has(dedupeKey)) {
        continue;
      }
      seenChunkKeys.add(dedupeKey);

      const chunkTokens = ChunkOptimizerEngine.estimateTokens(payload.content);
      if (currentTokenEstimate + chunkTokens > maxTokens && contextItems.length > 0) {
        break; // Reached token capacity
      }

      contextItems.push({
        citationId: citationCounter++,
        sourceTitle: payload.title,
        sourceType: payload.sourceType,
        chunkIndex: payload.chunkIndex,
        score: Math.round(item.score * 1000) / 1000,
        content: payload.content,
        sourceRefId: payload.documentId,
      });

      currentTokenEstimate += chunkTokens;
    }

    const formattedContext = CitationFormatterEngine.formatContextBlock(contextItems);
    const uniqueSources = new Set(contextItems.map((c) => c.sourceTitle));

    return {
      formattedContext,
      items: contextItems,
      totalTokensEstimated: currentTokenEstimate,
      sourceCount: uniqueSources.size,
    };
  }
}
