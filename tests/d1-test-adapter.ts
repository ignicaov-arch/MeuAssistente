import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import type { Env } from '../functions/lib/types';

export function createTestEnv(): { env: Env; close: () => void } {
  const sqlite = new DatabaseSync(':memory:');
  const migrationSql = fs.readFileSync(
    path.resolve('migrations/0001_init.sql'),
    'utf8',
  );
  sqlite.exec(migrationSql);

  const kvStore = new Map<string, { val: string; meta?: unknown }>();

  const makeStmt = (sql: string, bound: unknown[] = []) => ({
    bind: (...args: unknown[]) => makeStmt(sql, args),
    first: async <T = Record<string, unknown>>() => {
      const row = sqlite.prepare(sql).get(...(bound as never[]));
      return (row ?? null) as T | null;
    },
    all: async <T = Record<string, unknown>>() => {
      const results = sqlite.prepare(sql).all(...(bound as never[]));
      return { results: results as T[], success: true, meta: {} };
    },
    run: async () => {
      const info = sqlite.prepare(sql).run(...(bound as never[]));
      return {
        success: true,
        meta: { changes: Number(info.changes ?? 0), last_row_id: Number(info.lastInsertRowid ?? 0) },
      };
    },
  });

  const DB = {
    prepare: (sql: string) => makeStmt(sql),
    batch: async (stmts: Array<{ run: () => Promise<unknown> }>) => {
      sqlite.exec('BEGIN');
      try {
        const out = [];
        for (const s of stmts) out.push(await s.run());
        sqlite.exec('COMMIT');
        return out;
      } catch (err) {
        sqlite.exec('ROLLBACK');
        throw err;
      }
    },
  } as unknown as D1Database;

  const KV = {
    get: async (key: string, type?: string) => {
      const rec = kvStore.get(key);
      if (!rec) return null;
      if (type === 'arrayBuffer') return Buffer.from(rec.val, 'base64').buffer;
      return rec.val;
    },
    getWithMetadata: async (key: string, type?: string) => {
      const rec = kvStore.get(key);
      if (!rec) return { value: null, metadata: null };
      const value = type === 'arrayBuffer' ? Buffer.from(rec.val, 'base64').buffer : rec.val;
      return { value, metadata: rec.meta ?? null };
    },
    put: async (key: string, value: string | ArrayBuffer, opts?: { metadata?: unknown }) => {
      const val = typeof value === 'string' ? value : Buffer.from(value).toString('base64');
      kvStore.set(key, { val, meta: opts?.metadata });
    },
  } as unknown as KVNamespace;

  const env: Env = {
    DB,
    KV,
    JWT_SECRET: 'test-only-ephemeral-secret-32-chars-minimum-length',
  };

  return { env, close: () => sqlite.close() };
}
