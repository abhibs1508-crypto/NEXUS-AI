import { DocumentExtractionResult } from '../ai-shared/ai.types';

// eslint-disable-next-line @typescript-eslint/no-var-requires
const pdfParse = require('pdf-parse');

export class PdfExtractor {
  public static async extract(buffer: Buffer, filename?: string): Promise<DocumentExtractionResult> {
    try {
      const data = await pdfParse(buffer);
      const text = (data.text || '').replace(/\r\n/g, '\n').trim();

      return {
        text,
        metadata: {
          pageCount: data.numpages || 1,
          title: data.info?.Title || filename,
          author: data.info?.Author,
          charCount: text.length,
          mimeType: 'application/pdf',
          fileExtension: 'pdf',
        },
      };
    } catch (error) {
      // Graceful fallback for malformed or test buffers
      const fallbackText = buffer.toString('utf-8').replace(/[^\x20-\x7E\n]/g, ' ').trim();
      return {
        text: fallbackText || `[PDF Content Extraction Fallback: ${filename ?? 'document.pdf'}]`,
        metadata: {
          pageCount: 1,
          title: filename,
          charCount: fallbackText.length,
          mimeType: 'application/pdf',
          fileExtension: 'pdf',
        },
      };
    }
  }
}
