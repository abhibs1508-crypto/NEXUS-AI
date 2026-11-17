import { SimilarityEngine } from '../../src/modules/ai/ai-engines/similarity.engine';
import { ChunkOptimizerEngine } from '../../src/modules/ai/ai-engines/chunk-optimizer.engine';
import { CitationFormatterEngine } from '../../src/modules/ai/ai-engines/citation-formatter.engine';
import { TextExtractor } from '../../src/modules/ai/chunking/text.extractor';
import { ContentExtractorService } from '../../src/modules/ai/chunking/content-extractor.service';
import { DocumentChunkingService } from '../../src/modules/ai/chunking/document-chunking.service';

describe('Sprint 12: AI Engines & Chunking Unit Tests', () => {
  describe('SimilarityEngine', () => {
    it('should compute dot product correctly', () => {
      const a = [1, 2, 3];
      const b = [4, 5, 6];
      expect(SimilarityEngine.dotProduct(a, b)).toBe(1 * 4 + 2 * 5 + 3 * 6);
    });

    it('should throw error on dimension mismatch for dot product', () => {
      expect(() => SimilarityEngine.dotProduct([1, 2], [1, 2, 3])).toThrow('Vector dimension mismatch');
    });

    it('should calculate vector norm', () => {
      const v = [3, 4];
      expect(SimilarityEngine.vectorNorm(v)).toBe(5);
    });

    it('should calculate cosine similarity between orthogonal and parallel vectors', () => {
      const v1 = [1, 0, 0];
      const v2 = [0, 1, 0];
      const v3 = [2, 0, 0];

      expect(SimilarityEngine.cosineSimilarity(v1, v2)).toBe(0);
      expect(SimilarityEngine.cosineSimilarity(v1, v3)).toBeCloseTo(1, 5);
      expect(SimilarityEngine.cosineSimilarity([], [])).toBe(0);
    });

    it('should calculate euclidean distance correctly', () => {
      const p1 = [0, 0];
      const p2 = [3, 4];
      expect(SimilarityEngine.euclideanDistance(p1, p2)).toBe(5);
    });

    it('should normalize vector to unit length', () => {
      const v = [3, 4];
      const norm = SimilarityEngine.normalizeVector(v);
      expect(SimilarityEngine.vectorNorm(norm)).toBeCloseTo(1, 5);
      expect(norm[0]).toBeCloseTo(0.6, 5);
      expect(norm[1]).toBeCloseTo(0.8, 5);
    });

    it('should rank items by score and apply threshold', () => {
      const items = [
        { id: '1', score: 0.95 },
        { id: '2', score: 0.45 },
        { id: '3', score: 0.82 },
        { id: '4', score: 0.73 },
      ];
      const ranked = SimilarityEngine.rankByScore(items, 2, 0.7);
      expect(ranked).toHaveLength(2);
      expect(ranked[0].id).toBe('1');
      expect(ranked[1].id).toBe('3');
    });
  });

  describe('ChunkOptimizerEngine', () => {
    it('should estimate tokens based on character length', () => {
      expect(ChunkOptimizerEngine.estimateTokens('')).toBe(0);
      expect(ChunkOptimizerEngine.estimateTokens('Hello world')).toBe(3); // 11 / 4 ceil = 3
    });

    it('should return a single chunk if text is smaller than chunkSize', () => {
      const text = 'Short document under limit.';
      const chunks = ChunkOptimizerEngine.chunkText(text, { chunkSize: 1000, chunkOverlap: 200 });
      expect(chunks).toHaveLength(1);
      expect(chunks[0].content).toBe(text);
      expect(chunks[0].index).toBe(0);
    });

    it('should split large text into chunks respecting boundaries', () => {
      const paragraph1 = 'Sentence one of the document. '.repeat(10);
      const paragraph2 = 'Sentence two of the document. '.repeat(10);
      const fullText = `${paragraph1}\n\n${paragraph2}`;

      const chunks = ChunkOptimizerEngine.chunkText(fullText, { chunkSize: 200, chunkOverlap: 50 });
      expect(chunks.length).toBeGreaterThan(1);
      expect(chunks[0].charCount).toBeLessThanOrEqual(250);
      expect(chunks[0].tokenCount).toBeGreaterThan(0);
    });
  });

  describe('CitationFormatterEngine', () => {
    it('should create concise excerpts with ellipsis', () => {
      const text = 'This is a test snippet designed for citation formatting preview.';
      const excerpt = CitationFormatterEngine.createExcerpt(text, 20);
      expect(excerpt.length).toBeLessThanOrEqual(23);
      expect(excerpt).toContain('...');
    });

    it('should format citation tags correctly', () => {
      const tag = CitationFormatterEngine.formatCitationTag(1, 'Employee Handbook', 3);
      expect(tag).toBe('[Source 1: Employee Handbook (Chunk #3)]');
    });

    it('should format context block from items', () => {
      const items = [
        {
          citationId: 1,
          sourceTitle: 'Leave Policy',
          sourceType: 'POLICY',
          chunkIndex: 0,
          score: 0.92,
          content: 'Employees are entitled to 20 days paid annual leave.',
        },
        {
          citationId: 2,
          sourceTitle: 'Benefits Guide',
          sourceType: 'DOCUMENT',
          chunkIndex: 2,
          score: 0.88,
          content: 'Health insurance covers dental and optical care.',
        },
      ];
      const block = CitationFormatterEngine.formatContextBlock(items);
      expect(block).toContain('[Source 1: Leave Policy (Chunk #0)]');
      expect(block).toContain('Employees are entitled to 20 days paid annual leave.');
      expect(block).toContain('[Source 2: Benefits Guide (Chunk #2)]');
    });

    it('should assemble prompt with formatted context', () => {
      const prompt = CitationFormatterEngine.formatPromptWithContext(
        'System assistant.',
        '[Source 1: Policy]\nSome info.',
        'What is policy?'
      );
      expect(prompt.systemPrompt).toBe('System assistant.');
      expect(prompt.assembledUserPrompt).toContain('CONTEXT INFORMATION:');
      expect(prompt.assembledUserPrompt).toContain('USER QUESTION:\nWhat is policy?');
    });
  });

  describe('Extractors & DocumentChunkingService', () => {
    it('should extract text from raw string or buffer', () => {
      const text = 'Title: Performance Review\nEmployee: Alice';
      const result = TextExtractor.extract(text, 'review.txt');
      expect(result.text).toBe(text);
      expect(result.metadata.mimeType).toBe('text/plain');
      expect(result.metadata.fileExtension).toBe('txt');
    });

    it('should route extraction via ContentExtractorService', async () => {
      const extractor = new ContentExtractorService();
      const result = await extractor.extractContent('Sample content', 'text/plain', 'note.txt');
      expect(result.text).toBe('Sample content');
      expect(result.metadata.charCount).toBe(14);
    });

    it('should handle PDF extraction and fallback gracefully', async () => {
      const extractor = new ContentExtractorService();
      const pdfBuffer = Buffer.from('%PDF-1.4 sample pdf content stream');
      const result = await extractor.extractContent(pdfBuffer, 'application/pdf', 'sample.pdf');
      expect(result.text).toBeDefined();
      expect(result.metadata.mimeType).toBe('application/pdf');
    });

    it('should handle DOCX extraction and fallback gracefully', async () => {
      const extractor = new ContentExtractorService();
      const docxBuffer = Buffer.from('PK\x03\x04 fake docx archive content');
      const result = await extractor.extractContent(
        docxBuffer,
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'policy.docx'
      );
      expect(result.text).toBeDefined();
      expect(result.metadata.mimeType).toBe(
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
      );
    });

    it('should extract and chunk document via DocumentChunkingService', async () => {
      const chunkingService = new DocumentChunkingService();
      const text = 'Paragraph 1: Policy content.\n\nParagraph 2: Detailed guidelines.';
      const res = await chunkingService.extractAndChunk(text, 'text/plain', 'guidelines.txt');

      expect(res.extraction.text).toBe(text);
      expect(res.chunks.length).toBeGreaterThanOrEqual(1);
      expect(res.chunks[0].metadata?.filename).toBe('guidelines.txt');
    });
  });
});
