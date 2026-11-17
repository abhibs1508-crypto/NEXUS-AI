import { Request, Response, NextFunction } from 'express';
import { SemanticSearchService } from './semantic-search.service';
import { AiIngestionService } from '../ingestion/ai-ingestion.service';
import { CollectionService } from '../vector-db/collection.service';
import { sendSuccess } from '../../../core/utils/response.util';

export class SemanticSearchController {
  private readonly searchService: SemanticSearchService;
  private readonly ingestionService: AiIngestionService;
  private readonly collectionService: CollectionService;

  constructor(
    searchService?: SemanticSearchService,
    ingestionService?: AiIngestionService,
    collectionService?: CollectionService
  ) {
    this.searchService = searchService ?? new SemanticSearchService();
    this.ingestionService = ingestionService ?? new AiIngestionService();
    this.collectionService = collectionService ?? new CollectionService();
  }

  public search = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const organizationId = req.user!.organizationId;
      const userId = req.user!.userId;
      const result = await this.searchService.search(organizationId, userId, req.body);
      sendSuccess(res, 'Semantic search completed successfully', result, 200);
    } catch (error) {
      next(error);
    }
  };

  public getSearchHistory = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const organizationId = req.user!.organizationId;
      const userId = req.user!.userId;
      const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 20;
      const history = await this.searchService.getSearchHistory(organizationId, userId, limit);
      sendSuccess(res, 'Search history retrieved successfully', history, 200);
    } catch (error) {
      next(error);
    }
  };

  public getSources = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const organizationId = req.user!.organizationId;
      const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 50;
      const offset = req.query.offset ? parseInt(req.query.offset as string, 10) : 0;
      const collectionName = req.query.collection as string | undefined;

      const sources = await this.ingestionService.listSources(organizationId, {
        limit,
        offset,
        collectionName,
      });
      sendSuccess(res, 'Knowledge sources retrieved successfully', sources, 200);
    } catch (error) {
      next(error);
    }
  };

  public ingestDocument = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const organizationId = req.user!.organizationId;
      const documentId = req.params.id;
      const collection = req.body.collection ?? 'documents';

      const result = await this.ingestionService.ingestDocument(organizationId, documentId, collection);
      sendSuccess(res, 'Document ingested and vectorized successfully', result, 201);
    } catch (error) {
      next(error);
    }
  };

  public reindexCollection = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const organizationId = req.user!.organizationId;
      const collectionName = req.body.collection ?? 'documents';

      const result = await this.ingestionService.reindexCollection(organizationId, collectionName);
      sendSuccess(res, `Collection '${collectionName}' reindexed successfully`, result, 200);
    } catch (error) {
      next(error);
    }
  };

  public listCollections = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const collections = await this.collectionService.listCollections();
      sendSuccess(res, 'Vector collections retrieved successfully', collections, 200);
    } catch (error) {
      next(error);
    }
  };
}
