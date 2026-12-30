import * as Crypto from 'expo-crypto';
import { getDb, writeTransaction } from './db';
import { deleteMedia } from './media';
import { Category, DEFAULT_SETTINGS, Settings, Tile } from './types';
import { SEED_CATEGORIES, SEED_TILES } from '@/data/vocabulary';

type CategoryRow = Omit<Category, 'hidden' | 'builtIn'> & { hidden: number; builtIn: number };
type TileRow = Omit<Tile, 'hidden' | 'builtIn'> & { hidden: number; builtIn: number };

const toCategory = (r: CategoryRow): Category => ({ ...r, hidden: !!r.hidden, builtIn: !!r.builtIn });
const toTile = (r: TileRow): Tile => ({ ...r, hidden: !!r.hidden, builtIn: !!r.builtIn });

/** Inserts the starter vocabulary the first time the app runs. */
export async function seedIfEmpty(): Promise<void> {
  const db = await getDb();
  const row = await db.getFirstAsync<{ n: number }>('SELECT COUNT(*) AS n FROM categories');
  if (row && row.n > 0) return;
  await db.withTransactionAsync(async () => {
    let catOrder = 0;
    for (const c of SEED_CATEGORIES) {
      await db.runAsync(
        'INSERT INTO categories (id, name, emoji, color, sortOrder, hidden, builtIn) VALUES (?, ?, ?, ?, ?, 0, 1)',
        c.id, c.name, c.emoji, c.color, catOrder++,
      );
      let order = 0;
      for (const t of SEED_TILES[c.id] ?? []) {
        await db.runAsync(
          'INSERT INTO tiles (id, label, categoryId, emoji, sortOrder, hidden, builtIn) VALUES (?, ?, ?, ?, ?, 0, 1)',
          `${c.id}-${order}`, t.label, c.id, t.emoji, order++,
        );
      }
    }
  });
}

// ---- Categories -----------------------------------------------------------

export async function getCategories(includeHidden = false): Promise<Category[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<CategoryRow>(
    `SELECT * FROM categories ${includeHidden ? '' : 'WHERE hidden = 0'} ORDER BY sortOrder, name`,
  );
  return rows.map(toCategory);
}

export async function addCategory(name: string, emoji: string, color: string): Promise<string> {
  const db = await getDb();
  const id = Crypto.randomUUID();
  const max = await db.getFirstAsync<{ m: number | null }>('SELECT MAX(sortOrder) AS m FROM categories');
  await db.runAsync(
    'INSERT INTO categories (id, name, emoji, color, sortOrder, hidden, builtIn) VALUES (?, ?, ?, ?, ?, 0, 0)',
    id, name.trim(), emoji || '⭐', color, (max?.m ?? -1) + 1,
  );
  return id;
}

export async function updateCategory(id: string, patch: Partial<Pick<Category, 'name' | 'emoji' | 'color' | 'hidden'>>) {
  const db = await getDb();
  const cur = await db.getFirstAsync<CategoryRow>('SELECT * FROM categories WHERE id = ?', id);
  if (!cur) return;
  const next = { ...toCategory(cur), ...patch };
  await db.runAsync(
    'UPDATE categories SET name = ?, emoji = ?, color = ?, hidden = ? WHERE id = ?',
    next.name.trim(), next.emoji, next.color, next.hidden ? 1 : 0, id,
  );
}

/** Deletes a parent-made category and every word in it, including photos and recordings. */
export async function deleteCategory(id: string): Promise<void> {
  let removed: TileRow[] = [];
  await writeTransaction(async (txn) => {
    removed = await txn.getAllAsync<TileRow>('SELECT * FROM tiles WHERE categoryId = ?', id);
    await txn.runAsync('DELETE FROM tiles WHERE categoryId = ?', id);
    await txn.runAsync('DELETE FROM categories WHERE id = ?', id);
  });
  // Only after the commit, so a failed delete never leaves words pointing at missing files.
  for (const t of removed) {
    deleteMedia(t.imageFile);
    deleteMedia(t.audioFile);
  }
}

export async function moveCategory(id: string, direction: -1 | 1): Promise<void> {
  await writeTransaction(async (txn) => {
    const all = await txn.getAllAsync<CategoryRow>('SELECT * FROM categories ORDER BY sortOrder, name');
    await swapOrder(txn, 'categories', all, id, direction);
  });
}

// ---- Tiles ----------------------------------------------------------------

export async function getTiles(opts: { categoryId?: string; includeHidden?: boolean } = {}): Promise<Tile[]> {
  const db = await getDb();
  const where: string[] = [];
  const args: string[] = [];
  if (!opts.includeHidden) where.push('tiles.hidden = 0');
  if (opts.categoryId) {
    where.push('tiles.categoryId = ?');
    args.push(opts.categoryId);
  }
  // Words in a hidden category are hidden too.
  if (!opts.includeHidden) where.push('tiles.categoryId IN (SELECT id FROM categories WHERE hidden = 0)');
  const rows = await db.getAllAsync<TileRow>(
    `SELECT tiles.* FROM tiles ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY tiles.sortOrder, tiles.label`,
    args,
  );
  return rows.map(toTile);
}

export type TileInput = {
  label: string;
  categoryId: string;
  emoji: string | null;
  imageFile: string | null;
  audioFile: string | null;
};

