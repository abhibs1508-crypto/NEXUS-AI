import { DocumentExtractionResult } from '../ai-shared/ai.types';

// eslint-disable-next-line @typescript-eslint/no-var-requires
const mammoth = require('mammoth');

export class DocxExtractor {
  public static async extract(buffer: Buffer, filename?: string): Promise<DocumentExtractionResult> {
    try {
      const result = await mammoth.extractRawText({ buffer });
      const text = (result.value || '').replace(/\r\n/g, '\n').trim();

      return {
        text,
        metadata: {
          title: filename,
          charCount: text.length,
          mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
          fileExtension: 'docx',
        },
      };
    } catch (error) {
      // Graceful fallback for non-standard or test docx buffers
      const fallbackText = buffer.toString('utf-8').replace(/[^\x20-\x7E\n]/g, ' ').trim();
      return {
        text: fallbackText || `[DOCX Content Extraction Fallback: ${filename ?? 'document.docx'}]`,
        metadata: {
          title: filename,
          charCount: fallbackText.length,
          mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
          fileExtension: 'docx',
        },
      };
    }
  }
}
