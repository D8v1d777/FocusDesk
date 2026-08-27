declare module 'sql.js' {
  interface SqlJsStatic {
    Database: new () => {
      exec(sql: string): unknown;
      prepare(sql: string): {
        bind(params: unknown[]): void;
        step(): boolean;
        free(): void;
        getAsObject(): Record<string, unknown>;
        getColumnNames(): string[];
      };
    };
  }

  const initSqlJs: (options?: { locateFile?: (path: string) => string }) => Promise<SqlJsStatic>;
  export default initSqlJs;
}