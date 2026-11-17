import { ChunkResult, ChunkingOptions } from '../ai-shared/ai.types';
import { AI_CONSTANTS } from '../ai-shared/ai.constants';

export class ChunkOptimizerEngine {
  public static estimateTokens(text: string): number {
    if (!text || text.trim().length === 0) return 0;
    // Standard rule of thumb: ~4 characters per token in English / code
    return Math.max(1, Math.ceil(text.length / 4));
  }

  public static chunkText(
    text: string,
    options?: ChunkingOptions
  ): ChunkResult[] {
    const chunkSize = options?.chunkSize ?? AI_CONSTANTS.DEFAULT_CHUNK_SIZE;
    const chunkOverlap = options?.chunkOverlap ?? AI_CONSTANTS.DEFAULT_CHUNK_OVERLAP;

    const cleanText = text.replace(/\r\n/g, '\n').trim();
    if (!cleanText) {
      return [];
    }

    if (cleanText.length <= chunkSize) {
      return [
        {
          index: 0,
          content: cleanText,
          charCount: cleanText.length,
          tokenCount: this.estimateTokens(cleanText),
        },
      ];
    }

    const chunks: ChunkResult[] = [];
    let startIndex = 0;
    let chunkIndex = 0;

    while (startIndex < cleanText.length) {
      let endIndex = Math.min(startIndex + chunkSize, cleanText.length);

      // If we are not at the end of text, attempt to find a natural boundary
      if (endIndex < cleanText.length) {
        const boundaryWindowStart = Math.max(startIndex + Math.floor(chunkSize * 0.7), startIndex);
        const searchSubstring = cleanText.substring(boundaryWindowStart, endIndex);

        // Priority 1: Paragraph break (\n\n)
        const paragraphBreak = searchSubstring.lastIndexOf('\n\n');
        // Priority 2: Sentence end (. ! ? followed by space or newline)
        const sentenceMatch = searchSubstring.match(/(?<=[.!?])\s+(?=[A-Z0-9])/);
        // Priority 3: Single newline
        const lineBreak = searchSubstring.lastIndexOf('\n');
        // Priority 4: Space
        const spaceBreak = searchSubstring.lastIndexOf(' ');

        if (paragraphBreak !== -1) {
          endIndex = boundaryWindowStart + paragraphBreak + 2;
        } else if (sentenceMatch && sentenceMatch.index !== undefined) {
          endIndex = boundaryWindowStart + sentenceMatch.index + 1;
        } else if (lineBreak !== -1) {
          endIndex = boundaryWindowStart + lineBreak + 1;
        } else if (spaceBreak !== -1) {
          endIndex = boundaryWindowStart + spaceBreak + 1;
        }
      }

      const chunkContent = cleanText.substring(startIndex, endIndex).trim();
      if (chunkContent.length > 0) {
        chunks.push({
          index: chunkIndex++,
          content: chunkContent,
          charCount: chunkContent.length,
          tokenCount: this.estimateTokens(chunkContent),
        });
      }

      if (endIndex >= cleanText.length) {
        break;
      }

      const step = Math.max(1, (endIndex - startIndex) - chunkOverlap);
      startIndex += step;
    }

    return chunks;
  }
}
