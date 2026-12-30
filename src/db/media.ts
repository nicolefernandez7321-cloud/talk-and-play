import { Directory, File, Paths } from 'expo-file-system';
import * as ImageManipulator from 'expo-image-manipulator';
import { randomUUID } from 'expo-crypto';

/** Photos and voice recordings live here, so they survive cache clears. */
export function mediaDir(): Directory {
  const dir = new Directory(Paths.document, 'media');
  if (!dir.exists) dir.create({ intermediates: true, idempotent: true });
  return dir;
}

export function mediaUri(fileName: string | null | undefined): string | null {
  if (!fileName) return null;
  return new File(mediaDir(), fileName).uri;
}

/** Shrinks a picked/captured photo to 512px wide, saves it in the media dir and returns the file name. */
export async function savePhoto(sourceUri: string): Promise<string> {
  const ctx = ImageManipulator.ImageManipulator.manipulate(sourceUri).resize({ width: 512 });
  const rendered = await ctx.renderAsync();
  const result = await rendered.saveAsync({
    format: ImageManipulator.SaveFormat.JPEG,
    compress: 0.8,
  });
  const name = `${randomUUID()}.jpg`;
  new File(result.uri).move(new File(mediaDir(), name));
  return name;
}

/** Moves a finished recording into the media dir and returns the file name. */
export function saveRecording(sourceUri: string): string {
  const name = `${randomUUID()}.m4a`;
  new File(sourceUri).move(new File(mediaDir(), name));
  return name;
}

export function deleteMedia(fileName: string | null | undefined): void {
  if (!fileName) return;
  try {
    const file = new File(mediaDir(), fileName);
    if (file.exists) file.delete();
  } catch {
    // A leftover file is harmless; failing here would report an already saved change as lost.
  }
}
