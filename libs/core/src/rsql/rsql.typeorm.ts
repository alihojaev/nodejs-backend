import { Brackets, ObjectLiteral, SelectQueryBuilder } from 'typeorm';
import { ComparisonNode, LogicalNode, RsqlNode } from './rsql.types';

export class RsqlTypeormAdapter<Entity extends ObjectLiteral> {
  constructor(private readonly alias: string) {}
  private paramIndex = 0;
  private nextKey(prefix = 'p') { this.paramIndex += 1; return `${prefix}${this.paramIndex}`; }

  apply(qb: SelectQueryBuilder<Entity>, node: RsqlNode): SelectQueryBuilder<Entity> {
    if ((node as LogicalNode).type === 'AND' || (node as LogicalNode).type === 'OR') {
      const logical = node as LogicalNode;
      if (logical.type === 'AND') {
        logical.children.forEach((child) => this.apply(qb, child));
      } else {
        const wheres: string[] = [];
        const params: any = {};
        let idx = 0;
        for (const child of logical.children) {
          const tmpQb = qb.connection
            .createQueryBuilder()
            .select(`${this.alias}.id`)
            .from(qb.expressionMap.mainAlias!.target, this.alias);
          this.apply(tmpQb as any, child);
          const where = tmpQb.getSql().split('WHERE')[1]?.trim();
          if (where) {
            wheres.push(`(${where})`);
            Object.assign(params, tmpQb.getParameters());
          }
          idx++;
        }
        if (wheres.length) qb.andWhere(wheres.join(' OR '), params);
      }
      return qb;
    }

    const cmp = node as ComparisonNode;
    const { path, property } = this.ensureJoins(qb, String(cmp.selector).trim());
    const column = `${path}.${property}`;
    switch (cmp.operator) {
      case '=isnull=':
        qb.andWhere(`${column} IS NULL`);
        break;
      case '=notnull=':
        qb.andWhere(`${column} IS NOT NULL`);
        break;
      case '==':
        { const k = this.nextKey(); qb.andWhere(`${column} = :${k}`, { [k]: this.castArg(cmp.arguments[0]) }); }
        break;
      case '!=':
        { const k = this.nextKey(); qb.andWhere(`${column} <> :${k}`, { [k]: this.castArg(cmp.arguments[0]) }); }
        break;
      case '>':
      case '=gt=':
        { const k = this.nextKey(); qb.andWhere(`${column} > :${k}`, { [k]: this.castArg(cmp.arguments[0]) }); }
        break;
      case '>=':
      case '=ge=':
        { const k = this.nextKey(); qb.andWhere(`${column} >= :${k}`, { [k]: this.castArg(cmp.arguments[0]) }); }
        break;
      case '<':
      case '=lt=':
        { const k = this.nextKey(); qb.andWhere(`${column} < :${k}`, { [k]: this.castArg(cmp.arguments[0]) }); }
        break;
      case '<=':
      case '=le=':
        { const k = this.nextKey(); qb.andWhere(`${column} <= :${k}`, { [k]: this.castArg(cmp.arguments[0]) }); }
        break;
      case '=in=':
        { const k = this.nextKey('arr'); qb.andWhere(`${column} IN (:...${k})`, { [k]: (cmp.arguments || []).map((a) => this.castArg(a)) }); }
        break;
      case '=out=':
        { const k = this.nextKey('arr'); qb.andWhere(`${column} NOT IN (:...${k})`, { [k]: (cmp.arguments || []).map((a) => this.castArg(a)) }); }
        break;
      case '=like=':
        { const k = this.nextKey(); qb.andWhere(`${column} LIKE :${k}`, { [k]: String(cmp.arguments[0]).replace(/\*/g, '%') }); }
        break;
      case '=ilike=':
        { const k = this.nextKey(); qb.andWhere(`${column} ILIKE :${k}`, { [k]: String(cmp.arguments[0]).replace(/\*/g, '%') }); }
        break;
      case '=member=':
        { const k = this.nextKey('m'); qb.andWhere(new Brackets((sub) => { sub.andWhere(`:${k} = ANY(${column})`, { [k]: this.castArg(cmp.arguments[0]) }); })); }
        break;
      default:
        break;
    }
    return qb;
  }

  private ensureJoins(qb: SelectQueryBuilder<any>, selector: string): { path: string; property: string } {
    const cleaned = selector.replace(/^\.+/, '');
    const parts = cleaned.split('.').filter(Boolean);
    if (parts.length === 1) return { path: this.alias, property: parts[0] };
    let from = this.alias;
    for (let i = 0; i < parts.length - 1; i++) {
      const joinAlias = `${from}_${parts[i]}`;
      const existing = qb.expressionMap.joinAttributes.find((j) => j.alias?.name === joinAlias);
      if (!existing) qb.leftJoin(`${from}.${parts[i]}`, joinAlias);
      from = joinAlias;
    }
    return { path: from, property: parts[parts.length - 1] };
  }

  private castArg(value: any) {
    if (value == null) return value;
    const v = String(value).replace('%20', ' ').trim();
    // UUID
    if (/^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-5][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}$/.test(v)) return v;
    // DateTime: yyyy-MM-dd HH:mm
    const dtMatch = v.match(/^(\d{4})-(\d{2})-(\d{2}) (\d{2}):(\d{2})$/);
    if (dtMatch) {
      const [_, y, m, d, hh, mm] = dtMatch;
      return new Date(Number(y), Number(m) - 1, Number(d), Number(hh), Number(mm));
    }
    // Date: yyyy-MM-dd
    const dMatch = v.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (dMatch) {
      const [_, y, m, d] = dMatch;
      return new Date(Number(y), Number(m) - 1, Number(d));
    }
    // Integer
    if (/^[-+]?\d+$/.test(v)) return Number(v);
    // Decimal (BigDecimal analogue) — используем number для сравнений
    if (/^[-+]?\d*\.\d+$/.test(v)) return Number(v);
    return v;
  }
}


