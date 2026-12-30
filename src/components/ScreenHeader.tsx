import { router } from 'expo-router';
import { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, MIN_TARGET, space, type } from '@/theme';
import { BigButton } from './BigButton';

type Props = {
  title?: string;
  /** Spoken by screen readers instead of `title`, e.g. "Page 1 of 6" for "1 / 6". */
  titleAccessibilityLabel?: string;
  /** `start` puts the title beside the back button (parent screens); `center` balances it between two slots. */
  align?: 'center' | 'start';
  /** Anything shown at the right edge: a star count, a "read again" button. Only used when centered. */
  right?: ReactNode;
  backEmoji?: string;
  backLabel?: string;
  onBack?: () => void;
};

/** Back button, title and an optional right slot: the same header on every screen that can go back. */
export function ScreenHeader({
  title,
  titleAccessibilityLabel,
  align = 'center',
  right,
  backEmoji = '⬅️',
  backLabel = 'Back',
  onBack,
}: Props) {
  const centered = align === 'center';
  const back = <BigButton emoji={backEmoji} onPress={onBack ?? (() => router.back())} accessibilityLabel={backLabel} />;
  return (
    <View style={[styles.row, !centered && styles.rowStart]}>
      {centered ? <View style={styles.side}>{back}</View> : back}
      {title ? (
        <Text
          style={[styles.title, centered && styles.titleCentered]}
          numberOfLines={centered ? 2 : 1}
          accessibilityRole="header"
          accessibilityLabel={titleAccessibilityLabel}
        >
          {title}
        </Text>
      ) : (
        <View style={styles.spacer} />
      )}
      {centered ? <View style={[styles.side, styles.right]}>{right}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: space.sm, paddingVertical: space.sm },
  rowStart: { gap: space.md },
  side: { minWidth: MIN_TARGET },
  right: { alignItems: 'flex-end' },
  spacer: { flex: 1 },
  title: { flex: 1, ...type.header, color: colors.ink },
  titleCentered: { textAlign: 'center' },
});
