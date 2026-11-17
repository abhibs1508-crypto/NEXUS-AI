import { Request, Response } from 'express';
import { sendSuccess } from '../../core/utils/response.util';
import { goalsService, GoalsService } from './goals.service';
import {
  CreateGoalDto,
  ListGoalsQueryDto,
  UpdateGoalDto,
  UpdateGoalProgressDto,
} from './goals.types';

export class GoalsController {
  constructor(private readonly service: GoalsService = goalsService) {}

  public createGoal = async (req: Request, res: Response): Promise<void> => {
    const organizationId = req.user!.organizationId;
    const body = req.body as CreateGoalDto;
    const result = await this.service.createGoal(organizationId, body);
    sendSuccess(res, 'Goal created successfully', result, 201);
  };

  public getGoalById = async (req: Request, res: Response): Promise<void> => {
    const organizationId = req.user!.organizationId;
    const { id } = req.params;
    const result = await this.service.getGoalById(organizationId, id);
    sendSuccess(res, 'Goal retrieved successfully', result);
  };

  public listGoals = async (req: Request, res: Response): Promise<void> => {
    const organizationId = req.user!.organizationId;
    const query = req.query as unknown as ListGoalsQueryDto;
    const result = await this.service.listGoals(organizationId, query);
    sendSuccess(res, 'Goals retrieved successfully', result);
  };

  public updateGoal = async (req: Request, res: Response): Promise<void> => {
    const organizationId = req.user!.organizationId;
    const { id } = req.params;
    const body = req.body as UpdateGoalDto;
    const result = await this.service.updateGoal(organizationId, id, body);
    sendSuccess(res, 'Goal updated successfully', result);
  };

  public updateGoalProgress = async (req: Request, res: Response): Promise<void> => {
    const organizationId = req.user!.organizationId;
    const { id } = req.params;
    const body = req.body as UpdateGoalProgressDto;
    const result = await this.service.updateGoalProgress(organizationId, id, body);
    sendSuccess(res, 'Goal progress updated successfully', result);
  };
}

export const goalsController = new GoalsController();
