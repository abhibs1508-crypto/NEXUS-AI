import { Request, Response } from 'express';
import { sendSuccess } from '../../core/utils/response.util';
import { coursesService } from './courses.service';
import { CourseFilterQuery } from './courses.types';

export class CoursesController {
  public async createCategory(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const actorUserId = req.user!.userId;
    const category = await coursesService.createCategory(orgId, req.body, actorUserId);
    sendSuccess(res, 'Course category created successfully', category, 201);
  }

  public async getCategories(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const categories = await coursesService.getCategories(orgId);
    sendSuccess(res, 'Course categories retrieved successfully', categories);
  }

  public async create(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const actorUserId = req.user!.userId;
    const creatorEmployeeId = req.body.instructorId || (req.user as unknown as { employeeId?: string }).employeeId;
    const course = await coursesService.createCourse(orgId, req.body, actorUserId, creatorEmployeeId);
    sendSuccess(res, 'Course created successfully', course, 201);
  }

  public async getById(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const course = await coursesService.getCourseById(orgId, req.params.id);
    sendSuccess(res, 'Course retrieved successfully', course);
  }

  public async update(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const actorUserId = req.user!.userId;
    const course = await coursesService.updateCourse(orgId, req.params.id, req.body, actorUserId);
    sendSuccess(res, 'Course updated successfully', course);
  }

  public async publish(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const actorUserId = req.user!.userId;
    const course = await coursesService.publishCourse(orgId, req.params.id, actorUserId);
    sendSuccess(res, 'Course published successfully', course);
  }

  public async list(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const filters = req.query as unknown as CourseFilterQuery;
    const result = await coursesService.listCourses(orgId, filters);
    sendSuccess(res, 'Courses retrieved successfully', result);
  }

  public async delete(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const actorUserId = req.user!.userId;
    const deleted = await coursesService.deleteCourse(orgId, req.params.id, actorUserId);
    sendSuccess(res, 'Course deleted successfully', deleted);
  }

  public async addModule(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const actorUserId = req.user!.userId;
    const module = await coursesService.addModule(orgId, req.params.id, req.body, actorUserId);
    sendSuccess(res, 'Course module added successfully', module, 201);
  }

  public async addContent(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const actorUserId = req.user!.userId;
    const content = await coursesService.addContent(orgId, req.params.moduleId, req.body, actorUserId);
    sendSuccess(res, 'Course content added successfully', content, 201);
  }

  public async addAssessment(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const actorUserId = req.user!.userId;
    const assessment = await coursesService.addAssessment(orgId, req.params.id, req.body, actorUserId);
    sendSuccess(res, 'Course assessment created successfully', assessment, 201);
  }
}

export const coursesController = new CoursesController();
