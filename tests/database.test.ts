import { describe, it, expect, beforeAll, beforeEach } from 'vitest';
import { DatabaseService, initSqlJsInstance } from '../electron/database';

describe('DatabaseService (sql.js)', () => {
  beforeAll(async () => {
    // Initialize sql.js WASM module once for all tests
    await initSqlJsInstance();
  });

  describe('constructor', () => {
    it('should create database instance', () => {
      const db = new DatabaseService({ dbPath: ':memory:' });
      expect(db.getInstance()).toBeDefined();
      expect(db.getPath()).toBe(':memory:');
    });
  });

  describe('applyMigrations', () => {
    it('should create schema_migrations tracking table', () => {
      const db = new DatabaseService({ dbPath: ':memory:' });
      const tables = db.all("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name");
      const names = tables.map(t => t.name);
      expect(names).toContain('schema_migrations');
    });

    it('should be idempotent - running twice should not cause errors', () => {
      const db = new DatabaseService({ dbPath: ':memory:' });

      // Create a fake migration
      const stmt = db.getInstance().prepare(
        'INSERT INTO schema_migrations (migration_name) VALUES (?)'
      );
      stmt.run(['test_migration.sql']);
      stmt.free();

      // Running applyMigrations should not throw even if migrations dir is empty
      expect(() => {
        db.applyMigrations();
      }).not.toThrow();
    });

    it('should accept a custom migrations directory', () => {
      const db = new DatabaseService({ dbPath: ':memory:' });
      // This should just be a no-op since we don't have any migrations
      expect(() => {
        db.applyMigrations('./nonexistent');
      }).not.toThrow();
    });
  });

  describe('query operations', () => {
    let db: DatabaseService;

    beforeEach(() => {
      db = new DatabaseService({ dbPath: ':memory:' });
    });

    it('should be able to create tables and insert data', () => {
      db.runQuery(`
        CREATE TABLE test (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name TEXT NOT NULL
        )
      `);
      db.runQuery('INSERT INTO test (name) VALUES (?)', ['Alice']);
      db.runQuery('INSERT INTO test (name) VALUES (?)', ['Bob']);

      const rows = db.all<{ id: number; name: string }>('SELECT * FROM test ORDER BY id');
      expect(rows).toHaveLength(2);
      expect(rows[0].name).toBe('Alice');
      expect(rows[1].name).toBe('Bob');
    });

    it('should be able to query a single row', () => {
      db.runQuery('CREATE TABLE items (id INTEGER, label TEXT)');
      db.runQuery('INSERT INTO items VALUES (?, ?)', [1, 'Widget']);

      const row = db.one<{ id: number; label: string }>(
        'SELECT * FROM items WHERE id = ?',
        [1]
      );
      expect(row).toBeDefined();
      expect(row?.label).toBe('Widget');
    });

    it('should return empty array when no rows match', () => {
      db.runQuery('CREATE TABLE empty (id INTEGER)');
      const rows = db.all('SELECT * FROM empty');
      expect(rows).toHaveLength(0);
    });
  });

  describe('close', () => {
    it('should be a no-op for sql.js', () => {
      const db = new DatabaseService({ dbPath: ':memory:' });
      expect(() => db.close()).not.toThrow();
    });
  });
});