import { FadeIn, FadeInDown, FadeOut, ZoomIn } from 'react-native-reanimated';

/**
 * Shared entrance/exit presets. Reanimated honors the system "remove animations" setting for these by default
 * (see ReducedMotionConfig in the root layout), so nothing here needs its own reduced-motion check.
 * Keep them short and gentle: this app is used by children, often while concentrating on one task.
 */
export const STAGGER_MS = 50;

/** A card or row settling into place; pass its index to stagger a list. */
export const enterUp = (index = 0) => FadeInDown.delay(Math.min(index, 8) * STAGGER_MS).duration(280).springify().damping(18);

/** A soft fade for text and messages. */
export const enterFade = FadeIn.duration(220);
export const exitFade = FadeOut.duration(140);

/** A small pop for something a child just added, like a word in the sentence strip. */
export const enterPop = ZoomIn.duration(180);
