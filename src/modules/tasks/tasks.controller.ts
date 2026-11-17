import { Request, Response } from 'express';
import { sendSuccess } from '../../core/utils/response.util';
import { employeesRepository } from '../employees/employees.repository';
import { TasksService, tasksService } from './tasks.service';
import { ListTasksQuery } from './tasks.types';

export class TasksController {
  constructor(private readonly service: TasksService = tasksService) {}

  public create = async (req: Request, res: Response): Promise<void> => {
    const organizationId = req.user!.organizationId;
    let reporterId = req.body.reporterId;
    if (!reporterId) {
      const employee = await employeesRepository.findByUserId(req.user!.userId);
      if (employee) {
        reporterId = employee.id;
      }
    }
    const task = await this.service.createTask(organizationId, {
      ...req.body,
      reporterId,
    });
    sendSuccess(res, 'Task created successfully', task, 201);
  };

  public getById = async (req: Request, res: Response): Promise<void> => {
    const organizationId = req.user!.organizationId;
    const { id } = req.params;
    const task = await this.service.getTaskById(organizationId, id);
    sendSuccess(res, 'Task retrieved successfully', task);
  };

  public list = async (req: Request, res: Response): Promise<void> => {
    const organizationId = req.user!.organizationId;
    const result = await this.service.listTasks(
      organizationId,
      req.query as unknown as ListTasksQuery
    );
    sendSuccess(res, 'Tasks retrieved successfully', result);
  };

  public update = async (req: Request, res: Response): Promise<void> => {
    const organizationId = req.user!.organizationId;
    const { id } = req.params;
    const updated = await this.service.updateTask(organizationId, id, req.body);
    sendSuccess(res, 'Task updated successfully', updated);
  };

  public getKanban = async (req: Request, res: Response): Promise<void> => {
    const organizationId = req.user!.organizationId;
    const projectId = req.query.projectId as string | undefined;
    const kanban = await this.service.getKanbanBoard(organizationId, projectId);
    sendSuccess(res, 'Kanban board retrieved successfully', kanban);
  };

  public addComment = async (req: Request, res: Response): Promise<void> => {
    const organizationId = req.user!.organizationId;
    const { id } = req.params;
    let employeeId = req.body.employeeId;
    if (!employeeId) {
      const employee = await employeesRepository.findByUserId(req.user!.userId);
      if (employee) {
        employeeId = employee.id;
      } else {
        // Fallback to employeeId query or assign employee
        employeeId = req.user!.userId;
      }
    }

    const comment = await this.service.addComment(
      organizationId,
      id,
      employeeId,
      req.body.comment
    );
    sendSuccess(res, 'Task comment added successfully', comment, 201);
  };

  public addAttachment = async (req: Request, res: Response): Promise<void> => {
    const organizationId = req.user!.organizationId;
    const { id } = req.params;
    let uploadedBy = req.body.uploadedBy;
    if (!uploadedBy) {
      const employee = await employeesRepository.findByUserId(req.user!.userId);
      if (employee) {
        uploadedBy = employee.id;
      } else {
        uploadedBy = req.user!.userId;
      }
    }

    const attachment = await this.service.addAttachment(
      organizationId,
      id,
      uploadedBy,
      req.body.fileUrl
    );
    sendSuccess(res, 'Task attachment added successfully', attachment, 201);
  };
}

export const tasksController = new TasksController();
