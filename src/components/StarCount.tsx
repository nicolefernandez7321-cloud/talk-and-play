import { StyleProp, StyleSheet, Text, TextStyle } from 'react-native';
import { colors, type } from '@/theme';

export function StarCount({ stars, style }: { stars: number; style?: StyleProp<TextStyle> }) {
  return (
    <Text style={[styles.stars, style]} accessibilityLabel={`${stars} stars`}>
      ⭐ {stars}
    </Text>
  );
}

const styles = StyleSheet.create({ stars: { ...type.header, color: colors.primary } });
