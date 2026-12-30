import * as SQLite from 'expo-sqlite';

/** One entry per schema version, applied in order. Never edit a released entry; append a new one. */
const MIGRATIONS = [
  // 1: initial tables. IF NOT EXISTS because installs from before versioning already have them.
  `
    CREATE TABLE IF NOT EXISTS categories (
      id TEXT PRIMARY KEY NOT NULL,
      name TEXT NOT NULL,
      emoji TEXT NOT NULL,
      color TEXT NOT NULL,
      sortOrder INTEGER NOT NULL DEFAULT 0,
      hidden INTEGER NOT NULL DEFAULT 0,
      builtIn INTEGER NOT NULL DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS tiles (
      id TEXT PRIMARY KEY NOT NULL,
      label TEXT NOT NULL,
      categoryId TEXT NOT NULL,
      emoji TEXT,
      imageFile TEXT,
      audioFile TEXT,
      hidden INTEGER NOT NULL DEFAULT 0,
      sortOrder INTEGER NOT NULL DEFAULT 0,
      builtIn INTEGER NOT NULL DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY NOT NULL,
      value TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS progress (
      activity TEXT PRIMARY KEY NOT NULL,
      stars INTEGER NOT NULL DEFAULT 0
    );
  `,
];

let dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;

async function migrate(db: SQLite.SQLiteDatabase): Promise<void> {
  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  for (let version = row?.user_version ?? 0; version < MIGRATIONS.length; version++) {
    await db.withTransactionAsync(async () => {
      await db.execAsync(MIGRATIONS[version]);
      await db.execAsync(`PRAGMA user_version = ${version + 1}`);
    });
  }
}

/** Opens the database once and brings its tables up to date. */
export function getDb(): Promise<SQLite.SQLiteDatabase> {
  if (!dbPromise) {
    dbPromise = (async () => {
      const db = await SQLite.openDatabaseAsync('talkandplay.db');
      await db.execAsync('PRAGMA journal_mode = WAL');
      await migrate(db);
      return db;
    })().catch((e) => {
      // Forget the failed attempt so a retry opens the database again instead of replaying the error.
      dbPromise = null;
      throw e;
    });
  }
  return dbPromise;
}

let writeQueue: Promise<unknown> = Promise.resolve();

/**
 * A multi-statement write that unrelated queries cannot join. Calls run one at a time, because two exclusive
 * transactions would fail with "database is locked". Use `txn` for every query inside. Native only, not web.
 */
export function writeTransaction(task: (txn: SQLite.SQLiteDatabase) => Promise<void>): Promise<void> {
  const run = writeQueue.then(async () => (await getDb()).withExclusiveTransactionAsync(task));
  writeQueue = run.catch(() => {});
  return run;
}
