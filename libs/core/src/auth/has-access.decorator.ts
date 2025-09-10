import { SetMetadata } from '@nestjs/common';
import { AccessType } from './access-type.enum';

export const HAS_ACCESS_KEY = 'has-access';
export const HasAccess = (access: AccessType) => SetMetadata(HAS_ACCESS_KEY, access);


