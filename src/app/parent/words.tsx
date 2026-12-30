import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { BigButton } from '@/components/BigButton';
import { CategoryPicker, categoryChipStyles } from '@/components/CategoryPicker';
import { Screen } from '@/components/Screen';
import { ScreenHeader } from '@/components/ScreenHeader';
import { LoadingSkeleton, Skeleton } from '@/components/Skeleton';
import { LoadError, StatusView } from '@/components/StatusView';
import { TilePicture } from '@/components/TilePicture';
import {
  deleteCategory,
  deleteTile,
  getCategories,
  getTiles,
  moveCategory,
  moveTile,
  setTileHidden,
  updateCategory,
} from '@/db/repository';
import { Category, Tile } from '@/db/types';
import { useAppStore } from '@/store/useAppStore';
import { colors, radius, space, type } from '@/theme';

export default function ManageWords() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [tiles, setTiles] = useState<Tile[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');

  const load = useCallback(async () => {
    try {
      const [cats, all] = await Promise.all([getCategories(true), getTiles({ includeHidden: true })]);
      setCategories(cats);
      setTiles(all);
      setSelected((cur) => (cur && cats.some((c) => c.id === cur) ? cur : (cats[0]?.id ?? null)));
      setStatus('ready');
    } catch {
      // Keep showing what we already have if a refresh fails; only the first read becomes an error screen.
      setStatus((s) => (s === 'ready' ? s : 'error'));
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  // Run a change, then refresh this list and tell the Talk board to reload.
  const change = async (fn: () => Promise<void>) => {
    try {
      await fn();
      useAppStore.getState().bumpData();
    } catch {
      Alert.alert('That did not work', 'Your change could not be saved. Please try again.');
    }
    await load();
  };

  const cat = categories.find((c) => c.id === selected);
  const inCat = tiles.filter((t) => t.categoryId === selected);

  const confirmDeleteTile = (t: Tile) =>
    Alert.alert('Delete this word?', `"${t.label}" and its photo and recording will be removed.`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => change(() => deleteTile(t.id)) },
    ]);

  const confirmDeleteCategory = (c: Category) =>
    Alert.alert('Delete this group?', `"${c.name}" and every word in it will be removed.`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => change(() => deleteCategory(c.id)) },
    ]);

  return (
    <Screen>
      <ScreenHeader align="start" title="Words and pictures" />
      {status === 'error' ? (
        <LoadError
          onRetry={() => {
            setStatus('loading');
            load();
          }}
        />
      ) : null}
      {status === 'loading' ? (
        <LoadingSkeleton style={styles.skeletons}>
          <Skeleton style={{ height: 64 }} />
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} style={{ height: 80, borderRadius: 16 }} />
          ))}
        </LoadingSkeleton>
      ) : null}
      {status === 'ready' ? (
        <>
          <View>
            <CategoryPicker categories={categories} selectedId={selected} onSelect={setSelected}>
              <BigButton
                emoji="➕"
                label="New group"
                color={colors.card}
                style={categoryChipStyles.chip}
                onPress={() => router.push('/parent/category-editor')}
              />
            </CategoryPicker>
          </View>

          {cat ? (
            <View style={styles.catBar}>
              <BigButton emoji="✏️" label="Edit" style={styles.small} onPress={() => router.push({ pathname: '/parent/category-editor', params: { id: cat.id } })} />
              <BigButton emoji="⬅️" style={styles.small} onPress={() => change(() => moveCategory(cat.id, -1))} accessibilityLabel="Move group left" />
              <BigButton emoji="➡️" style={styles.small} onPress={() => change(() => moveCategory(cat.id, 1))} accessibilityLabel="Move group right" />
              <BigButton
                emoji={cat.hidden ? '👁️' : '🙈'}
                label={cat.hidden ? 'Show' : 'Hide'}
                style={styles.small}
                onPress={() => change(() => updateCategory(cat.id, { hidden: !cat.hidden }))}
              />
              {!cat.builtIn ? (
                <BigButton emoji="🗑️" style={styles.small} color={colors.danger} onPress={() => confirmDeleteCategory(cat)} accessibilityLabel="Delete group" />
              ) : null}
            </View>
          ) : null}

          <ScrollView contentContainerStyle={styles.list}>
            {inCat.map((t) => (
              <View key={t.id} style={[styles.row, t.hidden && styles.rowHidden]}>
                <View style={styles.rowHead}>
                  <TilePicture tile={t} size={52} />
                  <View style={styles.rowText}>
                    <Text style={styles.label} numberOfLines={1}>{t.label}</Text>
                    <Text style={styles.sub}>
                      {[t.imageFile ? 'photo' : null, t.audioFile ? 'your voice' : null, t.hidden ? 'hidden' : null]
                        .filter(Boolean)
                        .join(' · ') || ' '}
                    </Text>
                  </View>
                </View>
                <View style={styles.rowActions}>
                <BigButton emoji="⬆️" style={styles.icon} onPress={() => change(() => moveTile(t.id, -1))} accessibilityLabel={`Move ${t.label} up`} />
                <BigButton emoji="⬇️" style={styles.icon} onPress={() => change(() => moveTile(t.id, 1))} accessibilityLabel={`Move ${t.label} down`} />
                <BigButton emoji="✏️" style={styles.icon} onPress={() => router.push({ pathname: '/parent/word-editor', params: { id: t.id } })} accessibilityLabel={`Edit ${t.label}`} />
                {t.builtIn ? (
                  <BigButton
                    emoji={t.hidden ? '👁️' : '🙈'}
                    style={styles.icon}
                    onPress={() => change(() => setTileHidden(t.id, !t.hidden))}
                    accessibilityLabel={`${t.hidden ? 'Show' : 'Hide'} ${t.label}`}
                  />
                ) : (
                  <BigButton emoji="🗑️" style={styles.icon} color={colors.danger} onPress={() => confirmDeleteTile(t)} accessibilityLabel={`Delete ${t.label}`} />
                )}
                </View>
              </View>
            ))}
            {categories.length === 0 ? (
              <StatusView
                emoji="🗂️"
                title="No groups yet"
                message="Make a group first, then add words to it."
                actionLabel="New group"
                onAction={() => router.push('/parent/category-editor')}
              />
            ) : inCat.length === 0 ? (
              <Text style={styles.empty}>No words in this group yet. Use the green button below to add one.</Text>
            ) : null}
          </ScrollView>

          {cat ? (
            <BigButton
              emoji="➕"
              label={`Add a word to ${cat.name}`}
              color={colors.action}
              style={styles.add}
              onPress={() => router.push({ pathname: '/parent/word-editor', params: { categoryId: cat.id } })}
            />
          ) : null}
        </>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  catBar: { flexDirection: 'row', gap: 8, paddingVertical: 6, flexWrap: 'wrap' },
  small: { minHeight: 56, minWidth: 56, paddingHorizontal: 10 },
  list: { gap: 8, paddingVertical: 6, paddingBottom: 12 },
  skeletons: { gap: 8, paddingVertical: 6 },
  row: { gap: 6, backgroundColor: colors.card, borderRadius: radius.md, padding: space.sm },
  rowHead: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  rowActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 6 },
  rowHidden: { opacity: 0.5 },
  rowText: { flex: 1 },
  label: { ...type.label, color: colors.ink },
  sub: { ...type.caption, color: colors.inkSoft },
  icon: { minWidth: 56, minHeight: 56, paddingHorizontal: 6, elevation: 0, shadowOpacity: 0 },
  empty: { ...type.body, textAlign: 'center', color: colors.inkSoft, padding: space.xl },
  add: { marginVertical: 8, flexDirection: 'row', gap: 8, height: 68 },
});
