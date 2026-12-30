import { useEffect, useState } from 'react';
import { Animated, Easing, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';

const PIECES = ['⭐', '🎉', '✨', '🌟', '🎈', '💛'];
const COUNT = 22;

const makePieces = () =>
  Array.from({ length: COUNT }, (_, i) => ({
    emoji: PIECES[i % PIECES.length],
    x: Math.random(),
    drift: (Math.random() - 0.5) * 120,
    delay: Math.random() * 0.25,
    size: 24 + Math.random() * 20,
  }));

/**
 * Confetti burst. Re-fires every time `trigger` changes to a new non-zero number. Never blocks touches.
 * Skipped when the system "remove animations" setting is on.
 */
export function Celebration({ trigger }: { trigger: number }) {
  const reduce = useReducedMotion();
  if (!trigger || reduce) return null;
  // Keyed so that each burst gets a fresh layout and animation.
  return <Confetti key={trigger} />;
}

function Confetti() {
  const { width, height } = useWindowDimensions();
  const [progress] = useState(() => new Animated.Value(0));
  const [pieces] = useState(makePieces);

  useEffect(() => {
    const fall = Animated.timing(progress, {
      toValue: 1,
      duration: 1500,
      easing: Easing.out(Easing.quad),
      useNativeDriver: true,
    });
    fall.start();
    return () => fall.stop();
  }, [progress]);

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {pieces.map((p, i) => (
        <Animated.Text
          key={i}
          style={{
            position: 'absolute',
            left: p.x * (width - 40),
            top: -40,
            fontSize: p.size,
            opacity: progress.interpolate({ inputRange: [0, 0.1, 0.85, 1], outputRange: [0, 1, 1, 0] }),
            transform: [
              {
                translateY: progress.interpolate({
                  inputRange: [p.delay, 1],
                  outputRange: [0, height * 0.9],
                  extrapolate: 'clamp',
                }),
              },
              { translateX: progress.interpolate({ inputRange: [0, 1], outputRange: [0, p.drift] }) },
              { rotate: progress.interpolate({ inputRange: [0, 1], outputRange: ['0deg', `${p.drift * 2}deg`] }) },
            ],
          }}
        >
          {p.emoji}
        </Animated.Text>
      ))}
    </View>
  );
}
