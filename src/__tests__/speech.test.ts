import * as Speech from 'expo-speech';
import type { Tile } from '@/db/types';
import { speakTile, speakTiles, stopSpeaking } from '@/services/speech';

type Status = { didJustFinish?: boolean; error?: string | null };

const mockPlayers: { emit: (s: Status) => void; release: jest.Mock }[] = [];
const mockMissing = new Set<string>();

jest.mock('expo-audio', () => ({
  createAudioPlayer: () => {
    let listener: (s: Status) => void = () => {};
    const player = {
      isLoaded: true,
      play: jest.fn(),
      release: jest.fn(),
      addListener: (_: string, fn: typeof listener) => {
        listener = fn;
        return { remove: jest.fn() };
      },
      emit: (s: Status) => listener(s),
    };
    mockPlayers.push(player);
    return player;
  },
}));
jest.mock('expo-speech', () => ({
  speak: jest.fn((_: string, options: { onDone: () => void }) => options.onDone()),
  stop: jest.fn(),
  VoiceQuality: { Enhanced: 'Enhanced' },
}));
jest.mock('expo-file-system', () => ({
  File: class {
    mockUri: string;
    constructor(uri: string) {
      this.mockUri = uri;
    }
    get exists() {
      return !mockMissing.has(this.mockUri);
    }
  },
}));
jest.mock('@/db/media', () => ({ mediaUri: (name: string) => name }));
jest.mock('@/store/useAppStore', () => ({
  useAppStore: { getState: () => ({ settings: { voice: 'v1', rate: 1 } }) },
}));

const tile = (label: string, audioFile: string | null = null) => ({ label, audioFile }) as Tile;
const spoken = () => jest.mocked(Speech.speak).mock.calls.map(([text]) => text);
const flushPromises = () => new Promise<void>((resolve) => setImmediate(() => resolve()));

beforeEach(() => {
  stopSpeaking();
  jest.clearAllMocks();
  mockPlayers.length = 0;
  mockMissing.clear();
});

it('releases the player and settles when a recording is interrupted', async () => {
  const done = speakTile(tile('Mum', 'mum.m4a'));
  stopSpeaking();
  await done;
  expect(mockPlayers[0].release).toHaveBeenCalledTimes(1);
  expect(spoken()).toEqual([]);
});

it('uses the computer voice when the recording file is missing', async () => {
  mockMissing.add('gone.m4a');
  await speakTile(tile('Dad', 'gone.m4a'));
  expect(spoken()).toEqual(['Dad']);
});

it('uses the computer voice when the recording fails to play', async () => {
  const done = speakTile(tile('Dog', 'bad.m4a'));
  mockPlayers[0].emit({ error: 'unsupported format' });
  await done;
  expect(spoken()).toEqual(['Dog']);
  expect(mockPlayers[0].release).toHaveBeenCalledTimes(1);
});

it('keeps an unplayable word in its place in a sentence', async () => {
  mockMissing.add('gone.m4a');
  const done = speakTiles([tile('I'), tile('want', 'gone.m4a'), tile('juice'), tile('Mum', 'mum.m4a')]);
  await flushPromises();
  mockPlayers[0].emit({ didJustFinish: true });
  await done;
  expect(spoken()).toEqual(['I', 'want juice']);
});
