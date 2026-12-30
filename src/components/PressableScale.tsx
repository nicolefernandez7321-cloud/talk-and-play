import { ComponentProps } from 'react';
import { Pressable, StyleProp, ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withSpring } from 'react-native-reanimated';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

type Props = Omit<ComponentProps<typeof Pressable>, 'style'> & {
  style?: StyleProp<ViewStyle>;
  /** Scale while pressed. */
  pressedScale?: number;
};

/**
 * A Pressable that springs down on touch and back up on release. The transform runs on the UI thread, and with
 * "remove animations" on it just snaps, so the press still shows without any movement.
 */
export function PressableScale({ style, pressedScale = 0.95, onPressIn, onPressOut, ...rest }: Props) {
  const scale = useSharedValue(1);
  const reduce = useReducedMotion();
  const animated = useAnimatedStyle(() => ({ transform: [{ scale: scale.get() }] }));

  const to = (value: number) => {
    scale.set(reduce ? value : withSpring(value, { damping: 14, stiffness: 320, mass: 0.6 }));
  };

  return (
    <AnimatedPressable
      {...rest}
      onPressIn={(e) => {
        to(pressedScale);
        onPressIn?.(e);
      }}
      onPressOut={(e) => {
        to(1);
        onPressOut?.(e);
      }}
      style={[style, animated]}
    />
  );
}
