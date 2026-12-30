export type Category = {
  id: string;
  name: string;
  emoji: string;
  color: string;
  sortOrder: number;
  hidden: boolean;
  builtIn: boolean;
};

export type Tile = {
  id: string;
  label: string;
  categoryId: string;
  /** Default picture. Shown when there is no photo. */
  emoji: string | null;
  /** File name inside the media directory (parent photo). */
  imageFile: string | null;
  /** File name inside the media directory (parent voice recording). */
  audioFile: string | null;
  hidden: boolean;
  sortOrder: number;
  builtIn: boolean;
};

export type Settings = {
  /** Voice identifier from expo-speech, or null for the system default. */
  voice: string | null;
  /** Speech rate, 0.5 (slow) to 1.2 (fast). */
  rate: number;
  /** Tiles per row on the Talk board. */
  columns: 2 | 3 | 4;
};

export const DEFAULT_SETTINGS: Settings = { voice: null, rate: 0.85, columns: 3 };
