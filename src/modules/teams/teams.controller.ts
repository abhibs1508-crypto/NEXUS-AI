import { Request, Response } from 'express';
import { UnauthorizedError } from '../../core/exceptions/app-error';
import { ErrorCode } from '../../core/exceptions/error-codes';
import { sendSuccess } from '../../core/utils/response.util';
import { teamsService, TeamsService } from './teams.service';
import { CreateTeamDto, ListTeamsQueryDto, UpdateTeamDto } from './teams.types';

export class TeamsController {
  constructor(private readonly service: TeamsService = teamsService) {}

  private getOrganizationId(req: Request): string {
    if (!req.user) {
      throw new UnauthorizedError('Authentication required', ErrorCode.UNAUTHORIZED);
    }
    return req.user.organizationId;
  }

  public listTeams = async (req: Request, res: Response): Promise<void> => {
    const organizationId = this.getOrganizationId(req);
    const query = req.query as unknown as ListTeamsQueryDto;
    const result = await this.service.listTeams(organizationId, query);
    sendSuccess(res, 'Teams retrieved successfully', result, 200);
  };

  public getTeamById = async (req: Request, res: Response): Promise<void> => {
    const organizationId = this.getOrganizationId(req);
    const { id } = req.params;
    const result = await this.service.getTeamById(organizationId, id);
    sendSuccess(res, 'Team retrieved successfully', result, 200);
  };

  public createTeam = async (req: Request, res: Response): Promise<void> => {
    const organizationId = this.getOrganizationId(req);
    const dto = req.body as CreateTeamDto;
    const result = await this.service.createTeam(organizationId, dto);
    sendSuccess(res, 'Team created successfully', result, 201);
  };

  public updateTeam = async (req: Request, res: Response): Promise<void> => {
    const organizationId = this.getOrganizationId(req);
    const { id } = req.params;
    const dto = req.body as UpdateTeamDto;
    const result = await this.service.updateTeam(organizationId, id, dto);
    sendSuccess(res, 'Team updated successfully', result, 200);
  };

  public deleteTeam = async (req: Request, res: Response): Promise<void> => {
    const organizationId = this.getOrganizationId(req);
    const { id } = req.params;
    const result = await this.service.deleteTeam(organizationId, id);
    sendSuccess(res, 'Team deleted successfully', result, 200);
  };
}

export const teamsController = new TeamsController();
