import { DocumentExtractionResult } from '../ai-shared/ai.types';
import { PdfExtractor } from './pdf.extractor';
import { DocxExtractor } from './docx.extractor';
import { TextExtractor } from './text.extractor';

export class ContentExtractorService {
  public async extractContent(
    contentOrBuffer: Buffer | string,
    mimeType?: string,
    filename?: string
  ): Promise<DocumentExtractionResult> {
    const ext = filename ? filename.split('.').pop()?.toLowerCase() : '';
    const normalizedMime = (mimeType || '').toLowerCase();

    // Plain string input
    if (typeof contentOrBuffer === 'string') {
      return TextExtractor.extract(contentOrBuffer, filename);
    }

    const buffer = contentOrBuffer;

    // PDF detection
    if (normalizedMime.includes('pdf') || ext === 'pdf') {
      return PdfExtractor.extract(buffer, filename);
    }

    // DOCX detection
    if (
      normalizedMime.includes('word') ||
      normalizedMime.includes('officedocument') ||
      ext === 'docx' ||
      ext === 'doc'
    ) {
      return DocxExtractor.extract(buffer, filename);
    }

    // Default to text extraction
    return TextExtractor.extract(buffer, filename);
  }
}
