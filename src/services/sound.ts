import { AudioPlayer, createAudioPlayer, setAudioModeAsync } from 'expo-audio';
import { File, Paths } from 'expo-file-system';
import { buildSound, encodeWav, SoundName } from './synth';

const players = new Map<SoundName, AudioPlayer>();
let modeSet = false;

function getPlayer(name: SoundName): AudioPlayer {
  let p = players.get(name);
  if (!p) {
    const file = new File(Paths.cache, `sfx-${name}.wav`);
    // The cache can be cleared by Android, so always make sure the file is there.
    if (!file.exists) {
      file.create();
      file.write(encodeWav(buildSound(name)));
    }
    p = createAudioPlayer(file.uri);
    players.set(name, p);
  }
  return p;
}

/** Plays one of the built-in sounds. Safe to call rapidly; a repeat restarts the sound. */
export function playSound(name: SoundName): void {
  try {
    if (!modeSet) {
      modeSet = true;
      setAudioModeAsync({ playsInSilentMode: true }).catch(() => {});
    }
    const p = getPlayer(name);
    p.seekTo(0);
    p.play();
  } catch {
    // Sound effects are a nicety. Never let them break a game.
  }
}
