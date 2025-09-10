import { ValidationException } from '../../exceptions/validation.exception';

export interface Validatable {
  validateMessage(): string | null;
  validate(): void;
}

export abstract class BaseValidatable implements Validatable {
  abstract validateMessage(): string | null;

  validate(): void {
    const result = this.validateMessage();
    if (result != null) throw new ValidationException(result);
  }
}

export function validateUuid(value: string | null | undefined): string | null {
  if (value == null) return 'id is required';
  const uuidRegex = /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-5][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}$/;
  return uuidRegex.test(String(value)) ? null : 'Не верный диапазон id';
}


