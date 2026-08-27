// Type declarations for sql.js (WASM-based SQLite)
declare module 'sql.js' {
  export interface SqlJsStatic {
    Database: {
      new (): SqlJsDatabase;
      new (buffer: Uint8Array): SqlJsDatabase;
    };
  }

  export interface SqlJsDatabase {
    exec(sql: string): SqlJsResult[][];
    prepare(sql: string): SqlJsStatement;
    export(): Uint8Array;
    close(): void;
  }

  export interface SqlJsStatement {
    step(): boolean;
    free(): void;
    get(): any[];
   getColumnNames(): string[];
    rowAsObject(): Record<string, any>;
    rowAsValues(): any[];
    bind(...params: any[]): void;
    reset(): void;
  }

  export interface SqlJsResult {
    columns: string[];
    values: any[][];
  }

  export interface SqlJsOptions {
    locateFile?: (path: string) => string;
  }

  export default function initSqlJs(options?: SqlJsOptions): Promise<SqlJsStatic>;
}