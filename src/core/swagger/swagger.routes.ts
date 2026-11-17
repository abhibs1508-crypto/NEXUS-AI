import { Router, Request, Response } from 'express';
import swaggerUi from 'swagger-ui-express';
import { openApiSpecification } from './openapi.spec';

const router = Router();

router.get('/docs.json', (_req: Request, res: Response): void => {
  res.status(200).json(openApiSpecification);
});

router.use(
  '/docs',
  swaggerUi.serve,
  swaggerUi.setup(openApiSpecification, {
    explorer: true,
    customSiteTitle: 'NEXUS AI — API Documentation',
  })
);

export const swaggerRoutes = router;
