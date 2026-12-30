import { useAnimatedStyle, useSharedValue, withSequence, withSpring, withTiming } from 'react-native-reanimated';

type Kind = 'wobble' | 'bounce' | 'squash';

const BOUNCY = { damping: 6, stiffness: 300, mass: 0.6 };

/**
 * A short animation to play when something is tapped. Reanimated skips straight to the resting value when
 * the system "remove animations" setting is on.
 */
export function useTapAnimation(kind: Kind) {
  const value = useSharedValue(kind === 'squash' ? 1 : 0);

  const style = useAnimatedStyle(() => {
    if (kind === 'wobble') return { transform: [{ translateX: value.get() }] };
    if (kind === 'bounce') return { transform: [{ translateY: value.get() }] };
    return { transform: [{ scale: value.get() }] };
  });

  const play = () => {
    if (kind === 'wobble') {
      value.set(
        withSequence(withTiming(6, { duration: 70 }), withTiming(-6, { duration: 70 }), withTiming(0, { duration: 70 })),
      );
    } else if (kind === 'bounce') {
      value.set(withSequence(withTiming(-18, { duration: 110 }), withSpring(0, BOUNCY)));
    } else {
      value.set(withSequence(withTiming(0.9, { duration: 60 }), withSpring(1, BOUNCY)));
    }
  };

  return [style, play] as const;
}
