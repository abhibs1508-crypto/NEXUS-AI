import { Request, Response } from 'express';
import { sendSuccess } from '../../core/utils/response.util';
import { ProjectsService, projectsService } from './projects.service';
import { ListProjectsQuery } from './projects.types';

export class ProjectsController {
  constructor(private readonly service: ProjectsService = projectsService) {}

  public create = async (req: Request, res: Response): Promise<void> => {
    const organizationId = req.user!.organizationId;
    const project = await this.service.createProject(organizationId, req.body);
    sendSuccess(res, 'Project created successfully', project, 201);
  };

  public getById = async (req: Request, res: Response): Promise<void> => {
    const organizationId = req.user!.organizationId;
    const { id } = req.params;
    const project = await this.service.getProjectById(organizationId, id);
    sendSuccess(res, 'Project retrieved successfully', project);
  };

  public list = async (req: Request, res: Response): Promise<void> => {
    const organizationId = req.user!.organizationId;
    const result = await this.service.listProjects(organizationId, req.query as unknown as ListProjectsQuery);
    sendSuccess(res, 'Projects retrieved successfully', result);
  };

  public update = async (req: Request, res: Response): Promise<void> => {
    const organizationId = req.user!.organizationId;
    const { id } = req.params;
    const updated = await this.service.updateProject(organizationId, id, req.body);
    sendSuccess(res, 'Project updated successfully', updated);
  };

  public addMember = async (req: Request, res: Response): Promise<void> => {
    const organizationId = req.user!.organizationId;
    const { id } = req.params;
    const member = await this.service.addMember(organizationId, id, req.body);
    sendSuccess(res, 'Member assigned to project successfully', member, 201);
  };

  public addMilestone = async (req: Request, res: Response): Promise<void> => {
    const organizationId = req.user!.organizationId;
    const { id } = req.params;
    const milestone = await this.service.addMilestone(organizationId, id, req.body);
    sendSuccess(res, 'Project milestone added successfully', milestone, 201);
  };

  public getHealth = async (req: Request, res: Response): Promise<void> => {
    const organizationId = req.user!.organizationId;
    const { id } = req.params;
    const healthAssessment = await this.service.calculateProjectHealth(organizationId, id);
    sendSuccess(res, 'Project health evaluated successfully', healthAssessment);
  };

  public getDeliveryDashboard = async (req: Request, res: Response): Promise<void> => {
    const organizationId = req.user!.organizationId;
    const dashboard = await this.service.getDeliveryDashboard(organizationId);
    sendSuccess(res, 'Delivery dashboard retrieved successfully', dashboard);
  };

  public getProjectDashboard = async (req: Request, res: Response): Promise<void> => {
    const organizationId = req.user!.organizationId;
    const { id } = req.params;
    const dashboard = await this.service.getProjectDashboard(organizationId, id);
    sendSuccess(res, 'Project dashboard retrieved successfully', dashboard);
  };
}

export const projectsController = new ProjectsController();
