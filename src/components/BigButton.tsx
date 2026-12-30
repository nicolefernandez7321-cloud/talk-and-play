import { ReactNode } from 'react';
import { StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { colors, MIN_TARGET, radius, space, type } from '@/theme';
import { PressableScale } from './PressableScale';

type Props = {
  label?: string;
  emoji?: string;
  onPress?: () => void;
  onLongPress?: () => void;
  delayLongPress?: number;
  color?: string;
  textColor?: string;
  style?: StyleProp<ViewStyle>;
  disabled?: boolean;
  /** Marks the button as the current choice for screen readers (the caller still styles it). */
  selected?: boolean;
  accessibilityLabel?: string;
  accessibilityHint?: string;
  children?: ReactNode;
};

/** A large, forgiving touch target: always at least 64dp tall and wide. */
export function BigButton({
  label,
  emoji,
  onPress,
  onLongPress,
  delayLongPress,
  color = colors.card,
  textColor = colors.ink,
  style,
  disabled,
  selected,
  accessibilityLabel,
  accessibilityHint,
  children,
}: Props) {
  return (
    <PressableScale
      onPress={onPress}
      onLongPress={onLongPress}
      delayLongPress={delayLongPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: !!disabled, selected }}
      style={[styles.base, { backgroundColor: color, opacity: disabled ? 0.4 : 1 }, style]}
    >
      {children ?? (
        <View style={styles.inner}>
          {emoji ? <Text style={styles.emoji} accessible={false}>{emoji}</Text> : null}
          {label ? <Text style={[styles.label, { color: textColor }]}>{label}</Text> : null}
        </View>
      )}
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  base: {
    minWidth: MIN_TARGET,
    minHeight: MIN_TARGET,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: space.lg,
    paddingVertical: space.sm,
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 3,
    shadowOffset: { width: 0, height: 2 },
  },
  inner: { alignItems: 'center', justifyContent: 'center' },
  emoji: { fontSize: 30 },
  label: { ...type.label, textAlign: 'center' },
});