export async function addTile(input: TileInput): Promise<string> {
  const db = await getDb();
  const id = Crypto.randomUUID();
  const max = await db.getFirstAsync<{ m: number | null }>(
    'SELECT MAX(sortOrder) AS m FROM tiles WHERE categoryId = ?',
    input.categoryId,
  );
  await db.runAsync(
    'INSERT INTO tiles (id, label, categoryId, emoji, imageFile, audioFile, hidden, sortOrder, builtIn) VALUES (?, ?, ?, ?, ?, ?, 0, ?, 0)',
    id, input.label.trim(), input.categoryId, input.emoji, input.imageFile, input.audioFile, (max?.m ?? -1) + 1,
  );
  return id;
}

export async function updateTile(id: string, input: TileInput): Promise<void> {
  const db = await getDb();
  const cur = await db.getFirstAsync<TileRow>('SELECT * FROM tiles WHERE id = ?', id);
  if (!cur) return;
  await db.runAsync(
    'UPDATE tiles SET label = ?, categoryId = ?, emoji = ?, imageFile = ?, audioFile = ? WHERE id = ?',
    input.label.trim(), input.categoryId, input.emoji, input.imageFile, input.audioFile, id,
  );
  // Clean up replaced or removed media only once the new values are saved.
  if (cur.imageFile !== input.imageFile) deleteMedia(cur.imageFile);
  if (cur.audioFile !== input.audioFile) deleteMedia(cur.audioFile);
}

export async function setTileHidden(id: string, hidden: boolean): Promise<void> {
  const db = await getDb();
  await db.runAsync('UPDATE tiles SET hidden = ? WHERE id = ?', hidden ? 1 : 0, id);
}

export async function deleteTile(id: string): Promise<void> {
  const db = await getDb();
  const cur = await db.getFirstAsync<TileRow>('SELECT * FROM tiles WHERE id = ?', id);
  if (!cur) return;
  await db.runAsync('DELETE FROM tiles WHERE id = ?', id);
  deleteMedia(cur.imageFile);
  deleteMedia(cur.audioFile);
}

export async function moveTile(id: string, direction: -1 | 1): Promise<void> {
  await writeTransaction(async (txn) => {
    const cur = await txn.getFirstAsync<TileRow>('SELECT * FROM tiles WHERE id = ?', id);
    if (!cur) return;
    const siblings = await txn.getAllAsync<TileRow>(
      'SELECT * FROM tiles WHERE categoryId = ? ORDER BY sortOrder, label',
      cur.categoryId,
    );
    await swapOrder(txn, 'tiles', siblings, id, direction);
  });
}

async function swapOrder(
  txn: Awaited<ReturnType<typeof getDb>>,
  table: 'tiles' | 'categories',
  list: { id: string }[],
  id: string,
  direction: -1 | 1,
) {
  const i = list.findIndex((x) => x.id === id);
  const j = i + direction;
  if (i < 0 || j < 0 || j >= list.length) return;
  // Re-number the whole list so equal sortOrder values never cause a no-op swap.
  const ids = list.map((x) => x.id);
  [ids[i], ids[j]] = [ids[j], ids[i]];
  for (let n = 0; n < ids.length; n++) {
    await txn.runAsync(`UPDATE ${table} SET sortOrder = ? WHERE id = ?`, n, ids[n]);
  }
}

// ---- Settings, PIN, progress ----------------------------------------------

async function getSetting(key: string): Promise<string | null> {
  const db = await getDb();
  const row = await db.getFirstAsync<{ value: string }>('SELECT value FROM settings WHERE key = ?', key);
  return row?.value ?? null;
}

async function setSetting(key: string, value: string): Promise<void> {
  const db = await getDb();
  await db.runAsync('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)', key, value);
}

export async function getSettings(): Promise<Settings> {
  const [voice, rate, columns] = await Promise.all([
    getSetting('voice'),
    getSetting('rate'),
    getSetting('columns'),
  ]);
  const cols = Number(columns);
  return {
    voice: voice || null,
    rate: rate ? Number(rate) : DEFAULT_SETTINGS.rate,
    columns: cols === 2 || cols === 3 || cols === 4 ? cols : DEFAULT_SETTINGS.columns,
  };
}

export async function saveSettings(s: Settings): Promise<void> {
  await setSetting('voice', s.voice ?? '');
  await setSetting('rate', String(s.rate));
  await setSetting('columns', String(s.columns));
}

const hashPin = (pin: string) =>
  Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, `talkandplay:${pin}`);

export async function hasPin(): Promise<boolean> {
  return (await getSetting('pinHash')) !== null;
}

export async function setPin(pin: string): Promise<void> {
  await setSetting('pinHash', await hashPin(pin));
}

export async function verifyPin(pin: string): Promise<boolean> {
  const stored = await getSetting('pinHash');
  return stored !== null && stored === (await hashPin(pin));
}

export async function addStars(activity: string, n = 1): Promise<number> {
  const db = await getDb();
  await db.runAsync(
    'INSERT INTO progress (activity, stars) VALUES (?, ?) ON CONFLICT(activity) DO UPDATE SET stars = stars + ?',
    activity, n, n,
  );
  return getStars(activity);
}

export async function getStars(activity: string): Promise<number> {
  const db = await getDb();
  const row = await db.getFirstAsync<{ stars: number }>('SELECT stars FROM progress WHERE activity = ?', activity);
  return row?.stars ?? 0;
}
