import { ReactNode, useEffect, useState } from 'react';
import { AccessibilityInfo, Animated, StyleProp, View, ViewStyle } from 'react-native';
import { colors } from '@/theme';

/** Groups placeholder blocks so screen readers hear one "loading" instead of nothing. */
export function LoadingSkeleton({ label = 'Loading', style, children }: { label?: string; style?: StyleProp<ViewStyle>; children: ReactNode }) {
  return (
    <View style={style} accessibilityLabel={label} accessibilityRole="progressbar">
      {children}
    </View>
  );
}

/** A softly pulsing placeholder block shown while real content loads. Holds still if the user prefers reduced motion. */
export function Skeleton({ style }: { style?: StyleProp<ViewStyle> }) {
  const [pulse] = useState(() => new Animated.Value(0.45));

  useEffect(() => {
    let loop: Animated.CompositeAnimation | undefined;
    let cancelled = false;
    AccessibilityInfo.isReduceMotionEnabled().then((reduce) => {
      if (cancelled || reduce) return;
      loop = Animated.loop(
        Animated.sequence([
          Animated.timing(pulse, { toValue: 1, duration: 700, useNativeDriver: true }),
          Animated.timing(pulse, { toValue: 0.45, duration: 700, useNativeDriver: true }),
        ]),
      );
      loop.start();
    });
    return () => {
      cancelled = true;
      loop?.stop();
    };
  }, [pulse]);

  return (
    <Animated.View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[{ backgroundColor: colors.skeleton, borderRadius: 18, opacity: pulse }, style]}
    />
  );
}
