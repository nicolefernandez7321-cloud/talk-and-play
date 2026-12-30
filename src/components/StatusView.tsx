import { StyleSheet, Text } from 'react-native';
import Animated from 'react-native-reanimated';
import { enterFade, enterPop } from '@/motion';
import { colors, space, type } from '@/theme';
import { BigButton } from './BigButton';

type Props = {
  emoji: string;
  title: string;
  message?: string;
  /** Shown as a button under the message, e.g. "Try again". */
  actionLabel?: string;
  onAction?: () => void;
};

/** Friendly full-area message for an empty list or a failed load, with an optional way out. */
export function StatusView({ emoji, title, message, actionLabel, onAction }: Props) {
  return (
    <Animated.View style={styles.wrap} entering={enterFade} accessibilityRole="alert">
      <Animated.Text style={styles.emoji} entering={enterPop} allowFontScaling={false}>{emoji}</Animated.Text>
      <Text style={styles.title}>{title}</Text>
      {message ? <Text style={styles.message}>{message}</Text> : null}
      {actionLabel && onAction ? (
        <BigButton label={actionLabel} color={colors.action} onPress={onAction} style={styles.action} />
      ) : null}
    </Animated.View>
  );
}

/** The error shown wherever the word list cannot be read. */
export function LoadError({ onRetry }: { onRetry?: () => void }) {
  return (
    <StatusView
      emoji="😕"
      title="Could not load the words"
      message="Something went wrong. Please try again."
      actionLabel="Try again"
      onAction={onRetry}
    />
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: space.xl, gap: space.sm },
  emoji: { fontSize: 56, lineHeight: 70 },
  title: { ...type.heading, fontSize: 22, color: colors.ink, textAlign: 'center' },
  message: { ...type.body, color: colors.inkSoft, textAlign: 'center', maxWidth: 420 },
  action: { marginTop: space.md, minWidth: 160 },
});
