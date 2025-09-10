export type RsqlNode = LogicalNode | ComparisonNode;

export interface LogicalNode {
  type: 'AND' | 'OR';
  children: RsqlNode[];
}

export interface ComparisonNode {
  type: 'COMPARISON';
  selector: string;
  operator: string;
  arguments: string[];
}


