import { ReactNode } from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { Category } from '@/db/types';
import { colors } from '@/theme';
import { BigButton } from './BigButton';

type Props = {
  categories: Category[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  /** Extra buttons at the end of the row. */
  children?: ReactNode;
};

/** A horizontal row of word groups with one selected (parent screens). */
export function CategoryPicker({ categories, selectedId, onSelect, children }: Props) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
      {categories.map((c) => (
        <BigButton
          key={c.id}
          emoji={c.emoji}
          label={c.name + (c.hidden ? ' (hidden)' : '')}
          color={c.color}
          onPress={() => onSelect(c.id)}
          selected={c.id === selectedId}
          style={[categoryChipStyles.chip, c.id === selectedId && categoryChipStyles.selected]}
        />
      ))}
      {children}
    </ScrollView>
  );
}

export const categoryChipStyles = StyleSheet.create({
  chip: { minHeight: 64, borderWidth: 3, borderColor: 'transparent' },
  selected: { borderColor: colors.ink },
});

const styles = StyleSheet.create({ row: { gap: 8, paddingVertical: 6 } });
