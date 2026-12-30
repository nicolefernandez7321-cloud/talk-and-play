import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Alert, StyleSheet, Text, TextInputInstance, View } from 'react-native';
import { BigButton } from '@/components/BigButton';
import { categoryChipStyles } from '@/components/CategoryPicker';
import { FormInput, FormLabel, FormScroll } from '@/components/FormField';
import { Screen } from '@/components/Screen';
import { ScreenHeader } from '@/components/ScreenHeader';
import { LoadingSkeleton, Skeleton } from '@/components/Skeleton';
import { StatusView } from '@/components/StatusView';
import { addCategory, getCategories, updateCategory } from '@/db/repository';
import { useAppStore } from '@/store/useAppStore';
import { categoryPalette, colors } from '@/theme';

const COLOR_NAMES = ['Yellow', 'Pink', 'Green', 'Blue', 'Orange', 'Purple', 'Teal', 'Brown'];

export default function CategoryEditor() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const [name, setName] = useState('');
  const [emoji, setEmoji] = useState('⭐');
  const [color, setColor] = useState(categoryPalette[0]);
  // When editing, the form stays hidden until the saved values are in, so a quick Save can't write blanks over them.
  const [status, setStatus] = useState<'loading' | 'ready' | 'missing'>(id ? 'loading' : 'ready');
  const [saving, setSaving] = useState(false);
  const emojiInput = useRef<TextInputInstance>(null);

  useEffect(() => {
    if (!id) return;
    getCategories(true)
      .then((all) => {
        const c = all.find((x) => x.id === id);
        if (!c) return setStatus('missing');
        setName(c.name);
        setEmoji(c.emoji);
        setColor(c.color);
        setStatus('ready');
      })
      .catch(() => setStatus('missing'));
  }, [id]);

  const save = async () => {
    if (!name.trim()) {
      Alert.alert('Please type a name for the group.');
      return;
    }
    setSaving(true);
    try {
      if (id) await updateCategory(id, { name, emoji: emoji || '⭐', color });
      else await addCategory(name, emoji, color);
      useAppStore.getState().bumpData();
      router.back();
    } catch {
      Alert.alert('Could not save', 'The group was not saved. Please try again.');
      setSaving(false);
    }
  };

  return (
    <Screen>
      <ScreenHeader align="start" title={id ? 'Edit group' : 'New group'} />
      {status === 'loading' ? (
        <LoadingSkeleton style={styles.loading}>
          <Skeleton style={{ height: 52 }} />
          <Skeleton style={{ height: 52, width: 120 }} />
          <Skeleton style={{ height: 64 }} />
        </LoadingSkeleton>
      ) : status === 'missing' ? (
        <StatusView
          emoji="🔎"
          title="That group could not be found"
          actionLabel="Go back"
          onAction={() => router.back()}
        />
      ) : (
        <FormScroll>
          <FormLabel>Name</FormLabel>
          <FormInput
            value={name}
            onChangeText={setName}
            placeholder="e.g. Toys"
            maxLength={20}
            accessibilityLabel="Group name"
            returnKeyType="next"
            onSubmitEditing={() => emojiInput.current?.focus()}
          />

          <FormLabel>Picture (one emoji)</FormLabel>
          <FormInput
            ref={emojiInput}
            style={styles.emoji}
            value={emoji}
            onChangeText={setEmoji}
            maxLength={8}
            accessibilityLabel="Group picture, one emoji"
            returnKeyType="done"
            onSubmitEditing={save}
          />

          <FormLabel>Color</FormLabel>
          <View style={styles.palette}>
            {categoryPalette.map((c, i) => (
              <BigButton
                key={c}
                color={c}
                onPress={() => setColor(c)}
                selected={c === color}
                style={[styles.swatch, c === color && categoryChipStyles.selected]}
                accessibilityLabel={COLOR_NAMES[i] ?? `Color ${i + 1}`}
              >
                <Text>{c === color ? '✓' : ''}</Text>
              </BigButton>
            ))}
          </View>

          <BigButton emoji="💾" label="Save" color={colors.action} style={styles.save} onPress={save} disabled={saving} />
        </FormScroll>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  loading: { gap: 12, paddingVertical: 16 },
  emoji: { fontSize: 36, width: 120, textAlign: 'center' },
  palette: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  swatch: { width: 64, height: 64, borderWidth: 3, borderColor: 'transparent' },
  save: { marginTop: 20, flexDirection: 'row', gap: 8, height: 72 },
});
