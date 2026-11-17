import { SystemPermissionName, SystemRoleName } from './rbac.constants';

export interface AuthenticatedUserContext {
  userId: string;
  organizationId: string;
  email: string;
  sessionId: string;
  roles: string[];
  permissions: string[];
}

export interface RbacCheckOptions {
  roles?: readonly (SystemRoleName | string)[];
  permissions?: readonly (SystemPermissionName | string)[];
  requireAllPermissions?: boolean;
}
