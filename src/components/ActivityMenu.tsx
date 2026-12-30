import { Href, router } from 'expo-router';
import { StyleSheet, Text } from 'react-native';
import Animated from 'react-native-reanimated';
import { enterUp } from '@/motion';
import { colors, radius, space, type } from '@/theme';
import { BigButton } from './BigButton';
import { CardGrid } from './CardGrid';
import { Screen } from './Screen';

export type MenuItem = { emoji: string; label: string; href: Href; color: string };

/** Big picture buttons that lead to the activities in a tab. */
export function ActivityMenu({ title, items }: { title: string; items: MenuItem[] }) {
  return (
    <Screen edges={['top']}>
      <Text style={styles.title} accessibilityRole="header">{title}</Text>
      <CardGrid
        data={items}
        keyExtractor={(it) => it.label}
        renderItem={(it, i) => (
          <Animated.View entering={enterUp(i)}>
            <BigButton onPress={() => router.push(it.href)} color={it.color} style={styles.btn} accessibilityLabel={it.label}>
              <Text style={styles.emoji} allowFontScaling={false}>{it.emoji}</Text>
              <Text style={styles.label} numberOfLines={2} maxFontSizeMultiplier={1.3}>{it.label}</Text>
            </BigButton>
          </Animated.View>
        )}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { ...type.display, color: colors.ink, textAlign: 'center', marginTop: space.md, marginBottom: space.lg },
  btn: { minHeight: 190, borderRadius: radius.xl, width: '100%' },
  emoji: { fontSize: 72, lineHeight: 90 },
  label: { ...type.heading, color: colors.ink, textAlign: 'center', marginTop: space.xs },
});
