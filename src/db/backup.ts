import * as DocumentPicker from 'expo-document-picker';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { BACKUP_APP, BACKUP_VERSION, Backup, parseBackup } from './backupFormat';
import { writeTransaction } from './db';
import { mediaDir } from './media';
import { getCategories, getTiles } from './repository';

function base64ToBytes(b64: string): Uint8Array {
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

/** Writes every word, picture and recording to one JSON file and opens the share sheet. */
export async function exportBackup(): Promise<void> {
  const categories = await getCategories(true);
  const tiles = await getTiles({ includeHidden: true });
  const media: Record<string, string> = {};
  for (const t of tiles) {
    for (const name of [t.imageFile, t.audioFile]) {
      if (!name || media[name]) continue;
      const f = new File(mediaDir(), name);
      if (f.exists) media[name] = await f.base64();
    }
  }
  const backup: Backup = { app: BACKUP_APP, version: BACKUP_VERSION, categories, tiles, media };
  const stamp = new Date().toISOString().slice(0, 10);
  const out = new File(Paths.cache, `talk-and-play-backup-${stamp}.json`);
  if (out.exists) out.delete();
  out.create();
  out.write(JSON.stringify(backup));
  if (!(await Sharing.isAvailableAsync())) throw new Error('Sharing is not available on this device.');
  await Sharing.shareAsync(out.uri, { mimeType: 'application/json', dialogTitle: 'Save Talk & Play backup' });
}

/** Lets the parent pick a backup file and replaces the current words with its contents. Returns false if cancelled. */
export async function importBackup(): Promise<boolean> {
  const picked = await DocumentPicker.getDocumentAsync({
    type: ['application/json', 'text/plain', '*/*'],
    copyToCacheDirectory: true,
  });
  if (picked.canceled || !picked.assets[0]) return false;
  const text = await new File(picked.assets[0].uri).text();
  const backup = parseBackup(text);

  // Write the media first so a failure leaves the existing data untouched.
  const dir = mediaDir();
  for (const [name, b64] of Object.entries(backup.media)) {
    const f = new File(dir, name);
    if (f.exists) f.delete();
    f.create();
    f.write(base64ToBytes(b64));
  }

  await writeTransaction(async (txn) => {
    await txn.runAsync('DELETE FROM tiles');
    await txn.runAsync('DELETE FROM categories');
    for (const c of backup.categories) {
      await txn.runAsync(
        'INSERT INTO categories (id, name, emoji, color, sortOrder, hidden, builtIn) VALUES (?, ?, ?, ?, ?, ?, ?)',
        c.id, c.name, c.emoji, c.color, c.sortOrder, c.hidden ? 1 : 0, c.builtIn ? 1 : 0,
      );
    }
    for (const t of backup.tiles) {
      await txn.runAsync(
        'INSERT INTO tiles (id, label, categoryId, emoji, imageFile, audioFile, hidden, sortOrder, builtIn) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
        t.id, t.label, t.categoryId, t.emoji, t.imageFile, t.audioFile, t.hidden ? 1 : 0, t.sortOrder, t.builtIn ? 1 : 0,
      );
    }
  });

  // Remove media that no tile uses any more.
  const used = new Set(backup.tiles.flatMap((t) => [t.imageFile, t.audioFile]).filter(Boolean) as string[]);
  for (const entry of dir.list()) {
    if (entry instanceof File && !used.has(entry.name)) entry.delete();
  }
  return true;
}
