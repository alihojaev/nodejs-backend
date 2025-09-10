import { SetMetadata } from '@nestjs/common';

export const HAS_PERMISSION_KEY = 'has-permission';
export const HasPermission = (permissionPrefix: string) => SetMetadata(HAS_PERMISSION_KEY, permissionPrefix);


