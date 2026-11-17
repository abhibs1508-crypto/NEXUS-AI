import { Request, Response } from 'express';
import { UnauthorizedError } from '../../core/exceptions/app-error';
import { ErrorCode } from '../../core/exceptions/error-codes';
import { sendSuccess } from '../../core/utils/response.util';
import { authService, AuthService } from './auth.service';
import {
  AcceptInviteRequestDto,
  ForgotPasswordRequestDto,
  LoginRequestDto,
  LogoutRequestDto,
  RefreshTokenRequestDto,
  RegisterRequestDto,
  RequestMetadata,
  ResetPasswordRequestDto,
} from './auth.types';

export class AuthController {
  constructor(private readonly service: AuthService = authService) {}

  private extractMetadata(req: Request): RequestMetadata {
    const userAgentHeader = req.headers['user-agent'];
    return {
      ipAddress: req.ip,
      userAgent: typeof userAgentHeader === 'string' ? userAgentHeader : undefined,
    };
  }

  public register = async (req: Request, res: Response): Promise<void> => {
    const dto = req.body as RegisterRequestDto;
    const result = await this.service.register(dto, this.extractMetadata(req));
    sendSuccess(
      res,
      'Organization and owner account registered successfully',
      result,
      201
    );
  };

  public login = async (req: Request, res: Response): Promise<void> => {
    const dto = req.body as LoginRequestDto;
    const result = await this.service.login(dto, this.extractMetadata(req));
    sendSuccess(res, 'Login successful', result, 200);
  };

  public refreshToken = async (req: Request, res: Response): Promise<void> => {
    const dto = req.body as RefreshTokenRequestDto;
    const result = await this.service.refreshToken(dto, this.extractMetadata(req));
    sendSuccess(res, 'Token rotated successfully', result, 200);
  };

  public logout = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) {
      throw new UnauthorizedError('Authentication required', ErrorCode.UNAUTHORIZED);
    }
    const dto = req.body as LogoutRequestDto;
    const result = await this.service.logout(req.user.userId, req.user.sessionId, dto);
    sendSuccess(res, 'Session revoked successfully', result, 200);
  };

  public forgotPassword = async (req: Request, res: Response): Promise<void> => {
    const dto = req.body as ForgotPasswordRequestDto;
    const result = await this.service.forgotPassword(dto);
    sendSuccess(
      res,
      'If an active account exists with that email, a password reset token has been generated',
      result,
      200
    );
  };

  public resetPassword = async (req: Request, res: Response): Promise<void> => {
    const dto = req.body as ResetPasswordRequestDto;
    const result = await this.service.resetPassword(dto);
    sendSuccess(res, 'Password has been reset successfully', result, 200);
  };

  public acceptInvite = async (req: Request, res: Response): Promise<void> => {
    const dto = req.body as AcceptInviteRequestDto;
    const result = await this.service.acceptInvite(dto, this.extractMetadata(req));
    sendSuccess(res, 'Invitation accepted and account activated', result, 200);
  };

  public getMe = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) {
      throw new UnauthorizedError('Authentication required', ErrorCode.UNAUTHORIZED);
    }
    const result = await this.service.getCurrentUser(req.user.userId);
    sendSuccess(res, 'Authenticated user profile retrieved successfully', result, 200);
  };
}

export const authController = new AuthController();
