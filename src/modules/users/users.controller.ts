import { Request, Response } from 'express';
import { UnauthorizedError } from '../../core/exceptions/app-error';
import { ErrorCode } from '../../core/exceptions/error-codes';
import { AuthenticatedUserContext } from '../../core/rbac/rbac.types';
import { sendSuccess } from '../../core/utils/response.util';
import { usersService, UsersService } from './users.service';
import {
  AssignUserRolesDto,
  CreateUserDto,
  InviteUserDto,
  ListUsersQueryDto,
  UpdateUserDto,
} from './users.types';

export class UsersController {
  constructor(private readonly service: UsersService = usersService) {}

  private getActor(req: Request): AuthenticatedUserContext {
    if (!req.user) {
      throw new UnauthorizedError('Authentication required', ErrorCode.UNAUTHORIZED);
    }
    return req.user;
  }

  public listUsers = async (req: Request, res: Response): Promise<void> => {
    const actor = this.getActor(req);
    const query = req.query as unknown as ListUsersQueryDto;
    const result = await this.service.listUsers(actor.organizationId, query);
    sendSuccess(res, 'Users retrieved successfully', result, 200);
  };

  public getUserById = async (req: Request, res: Response): Promise<void> => {
    const actor = this.getActor(req);
    const { userId } = req.params;
    const result = await this.service.getUserById(actor.organizationId, userId);
    sendSuccess(res, 'User retrieved successfully', result, 200);
  };

  public inviteUser = async (req: Request, res: Response): Promise<void> => {
    const actor = this.getActor(req);
    const dto = req.body as InviteUserDto;
    const result = await this.service.inviteUser(
      actor.organizationId,
      actor.userId,
      dto
    );
    sendSuccess(res, 'User invitation created successfully', result, 201);
  };

  public createUser = async (req: Request, res: Response): Promise<void> => {
    const actor = this.getActor(req);
    const dto = req.body as CreateUserDto;
    const result = await this.service.createUser(
      actor.organizationId,
      actor.userId,
      dto
    );
    sendSuccess(res, 'User created successfully', result, 201);
  };

  public updateUser = async (req: Request, res: Response): Promise<void> => {
    const actor = this.getActor(req);
    const { userId } = req.params;
    const dto = req.body as UpdateUserDto;
    const result = await this.service.updateUser(
      actor.organizationId,
      actor.userId,
      userId,
      dto
    );
    sendSuccess(res, 'User updated successfully', result, 200);
  };

  public assignUserRoles = async (req: Request, res: Response): Promise<void> => {
    const actor = this.getActor(req);
    const { userId } = req.params;
    const dto = req.body as AssignUserRolesDto;
    const result = await this.service.assignUserRoles(
      actor.organizationId,
      actor.userId,
      userId,
      dto
    );
    sendSuccess(res, 'User roles updated successfully', result, 200);
  };

  public deleteUser = async (req: Request, res: Response): Promise<void> => {
    const actor = this.getActor(req);
    const { userId } = req.params;
    const result = await this.service.deleteUser(
      actor.organizationId,
      actor.userId,
      userId
    );
    sendSuccess(res, 'User deleted successfully', result, 200);
  };
}

export const usersController = new UsersController();
