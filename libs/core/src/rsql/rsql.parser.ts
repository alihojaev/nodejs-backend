import { ComparisonNode, LogicalNode, RsqlNode } from './rsql.types';

export class RsqlParser {
  parse(search: string): RsqlNode {
    if (!search || search.length === 0) return this.parse('rdt=isnull=true');
    const fixed = search.includes('rdt=isnull=true') ? search : `${search};rdt=isnull=true`;
    return this.parseLogical(fixed);
  }

  private parseLogical(input: string): RsqlNode {
    const orParts = this.splitByTopLevel(input, ',');
    if (orParts.length > 1) {
      return { type: 'OR', children: orParts.map((p) => this.parseLogical(p)) } as LogicalNode;
    }
    const andParts = this.splitByTopLevel(input, ';');
    if (andParts.length > 1) {
      return { type: 'AND', children: andParts.map((p) => this.parseLogical(p)) } as LogicalNode;
    }
    return this.parseComparison(input.trim());
  }

  private parseComparison(expr: string): ComparisonNode {
    const operators = [
      '=isnull=',
      '=notnull=',
      '=ilike=',
      '=like=',
      '=member=',
      '=in=',
      '=out=',
      '==',
      '!=',
      '>=',
      '<=',
      '>',
      '<',
      '=ge=',
      '=le=',
      '=gt=',
      '=lt=',
    ];
    for (const op of operators) {
      const idx = expr.indexOf(op);
      if (idx !== -1) {
        const selector = expr.slice(0, idx);
        const rawArg = expr.slice(idx + op.length);
        const args = this.parseArguments(rawArg);
        return { type: 'COMPARISON', selector, operator: op, arguments: args };
      }
    }
    return { type: 'COMPARISON', selector: expr, operator: 'UNKNOWN', arguments: [] };
  }

  private parseArguments(raw: string): string[] {
    if (!raw) return [];
    if (raw.startsWith('(') && raw.endsWith(')')) {
      const inner = raw.slice(1, -1);
      const result: string[] = [];
      let buf = '';
      let depth = 0;
      for (const ch of inner) {
        if (ch === '(') depth++;
        if (ch === ')') depth--;
        if (ch === ',' && depth === 0) {
          result.push(buf.trim());
          buf = '';
        } else {
          buf += ch;
        }
      }
      if (buf) result.push(buf.trim());
      return result;
    }
    return [raw.trim()];
  }

  private splitByTopLevel(input: string, delimiter: string): string[] {
    const parts: string[] = [];
    let buf = '';
    let depth = 0;
    for (const ch of input) {
      if (ch === '(') depth++;
      if (ch === ')') depth--;
      if (ch === delimiter && depth === 0) {
        parts.push(buf);
        buf = '';
      } else {
        buf += ch;
      }
    }
    if (buf) parts.push(buf);
    return parts.map((s) => s.trim()).filter(Boolean);
  }
}


