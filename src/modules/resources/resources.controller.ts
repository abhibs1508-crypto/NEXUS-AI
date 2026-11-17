import { Request, Response } from 'express';
import { sendSuccess } from '../../core/utils/response.util';
import { utilizationService } from '../utilization/utilization.service';
import { ListUtilizationQuery } from '../utilization/utilization.types';
import { ResourcesService, resourcesService } from './resources.service';
import { CapacityStatus, ListAllocationsQuery } from './resources.types';

export class ResourcesController {
  constructor(private readonly service: ResourcesService = resourcesService) {}

  public createAllocation = async (req: Request, res: Response): Promise<void> => {
    const organizationId = req.user!.organizationId;
    const allocation = await this.service.allocateResource(organizationId, req.body);
    sendSuccess(res, 'Resource allocated successfully', allocation, 201);
  };

  public listAllocations = async (req: Request, res: Response): Promise<void> => {
    const organizationId = req.user!.organizationId;
    const result = await this.service.listAllocations(
      organizationId,
      req.query as unknown as ListAllocationsQuery
    );
    sendSuccess(res, 'Resource allocations retrieved successfully', result);
  };

  public deallocate = async (req: Request, res: Response): Promise<void> => {
    const organizationId = req.user!.organizationId;
    const { id } = req.params;
    const result = await this.service.deallocateResource(organizationId, id);
    sendSuccess(res, 'Resource deallocated successfully', result);
  };

  public getCapacity = async (req: Request, res: Response): Promise<void> => {
    const organizationId = req.user!.organizationId;
    const { departmentId, status } = req.query as {
      departmentId?: string;
      status?: CapacityStatus;
    };
    const capacity = await this.service.getCapacityPlan(organizationId, departmentId, status);
    sendSuccess(res, 'Resource capacity retrieved successfully', capacity);
  };

  public getBench = async (req: Request, res: Response): Promise<void> => {
    const organizationId = req.user!.organizationId;
    const bench = await this.service.getBenchDashboard(organizationId);
    sendSuccess(res, 'Bench resources retrieved successfully', bench);
  };

  public matchSkills = async (req: Request, res: Response): Promise<void> => {
    const organizationId = req.user!.organizationId;
    const candidates = await this.service.matchSkills(organizationId, req.body);
    sendSuccess(res, 'Skill matching candidates retrieved successfully', candidates);
  };

  public getUtilization = async (req: Request, res: Response): Promise<void> => {
    const organizationId = req.user!.organizationId;
    const utilization = await utilizationService.getUtilizationOverview(
      organizationId,
      req.query as unknown as ListUtilizationQuery
    );
    sendSuccess(res, 'Resource utilization retrieved successfully', utilization);
  };
}

export const resourcesController = new ResourcesController();
