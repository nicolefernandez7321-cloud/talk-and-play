import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors } from '@/theme';
import { BigButton } from './BigButton';

const PIN_LENGTH = 4;

type Props = { title: string; message?: string; onComplete: (pin: string) => void };

/** Number pad that collects a 4-digit PIN. Clears itself after calling onComplete. */
export function PinPad({ title, message, onComplete }: Props) {
  const [digits, setDigits] = useState('');

  const press = (d: string) => {
    const next = digits + d;
    if (next.length < PIN_LENGTH) {
      setDigits(next);
    } else {
      setDigits('');
      onComplete(next);
    }
  };

  return (
    <View style={styles.wrap}>
      <Text style={styles.title} accessibilityRole="header">{title}</Text>
      <View
        style={styles.dots}
        accessible
        accessibilityLabel={`${digits.length} of ${PIN_LENGTH} digits entered`}
      >
        {Array.from({ length: PIN_LENGTH }, (_, i) => (
          <View key={i} style={[styles.dot, i < digits.length && styles.dotOn]} />
        ))}
      </View>
      <Text style={styles.message} accessibilityLiveRegion="polite">{message ?? ' '}</Text>
      <View style={styles.pad}>
        {['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '⌫'].map((k, i) =>
          k === '' ? (
            <View key={i} style={styles.key} />
          ) : (
            <BigButton
              key={i}
              label={k}
              accessibilityLabel={k === '⌫' ? 'Delete last digit' : k}
              onPress={() => (k === '⌫' ? setDigits((d) => d.slice(0, -1)) : press(k))}
              style={styles.key}
            />
          ),
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', paddingTop: 20 },
  title: { fontSize: 24, fontWeight: '800', color: colors.ink, textAlign: 'center', paddingHorizontal: 20 },
  dots: { flexDirection: 'row', gap: 16, marginTop: 20 },
  dot: { width: 22, height: 22, borderRadius: 11, borderWidth: 3, borderColor: colors.ink },
  dotOn: { backgroundColor: colors.ink },
  message: { minHeight: 28, marginTop: 10, fontSize: 18, color: colors.bad, fontWeight: '700' },
  pad: { flexDirection: 'row', flexWrap: 'wrap', width: 300, maxWidth: '100%', marginTop: 10, gap: 10, justifyContent: 'center' },
  key: { width: 88, height: 76 },
});
