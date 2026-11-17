import { RagContextItem } from '../ai-shared/ai.types';

export class CitationFormatterEngine {
  public static createExcerpt(content: string, maxLength = 250): string {
    const sanitized = content.replace(/\s+/g, ' ').trim();
    if (sanitized.length <= maxLength) {
      return sanitized;
    }
    return sanitized.substring(0, maxLength) + '...';
  }

  public static formatCitationTag(
    citationIndex: number,
    sourceTitle: string,
    chunkIndex: number
  ): string {
    return `[Source ${citationIndex}: ${sourceTitle} (Chunk #${chunkIndex})]`;
  }

  public static formatContextBlock(items: RagContextItem[]): string {
    if (!items || items.length === 0) {
      return '';
    }

    return items
      .map((item) => {
        const tag = this.formatCitationTag(
          item.citationId,
          item.sourceTitle,
          item.chunkIndex
        );
        return `${tag}\n${item.content.trim()}`;
      })
      .join('\n\n---\n\n');
  }

  public static formatPromptWithContext(
    systemPrompt: string,
    contextBlock: string,
    userQuery: string
  ): {
    systemPrompt: string;
    assembledUserPrompt: string;
  } {
    const assembledUserPrompt = contextBlock
      ? `CONTEXT INFORMATION:\n${contextBlock}\n\nUSER QUESTION:\n${userQuery}`
      : userQuery;

    return {
      systemPrompt,
      assembledUserPrompt,
    };
  }
}
