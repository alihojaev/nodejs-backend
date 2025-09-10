import { SetMetadata } from '@nestjs/common';

export const PERMISSIONS_KEY = 'permissions';
export type PermissionName = string;
export const Permissions = (...permissions: PermissionName[]) => SetMetadata(PERMISSIONS_KEY, permissions);


