export interface QueryResult {
  rowsAffected: number;
  lastInsertId?: number;
}

export default class Database {
  static load(path: string): Promise<Database>;
  select<Result>(query: string, bindValues?: unknown[]): Promise<Result>;
  execute(query: string, bindValues?: unknown[]): Promise<QueryResult>;
  close(): Promise<boolean>;
}
