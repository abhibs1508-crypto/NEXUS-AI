import { ChunkResult, ChunkingOptions, DocumentExtractionResult } from '../ai-shared/ai.types';
import { ChunkOptimizerEngine } from '../ai-engines/chunk-optimizer.engine';
import { ContentExtractorService } from './content-extractor.service';
import { AI_CONSTANTS } from '../ai-shared/ai.constants';

export class DocumentChunkingService {
  private readonly extractorService: ContentExtractorService;

  constructor(extractorService?: ContentExtractorService) {
    this.extractorService = extractorService ?? new ContentExtractorService();
  }

  public chunkRawText(text: string, options?: ChunkingOptions): ChunkResult[] {
    const effectiveOptions: ChunkingOptions = {
      chunkSize: options?.chunkSize ?? AI_CONSTANTS.DEFAULT_CHUNK_SIZE,
      chunkOverlap: options?.chunkOverlap ?? AI_CONSTANTS.DEFAULT_CHUNK_OVERLAP,
    };
    return ChunkOptimizerEngine.chunkText(text, effectiveOptions);
  }

  public async extractAndChunk(
    bufferOrText: Buffer | string,
    mimeType?: string,
    filename?: string,
    options?: ChunkingOptions
  ): Promise<{
    extraction: DocumentExtractionResult;
    chunks: ChunkResult[];
  }> {
    const extraction = await this.extractorService.extractContent(bufferOrText, mimeType, filename);
    const chunks = this.chunkRawText(extraction.text, options);

    // Attach document title/filename metadata to each chunk
    const enrichedChunks = chunks.map((chunk) => ({
      ...chunk,
      metadata: {
        ...(chunk.metadata || {}),
        filename,
        mimeType: extraction.metadata.mimeType,
        pageCount: extraction.metadata.pageCount,
      },
    }));

    return {
      extraction,
      chunks: enrichedChunks,
    };
  }
}
