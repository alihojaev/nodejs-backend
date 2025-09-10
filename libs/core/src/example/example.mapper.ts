import { ExampleDictEntity } from './example.entity';
import { ExampleDictDto } from './example.dto';

export function toEntity(dto: ExampleDictDto): ExampleDictEntity {
  const entity = new ExampleDictEntity();
  if (dto.id) (entity as any).id = dto.id;
  entity.name = dto.name;
  entity.description = dto.description;
  entity.amount = dto.amount as any;
  return entity;
}

export function toDto(entity: ExampleDictEntity): ExampleDictDto {
  return {
    id: (entity as any).id,
    name: entity.name ?? undefined,
    description: entity.description ?? undefined,
    amount: (entity.amount as any) ?? undefined,
  };
}

export function toDtoList(entities: ExampleDictEntity[]): ExampleDictDto[] {
  return entities.map(toDto);
}


