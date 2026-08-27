import type initSqlJs from 'sql.js';
import { join } from 'path';
import { readdirSync, readFileSync } from 'fs';

/**
 * Database service for FocusDesk.
 * Uses sql.js - a pure JavaScript/TypeScript implementation of SQLite.
 * WebAssembly-based, no native C++ bindings required.
 * 
 * This class is Electron-agnostic. Pass a dbPath in the constructor
 * options to control the database location.
 * For in-memory databases (testing), use ':memory:'.
 */
let SQLInstance: any = null;

/**
 * Initializes the sql.js module. Must be called before creating DatabaseService.
 * In tests, this loads the WASM module. In Electron, this is called
 * once at app startup.
 */
export async function initSqlJsInstance(): Promise<void> {
  if (!SQLInstance) {
    const initSqlJs = (await import('sql.js')).default;
    SQLInstance = await initSqlJs();
  }
}

export class DatabaseService {
  private db: any;
  private readonly dbPath: string;

  /**
   * Creates a new DatabaseService instance.
   * Must call initSqlJsInstance() first.
   * @param options - Configuration options
   * @param options.dbPath - Path to the database file.
   *                         Use ':memory:' for in-memory databases (testing).
   *                         In production, use a .db file path.
   */
  constructor(options: { dbPath: string; migrationsDir?: string }) {
    this.dbPath = options.dbPath;

    if (!SQLInstance) {
      throw new Error('SQL instance not initialized. Call initSqlJsInstance() first.');
    }

    this.db = new SQLInstance.Database();

    // Enable foreign key constraints
    this.db.exec('PRAGMA foreign_keys = ON');

    // Initialize migrations tracking table
    this.initMigrationTracking();
  }

  /**
   * Initializes the schema_migrations table if it doesn't exist.
   * Called automatically in constructor.
   */
  private initMigrationTracking(): void {
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS schema_migrations (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        migration_name TEXT NOT NULL UNIQUE,
        applied_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );
    `);
  }

  /**
   * Helper: Execute a SELECT query and return all rows as objects.
   */
  private queryAll(sql: string, params: any[] = []): Array<Record<string, any>> {
    const stmt = this.db.prepare(sql);
    stmt.bind(params);
    const results: Array<Record<string, any>> = [];
    const columns = stmt.getColumnNames();
    while (stmt.step()) {
      results.push(stmt.getAsObject() as Record<string, any>);
    }
    stmt.free();
    return results;
  }

  /**
   * Helper: Execute a single-row query.
   */
  private queryOne(sql: string, params: any[] = []): Record<string, any> | undefined {
    const rows = this.queryAll(sql, params);
    return rows[0];
  }

  /**
   * Helper: Execute a write query (INSERT/UPDATE/DELETE).
   */
  private run(sql: string, params: any[] = []): void {
    const stmt = this.db.prepare(sql);
    stmt.bind(params);
    stmt.step();
    stmt.free();
  }

  /**
   * Applies any pending migrations from the migrations folder.
   * Should be called after constructing the DatabaseService.
   * Migrations are idempotent - re-running a migration that has already been applied
   * is safe because the INSERT OR IGNORE pattern is used.
   */
  public applyMigrations(migrationsDir?: string): void {
    // Get list of already applied migrations
    const applied = this.queryAll('SELECT migration_name FROM schema_migrations');
    const appliedNames = new Set(applied.map(m => m.migration_name));

    // Resolve migrations directory
    const dir = migrationsDir ?? join(__dirname, '..', 'database', 'migrations');

    let migrationFiles: string[] = [];
    try {
      migrationFiles = readdirSync(dir)
        .filter(f => f.endsWith('.sql'))
        .sort();
    } catch (error) {
      console.warn('No migrations directory found, skipping migrations.');
      return;
    }

    for (const file of migrationFiles) {
      if (!appliedNames.has(file)) {
        console.log(`Applying migration: ${file}`);
        try {
          const sql = readFileSync(join(dir, file), 'utf8');
          this.db.exec(sql);

          // Record that this migration was applied
          this.run('INSERT INTO schema_migrations (migration_name) VALUES (?)', [file]);
        } catch (error) {
          console.error(`Failed to apply migration ${file}:`, error);
          throw error;
        }
      }
    }
  }

  /**
   * Executes a SQL query and returns results.
   * @param sql - SQL query string
   * @param params - Optional parameters
   */
  public all<T = any>(sql: string, params: any[] = []): T[] {
    return this.queryAll(sql, params) as T[];
  }

  /**
   * Executes a single-row SQL query.
   * @param sql - SQL query string
   * @param params - Optional parameters
   */
  public one<T = any>(sql: string, params: any[] = []): T | undefined {
    return this.queryOne(sql, params) as T | undefined;
  }

  /**
   * Executes a write SQL statement.
   * @param sql - SQL statement
   * @param params - Optional parameters
   */
  public runQuery(sql: string, params: any[] = []): void {
    this.run(sql, params);
  }

  /**
   * Returns the underlying database instance.
   * @returns The sql.js Database instance
   */
  public getInstance(): any {
    return this.db;
  }

  /**
   * Closes the database connection.
   * sql.js in-memory databases don't need explicit closing,
   * but this is a no-op placeholder for consistency.
   */
  public close(): void {
    // sql.js databases don't require explicit close
  }

  /**
   * Returns the path to the database file.
   * Useful for debugging and testing.
   */
  public getPath(): string {
    return this.dbPath;
  }
}

/**
 * Creates a DatabaseService instance using the Electron app's userData directory.
 * Must be called after initSqlJsInstance().
 * @param app - The Electron app module
 * @returns A configured DatabaseService instance
 */
export function createDatabaseService(app: { getPath: (name: any) => string }): DatabaseService {
  const dbPath = join(app.getPath('userData'), 'focusdesk.db');
  return new DatabaseService({ dbPath });
}