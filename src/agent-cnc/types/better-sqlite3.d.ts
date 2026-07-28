// better-sqlite3 类型声明（optional dependency）
declare module 'better-sqlite3' {
  interface Database {
    prepare(sql: string): Statement;
    exec(sql: string): void;
    close(): void;
  }
  interface Statement {
    get(...params: unknown[]): unknown;
    all(...params: unknown[]): unknown[];
    run(...params: unknown[]): { changes: number; lastInsertRowid: number | bigint };
  }
  function Database(filename: string, options?: { readonly?: boolean; fileMustExist?: boolean }): Database;
  export = Database;
}
