import { useAuthStore } from '../stores/useAuthStore';

export function usePermission(permissionOrPermissions: string | string[], requireAll = true): boolean {
  const { user } = useAuthStore();

  if (!user) return false;

  // Platform SUPER_ADMIN has unrestricted global access
  if (user.roles.includes('SUPER_ADMIN')) {
    return true;
  }

  const userPerms = user.permissions || [];

  if (Array.isArray(permissionOrPermissions)) {
    return requireAll
      ? permissionOrPermissions.every((p) => userPerms.includes(p))
      : permissionOrPermissions.some((p) => userPerms.includes(p));
  }

  return userPerms.includes(permissionOrPermissions);
}

export function useRole(roleOrRoles: string | string[]): boolean {
  const { user } = useAuthStore();

  if (!user) return false;

  if (user.roles.includes('SUPER_ADMIN')) {
    return true;
  }

  if (Array.isArray(roleOrRoles)) {
    return roleOrRoles.some((r) => user.roles.includes(r));
  }

  return user.roles.includes(roleOrRoles);
}
