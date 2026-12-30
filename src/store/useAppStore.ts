import { create } from 'zustand';
import { getSettings, saveSettings } from '@/db/repository';
import { DEFAULT_SETTINGS, Settings, Tile } from '@/db/types';

type AppState = {
  ready: boolean;
  settings: Settings;
  /** Words tapped on the Talk board, in order. */
  sentence: Tile[];
  /** Incremented whenever words/categories change so screens reload their lists. */
  dataVersion: number;
  parentUnlocked: boolean;

  setReady: () => void;
  loadSettings: () => Promise<void>;
  updateSettings: (patch: Partial<Settings>) => Promise<void>;
  addToSentence: (tile: Tile) => void;
  removeLastFromSentence: () => void;
  clearSentence: () => void;
  bumpData: () => void;
  setParentUnlocked: (v: boolean) => void;
};

/** The sentence strip holds at most this many words, so it always stays readable. */
export const MAX_SENTENCE = 12;

export const useAppStore = create<AppState>((set, get) => ({
  ready: false,
  settings: DEFAULT_SETTINGS,
  sentence: [],
  dataVersion: 0,
  parentUnlocked: false,

  setReady: () => set({ ready: true }),
  loadSettings: async () => set({ settings: await getSettings() }),
  updateSettings: async (patch) => {
    const next = { ...get().settings, ...patch };
    set({ settings: next });
    await saveSettings(next);
  },
  addToSentence: (tile) =>
    set((s) => (s.sentence.length >= MAX_SENTENCE ? s : { sentence: [...s.sentence, tile] })),
  removeLastFromSentence: () => set((s) => ({ sentence: s.sentence.slice(0, -1) })),
  clearSentence: () => set({ sentence: [] }),
  bumpData: () => set((s) => ({ dataVersion: s.dataVersion + 1, sentence: [] })),
  setParentUnlocked: (v) => set({ parentUnlocked: v }),
}));
