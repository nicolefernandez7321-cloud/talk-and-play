import { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useGridColumns } from '@/hooks/useGridColumns';
import { space } from '@/theme';

type Props<T> = {
  data: readonly T[];
  keyExtractor: (item: T) => string;
  renderItem: (item: T, index: number) => ReactNode;
};

/** A scrolling grid of big cards, with more columns on wider windows. Place inside a padded `Screen`. */
export function CardGrid<T>({ data, keyExtractor, renderItem }: Props<T>) {
  const columns = useGridColumns();
  return (
    <ScrollView contentContainerStyle={styles.grid}>
      {data.map((item, i) => (
        <View key={keyExtractor(item)} style={[styles.cell, { width: `${100 / columns}%` }]}>
          {renderItem(item, i)}
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', paddingBottom: space.xl, marginHorizontal: -space.xs },
  cell: { padding: space.xs },
});
