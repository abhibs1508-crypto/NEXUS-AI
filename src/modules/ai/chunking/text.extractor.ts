import { DocumentExtractionResult } from '../ai-shared/ai.types';

export class TextExtractor {
  public static extract(bufferOrString: Buffer | string, filename?: string): DocumentExtractionResult {
    const rawText = typeof bufferOrString === 'string'
      ? bufferOrString
      : bufferOrString.toString('utf-8');

    const cleanText = rawText.replace(/\r\n/g, '\n').trim();

    return {
      text: cleanText,
      metadata: {
        charCount: cleanText.length,
        mimeType: 'text/plain',
        fileExtension: filename ? filename.split('.').pop()?.toLowerCase() : 'txt',
        title: filename,
      },
    };
  }
}
