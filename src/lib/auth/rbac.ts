// Role-based access control utilities
import { UserRole } from '@prisma/client';

/**
 * Permission definitions for each role
 */
const ROLE_PERMISSIONS: Record<UserRole, string[]> = {
    [UserRole.ADMIN]: [
        'dashboard:create',
        'dashboard:read',
        'dashboard:update',
        'dashboard:delete',
        'widget:create',
        'widget:read',
        'widget:update',
        'widget:delete',
        'user:create',
        'user:read',
        'user:update',
        'user:delete',
        'metrics:create',
        'metrics:read',
        'logs:read',
        'settings:update',
    ],
    [UserRole.ANALYST]: [
        'dashboard:create',
        'dashboard:read',
        'dashboard:update',
        'widget:create',
        'widget:read',
        'widget:update',
        'widget:delete',
        'metrics:read',
        'metrics:create',
    ],
    [UserRole.VIEWER]: ['dashboard:read', 'widget:read', 'metrics:read'],
};

/**
 * Check if a role has a specific permission
 */
export function hasPermission(role: UserRole, permission: string): boolean {
    const permissions = ROLE_PERMISSIONS[role] || [];
    return permissions.includes(permission);
}

/**
 * Check if a role has any of the specified permissions
 */
export function hasAnyPermission(role: UserRole, permissions: string[]): boolean {
    return permissions.some((permission) => hasPermission(role, permission));
}

/**
 * Check if a role has all of the specified permissions
 */
export function hasAllPermissions(role: UserRole, permissions: string[]): boolean {
    return permissions.every((permission) => hasPermission(role, permission));
}

/**
 * Check if a user can access a resource
 */
export function canAccessResource(
    userRole: UserRole,
    resourceOwnerId: string,
    currentUserId: string,
    action: 'read' | 'update' | 'delete'
): boolean {
    // Admins can access everything
    if (userRole === UserRole.ADMIN) {
        return true;
    }

    // Users can access their own resources
    if (resourceOwnerId === currentUserId) {
        return true;
    }

    // Analysts can read public resources
    if (userRole === UserRole.ANALYST && action === 'read') {
        return true;
    }

    return false;
}

/**
 * Get all permissions for a role
 */
export function getRolePermissions(role: UserRole): string[] {
    return ROLE_PERMISSIONS[role] || [];
}

/**
 * Check if role is at least the minimum required role
 */
export function hasMinimumRole(userRole: UserRole, minimumRole: UserRole): boolean {
    const roleHierarchy = {
        [UserRole.VIEWER]: 0,
        [UserRole.ANALYST]: 1,
        [UserRole.ADMIN]: 2,
    };

    return roleHierarchy[userRole] >= roleHierarchy[minimumRole];
}
