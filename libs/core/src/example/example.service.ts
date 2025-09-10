import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ExampleDictEntity } from './example.entity';
import { ExampleDictDto } from './example.dto';
import { toDto, toDtoList, toEntity } from './example.mapper';
import { RsqlParser, RsqlTypeormAdapter } from '../rsql';

@Injectable()
export class ExampleDictService {
  constructor(
    @InjectRepository(ExampleDictEntity)
    private readonly repo: Repository<ExampleDictEntity>,
  ) {}

  async save(dto: ExampleDictDto) {
    const entity = toEntity(dto);
    const saved = await this.repo.save(entity);
    return saved.id;
  }

  async update(id: string, dto: ExampleDictDto) {
    const entity = toEntity({ ...dto, id });
    const saved = await this.repo.save(entity);
    return saved.id;
  }

  async patch(id: string, fields: Record<string, any>) {
    // простая валидация пустых значений
    Object.entries(fields).forEach(([_, v]) => {
      if (String(v).trim().length === 0) {
        throw new Error('patch error');
      }
    });
    await this.repo.update({ id } as any, fields);
    return id;
  }

  async listAll() {
    const list = await this.repo.find({ where: { rdt: null } as any });
    return toDtoList(list);
  }

  async searchPageable(query: string | undefined, page: number, size: number) {
    const parser = new RsqlParser();
    const node = parser.parse(query ?? '');
    const qb = this.repo.createQueryBuilder('e');
    new RsqlTypeormAdapter<ExampleDictEntity>('e').apply(qb, node);
    qb.andWhere('e.rdt IS NULL');
    const [items, total] = await qb.take(size).skip(page * size).getManyAndCount();
    const pages = Math.ceil(total / size);
    return { items: toDtoList(items), total, page, size, pages };
  }

  async getById(id: string) {
    const entity = await this.repo.findOne({ where: { id } as any });
    if (!entity) throw new Error('record not found');
    return toDto(entity);
  }

  async delete(id: string) {
    await this.repo.update({ id } as any, { rdt: new Date() } as any);
  }

}


