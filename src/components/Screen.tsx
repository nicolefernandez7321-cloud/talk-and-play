import { ReactNode } from 'react';
import { StyleProp, StyleSheet, ViewStyle } from 'react-native';
import { Edge, SafeAreaView } from 'react-native-safe-area-context';
import { colors, space } from '@/theme';

type Props = {
  children: ReactNode;
  /** Which safe-area edges to inset. Tab screens pass `['top']` because the tab bar covers the bottom. */
  edges?: Edge[];
  /** Set false for screens whose content manages its own side spacing. */
  padded?: boolean;
  style?: StyleProp<ViewStyle>;
};

/** The full-screen, safe-area container every screen starts with. */
export function Screen({ children, edges, padded = true, style }: Props) {
  return (
    <SafeAreaView style={[styles.screen, padded && styles.padded, style]} edges={edges}>
      {children}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  padded: { paddingHorizontal: space.lg },
});
