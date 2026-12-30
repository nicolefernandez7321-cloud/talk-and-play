import type { Category, Tile } from './types';

export const BACKUP_APP = 'talk-and-play';
export const BACKUP_VERSION = 1;

export type Backup = {
  app: typeof BACKUP_APP;
  version: number;
  categories: Category[];
  tiles: Tile[];
  /** File name -> base64 contents, for every photo and recording used by a tile. */
  media: Record<string, string>;
};

const isString = (v: unknown): v is string => typeof v === 'string';

/** Parses and validates backup text. Throws a readable Error if it isn't a Talk & Play backup. */
export function parseBackup(text: string): Backup {
  let data: any;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error('That file is not a Talk & Play backup.');
  }
  if (!data || data.app !== BACKUP_APP || !Array.isArray(data.categories) || !Array.isArray(data.tiles)) {
    throw new Error('That file is not a Talk & Play backup.');
  }
  if (typeof data.version !== 'number' || data.version > BACKUP_VERSION) {
    throw new Error('This backup was made by a newer version of the app.');
  }
  const categoryIds = new Set<string>();
  for (const c of data.categories) {
    if (!c || !isString(c.id) || !isString(c.name) || !isString(c.emoji) || !isString(c.color)) {
      throw new Error('The backup file is damaged (bad category).');
    }
    categoryIds.add(c.id);
  }
  const media: Record<string, string> = data.media && typeof data.media === 'object' ? data.media : {};
  for (const t of data.tiles) {
    if (!t || !isString(t.id) || !isString(t.label) || !categoryIds.has(t.categoryId)) {
      throw new Error('The backup file is damaged (bad word).');
    }
    for (const f of [t.imageFile, t.audioFile]) {
      // Media names are used as file names: refuse anything that could escape the media folder.
      if (f != null && (!isString(f) || /[\\/]|\.\./.test(f))) {
        throw new Error('The backup file is damaged (bad file name).');
      }
    }
  }
  for (const name of Object.keys(media)) {
    if (/[\\/]|\.\./.test(name) || !isString(media[name])) {
      throw new Error('The backup file is damaged (bad file name).');
    }
  }
  return {
    app: BACKUP_APP,
    version: data.version,
    categories: data.categories.map((c: any, i: number) => ({
      id: c.id,
      name: c.name,
      emoji: c.emoji,
      color: c.color,
      sortOrder: typeof c.sortOrder === 'number' ? c.sortOrder : i,
      hidden: !!c.hidden,
      builtIn: !!c.builtIn,
    })),
    tiles: data.tiles.map((t: any, i: number) => ({
      id: t.id,
      label: t.label,
      categoryId: t.categoryId,
      emoji: isString(t.emoji) ? t.emoji : null,
      imageFile: isString(t.imageFile) ? t.imageFile : null,
      audioFile: isString(t.audioFile) ? t.audioFile : null,
      hidden: !!t.hidden,
      sortOrder: typeof t.sortOrder === 'number' ? t.sortOrder : i,
      builtIn: !!t.builtIn,
    })),
    media,
  };
}
