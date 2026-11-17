import { Request, Response } from 'express';
import { sendSuccess } from '../../core/utils/response.util';
import { okrsService, OkrsService } from './okrs.service';
import {
  CreateKeyResultDto,
  CreateObjectiveDto,
  ListObjectivesQueryDto,
  UpdateKeyResultDto,
} from './okrs.types';

export class OkrsController {
  constructor(private readonly service: OkrsService = okrsService) {}

  public createObjective = async (req: Request, res: Response): Promise<void> => {
    const organizationId = req.user!.organizationId;
    const body = req.body as CreateObjectiveDto;
    const result = await this.service.createObjective(organizationId, body);
    sendSuccess(res, 'Objective created successfully', result, 201);
  };

  public getObjectiveById = async (req: Request, res: Response): Promise<void> => {
    const organizationId = req.user!.organizationId;
    const { id } = req.params;
    const result = await this.service.getObjectiveById(organizationId, id);
    sendSuccess(res, 'Objective retrieved successfully', result);
  };

  public listObjectives = async (req: Request, res: Response): Promise<void> => {
    const organizationId = req.user!.organizationId;
    const query = req.query as unknown as ListObjectivesQueryDto;
    const result = await this.service.listObjectives(organizationId, query);
    sendSuccess(res, 'Objectives retrieved successfully', result);
  };

  public addKeyResult = async (req: Request, res: Response): Promise<void> => {
    const organizationId = req.user!.organizationId;
    const { id } = req.params;
    const body = req.body as CreateKeyResultDto;
    const result = await this.service.addKeyResult(organizationId, id, body);
    sendSuccess(res, 'Key result added successfully', result, 201);
  };

  public updateKeyResult = async (req: Request, res: Response): Promise<void> => {
    const organizationId = req.user!.organizationId;
    const { id } = req.params;
    const body = req.body as UpdateKeyResultDto;
    const result = await this.service.updateKeyResult(organizationId, id, body);
    sendSuccess(res, 'Key result updated successfully', result);
  };
}

export const okrsController = new OkrsController();
