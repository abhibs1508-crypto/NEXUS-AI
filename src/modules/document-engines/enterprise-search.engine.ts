export interface SearchDocumentItem {
  id: string;
  documentNumber: string;
  title: string;
  description?: string | null;
  documentType: string;
  classification: string;
  status: string;
  ownerId: string;
  employeeId?: string | null;
  candidateId?: string | null;
  tags?: string[];
  metadata?: Record<string, string>;
  categoryName?: string;
  createdAt: Date;
}

export interface EnterpriseSearchQuery {
  query?: string;
  documentType?: string;
  classification?: string;
  status?: string;
  tags?: string[];
  ownerId?: string;
  employeeId?: string;
  candidateId?: string;
  startDate?: Date;
  endDate?: Date;
  limit?: number;
  offset?: number;
}

export interface ScoredSearchResult {
  document: SearchDocumentItem;
  score: number;
  matchedFields: string[];
}

export class EnterpriseSearchEngine {
  /**
   * Build indexed search vector from document properties
   */
  public buildSearchVector(item: {
    title: string;
    documentNumber: string;
    description?: string | null;
    documentType: string;
    classification: string;
    categoryName?: string | null;
    tags?: string[];
    metadata?: Record<string, string>;
  }): { searchVector: string; keywords: string[] } {
    const rawTokens: string[] = [
      item.title,
      item.documentNumber,
      item.description || '',
      item.documentType,
      item.classification,
      item.categoryName || '',
      ...(item.tags || []),
      ...Object.values(item.metadata || {}),
    ];

    const searchVector = rawTokens.filter(Boolean).join(' ').toLowerCase();

    // Extract unique normalized keywords (length >= 2)
    const words = searchVector.split(/[\s,._\-/]+/).filter((w) => w.length >= 2);
    const keywords = Array.from(new Set(words));

    return {
      searchVector,
      keywords,
    };
  }

  /**
   * Execute in-memory multi-attribute search and relevance ranking
   */
  public searchAndRank(documents: SearchDocumentItem[], query: EnterpriseSearchQuery): ScoredSearchResult[] {
    const term = (query.query || '').trim().toLowerCase();
    const results: ScoredSearchResult[] = [];

    for (const doc of documents) {
      // 1. Check Filters
      if (query.documentType && doc.documentType !== query.documentType) continue;
      if (query.classification && doc.classification !== query.classification) continue;
      if (query.status && doc.status !== query.status) continue;
      if (query.ownerId && doc.ownerId !== query.ownerId) continue;
      if (query.employeeId && doc.employeeId !== query.employeeId) continue;
      if (query.candidateId && doc.candidateId !== query.candidateId) continue;

      if (query.startDate && new Date(doc.createdAt).getTime() < new Date(query.startDate).getTime()) continue;
      if (query.endDate && new Date(doc.createdAt).getTime() > new Date(query.endDate).getTime()) continue;

      if (query.tags && query.tags.length > 0) {
        const docTags = (doc.tags || []).map((t) => t.toLowerCase());
        const hasTag = query.tags.some((t) => docTags.includes(t.toLowerCase()));
        if (!hasTag) continue;
      }

      // If no text query provided, all filtered docs match with default score
      if (!term) {
        results.push({
          document: doc,
          score: 1.0,
          matchedFields: ['filter'],
        });
        continue;
      }

      // 2. Compute Relevance Score
      let score = 0;
      const matchedFields: string[] = [];

      // Exact document number match (+100)
      if (doc.documentNumber.toLowerCase() === term) {
        score += 100;
        matchedFields.push('documentNumber:exact');
      } else if (doc.documentNumber.toLowerCase().includes(term)) {
        score += 50;
        matchedFields.push('documentNumber:partial');
      }

      // Title matches (+40 exact, +25 partial)
      if (doc.title.toLowerCase() === term) {
        score += 40;
        matchedFields.push('title:exact');
      } else if (doc.title.toLowerCase().includes(term)) {
        score += 25;
        matchedFields.push('title:partial');
      }

      // Tag match (+20)
      if (doc.tags && doc.tags.some((t) => t.toLowerCase().includes(term))) {
        score += 20;
        matchedFields.push('tags');
      }

      // Category match (+15)
      if (doc.categoryName && doc.categoryName.toLowerCase().includes(term)) {
        score += 15;
        matchedFields.push('category');
      }

      // Description match (+10)
      if (doc.description && doc.description.toLowerCase().includes(term)) {
        score += 10;
        matchedFields.push('description');
      }

      // Metadata match (+10)
      if (doc.metadata && Object.values(doc.metadata).some((v) => v.toLowerCase().includes(term))) {
        score += 10;
        matchedFields.push('metadata');
      }

      if (score > 0) {
        results.push({
          document: doc,
          score,
          matchedFields,
        });
      }
    }

    // Sort by descending score, then most recent date
    return results.sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return new Date(b.document.createdAt).getTime() - new Date(a.document.createdAt).getTime();
    });
  }
}

export const enterpriseSearchEngine = new EnterpriseSearchEngine();
