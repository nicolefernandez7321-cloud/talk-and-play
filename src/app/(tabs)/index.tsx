import { useCallback, useEffect, useMemo, useState } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { ParentLock } from '@/components/ParentLock';
import { Screen } from '@/components/Screen';
import { SentenceStrip } from '@/components/SentenceStrip';
import { LoadingSkeleton, Skeleton } from '@/components/Skeleton';
import { LoadError, StatusView } from '@/components/StatusView';
import { TileButton } from '@/components/TileButton';
import { getCategories, getTiles } from '@/db/repository';
import { Category, Tile } from '@/db/types';
import { speakTile, speakTiles } from '@/services/speech';
import { useAppStore } from '@/store/useAppStore';
import { colors } from '@/theme';

export default function TalkScreen() {
  const { width } = useWindowDimensions();
  const dataVersion = useAppStore((s) => s.dataVersion);
  const columns = useAppStore((s) => s.settings.columns);
  const sentence = useAppStore((s) => s.sentence);
  const { removeLastFromSentence, clearSentence } = useAppStore.getState();

  const [categories, setCategories] = useState<Category[]>([]);
  const [tiles, setTiles] = useState<Tile[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  // Only the very first read shows placeholders; later refreshes keep the board on screen.
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let current = true;
    (async () => {
      try {
        const [cats, all] = await Promise.all([getCategories(), getTiles()]);
        if (!current) return;
        setCategories(cats);
        setTiles(all);
        setSelected((cur) => (cur && cats.some((c) => c.id === cur) ? cur : (cats[0]?.id ?? null)));
        setStatus('ready');
      } catch {
        if (current) setStatus((s) => (s === 'ready' ? s : 'error'));
      }
    })();
    return () => {
      current = false;
    };
  }, [dataVersion, attempt]);

  const current = categories.find((c) => c.id === selected);
  const visible = useMemo(() => tiles.filter((t) => t.categoryId === selected), [tiles, selected]);
  const tileWidth = Math.floor((width - 16) / columns) - 10;

  // Stable, so the memoized tiles do not all re-render on every tap.
  const onTile = useCallback((tile: Tile) => {
    speakTile(tile);
    useAppStore.getState().addToSentence(tile);
  }, []);

  return (
    <Screen edges={['top']} padded={false}>
      <View style={styles.top}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.cats}>
          {status === 'loading'
            ? Array.from({ length: 4 }, (_, i) => <Skeleton key={i} style={styles.catSkeleton} />)
            : null}
          {categories.map((c) => {
            const active = c.id === selected;
            return (
              <Pressable
                key={c.id}
                onPress={() => setSelected(c.id)}
                accessibilityRole="button"
                accessibilityLabel={c.name}
                accessibilityState={{ selected: active }}
                style={[styles.cat, { backgroundColor: c.color }, active && styles.catActive]}
              >
                <Text style={styles.catEmoji}>{c.emoji}</Text>
                <Text style={styles.catName}>{c.name}</Text>
              </Pressable>
            );
          })}
        </ScrollView>
        <ParentLock />
      </View>

      {status === 'loading' ? (
        <LoadingSkeleton label="Loading words" style={styles.grid}>
          <View style={styles.skeletonGrid}>
            {Array.from({ length: columns * 3 }, (_, i) => (
              <Skeleton key={i} style={{ width: tileWidth, height: 130, margin: 5 }} />
            ))}
          </View>
        </LoadingSkeleton>
      ) : status === 'error' ? (
        <LoadError
          onRetry={() => {
            setStatus('loading');
            setAttempt((n) => n + 1);
          }}
        />
      ) : (
        <FlatList
          key={columns}
          data={visible}
          numColumns={columns}
          keyExtractor={(t) => t.id}
          contentContainerStyle={visible.length === 0 ? styles.gridEmpty : styles.grid}
          renderItem={({ item }) => (
            <TileButton tile={item} color={current?.color ?? colors.card} width={tileWidth} onPress={onTile} />
          )}
          ListEmptyComponent={
            categories.length === 0 ? (
              <StatusView
                emoji="🗂️"
                title="Nothing to talk with yet"
                message="Every group is hidden or removed. A parent can add or show groups: hold the lock for a moment."
              />
            ) : (
              <StatusView emoji="🫙" title="No words here yet" message="A parent can add some: hold the lock for a moment." />
            )
          }
        />
      )}

      <SentenceStrip
        tiles={sentence}
        onPlay={() => speakTiles(sentence)}
        onDeleteLast={removeLastFromSentence}
        onClear={clearSentence}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', paddingLeft: 6 },
  cats: { gap: 8, paddingVertical: 8, paddingRight: 8 },
  cat: {
    minHeight: 64,
    minWidth: 84,
    paddingHorizontal: 12,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: 'transparent',
  },
  catSkeleton: { width: 84, height: 64, borderRadius: 16 },
  catActive: { borderColor: colors.ink },
  catEmoji: { fontSize: 24 },
  catName: { fontSize: 14, fontWeight: '800', color: colors.ink },
  grid: { padding: 3, paddingBottom: 12 },
  gridEmpty: { flexGrow: 1 },
  skeletonGrid: { flexDirection: 'row', flexWrap: 'wrap' },
});
