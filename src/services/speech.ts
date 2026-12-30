import { createAudioPlayer } from 'expo-audio';
import { File } from 'expo-file-system';
import * as Speech from 'expo-speech';
import { mediaUri } from '@/db/media';
import { Tile } from '@/db/types';
import { useAppStore } from '@/store/useAppStore';

// Every new request bumps this so older, still-running speech sequences stop themselves.
let token = 0;
// Ends the recording that is playing now, releasing its player and settling its promise.
let stopPlayback: (() => void) | null = null;

export function stopSpeaking(): void {
  token++;
  Speech.stop();
  stopPlayback?.();
}

const isEnhanced = (v: Speech.Voice) => v.quality === Speech.VoiceQuality.Enhanced;
// Network voices sound great but fail without a connection, so offline ones win ties.
const isOnDevice = (v: Speech.Voice) => !/network/i.test(v.identifier);

// undefined = not looked up yet, null = nothing better than the system default.
let bestVoice: string | null | undefined;

/** Finds the most natural-sounding English voice installed, so the default isn't the robotic one. */
async function findBestVoice(): Promise<string | null> {
  if (bestVoice !== undefined) return bestVoice;
  try {
    const voices = await getEnglishVoices();
    const us = voices.filter((v) => v.language?.replace('_', '-').toLowerCase() === 'en-us');
    const best = (us.length ? us : voices).find((v) => isEnhanced(v) && isOnDevice(v)) ?? voices.find(isEnhanced);
    bestVoice = best?.identifier ?? null;
  } catch {
    bestVoice = null;
  }
  return bestVoice;
}

async function sayText(text: string, extra?: { pitch?: number; rate?: number }): Promise<void> {
  const { settings } = useAppStore.getState();
  const mine = token;
  const voice = settings.voice ?? (await findBestVoice());
  // Something else started or stopped speaking while the voice was being looked up.
  if (mine !== token) return;
  return new Promise<void>((resolve) => {
    Speech.speak(text, {
      ...(voice ? { voice } : { language: 'en-US' }),
      rate: extra?.rate ?? settings.rate,
      pitch: extra?.pitch ?? 1.0,
      onDone: () => resolve(),
      onStopped: () => resolve(),
      onError: () => resolve(),
    });
  });
}

/** Plays a recording. Resolves false if it is missing or broken, true if it played or was interrupted. */
function playRecording(fileName: string): Promise<boolean> {
  return new Promise<boolean>((resolve) => {
    try {
      const uri = mediaUri(fileName);
      if (!uri || !new File(uri).exists) return resolve(false);
      const player = createAudioPlayer(uri);
      let done = false;
      const finish = (played: boolean) => {
        if (done) return;
        done = true;
        sub.remove();
        clearTimeout(timer);
        if (stopPlayback === interrupt) stopPlayback = null;
        player.release();
        resolve(played);
      };
      const interrupt = () => finish(true);
      const sub = player.addListener('playbackStatusUpdate', (s) => {
        if (s.error) finish(false);
        else if (s.didJustFinish) finish(true);
      });
      // Safety net so a broken recording can never stall a sentence. One that never loaded counts as broken.
      const timer = setTimeout(() => finish(player.isLoaded), 20000);
      stopPlayback = interrupt;
      try {
        player.play();
      } catch {
        finish(false);
      }
    } catch {
      resolve(false);
    }
  });
}

/** Speaks one word, using the parent's recording if there is one. Interrupts anything already playing. */
export async function speakTile(tile: Tile): Promise<void> {
  stopSpeaking();
  const mine = token;
  if (tile.audioFile && (await playRecording(tile.audioFile))) return;
  if (mine === token) await sayText(tile.label);
}

/** Speaks a whole sentence. Words without recordings are spoken together so it sounds natural. */
export async function speakTiles(tiles: Tile[]): Promise<void> {
  if (tiles.length === 0) return;
  stopSpeaking();
  const mine = token;
  if (!tiles.some((t) => t.audioFile)) {
    await sayText(tiles.map((t) => t.label).join(' '));
    return;
  }
  let pending: string[] = [];
  const flush = async () => {
    if (pending.length && mine === token) await sayText(pending.join(' '));
    pending = [];
  };
  for (const t of tiles) {
    if (mine !== token) return;
    if (t.audioFile) {
      await flush();
      if (mine !== token) return;
      // A recording that cannot be played is spoken along with the words that follow it.
      if (!(await playRecording(t.audioFile))) pending.push(t.label);
    } else {
      pending.push(t.label);
    }
  }
  await flush();
}

/** Speaks plain text (used by learning games, stories and animals). */
export async function speakText(text: string, extra?: { pitch?: number; rate?: number }): Promise<void> {
  stopSpeaking();
  await sayText(text, extra);
}

/** English voices installed on this device, most natural-sounding first, for the parent's voice picker. */
export async function getEnglishVoices(): Promise<Speech.Voice[]> {
  const all = await Speech.getAvailableVoicesAsync();
  return all
    .filter((v) => v.language?.toLowerCase().startsWith('en'))
    .sort((a, b) => Number(isEnhanced(b)) - Number(isEnhanced(a)) || a.name.localeCompare(b.name));
}

/** Plays a saved recording by file name (used for previewing in the word editor). */
export async function playMedia(fileName: string): Promise<void> {
  stopSpeaking();
  await playRecording(fileName);
}
