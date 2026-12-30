import {
  requestRecordingPermissionsAsync,
  RecordingPresets,
  setAudioModeAsync,
  useAudioRecorder,
  useAudioRecorderState,
} from 'expo-audio';
import * as ImagePicker from 'expo-image-picker';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Alert, StyleSheet, Text, TextInputInstance, View } from 'react-native';
import { BigButton } from '@/components/BigButton';
import { CategoryPicker } from '@/components/CategoryPicker';
import { FormInput, FormLabel, FormScroll } from '@/components/FormField';
import { Screen } from '@/components/Screen';
import { ScreenHeader } from '@/components/ScreenHeader';
import { LoadingSkeleton, Skeleton } from '@/components/Skeleton';
import { StatusView } from '@/components/StatusView';
import { TilePicture } from '@/components/TilePicture';
import { deleteMedia, saveRecording, savePhoto } from '@/db/media';
import { addTile, getCategories, getTiles, updateTile } from '@/db/repository';
import { Category } from '@/db/types';
import { playMedia, speakText, stopSpeaking } from '@/services/speech';
import { useAppStore } from '@/store/useAppStore';
import { colors, type } from '@/theme';

/** Add or edit one word: a label, a group, a picture (photo or emoji) and optionally the parent's own voice. */
export default function WordEditor() {
  const { id, categoryId } = useLocalSearchParams<{ id?: string; categoryId?: string }>();

  const [categories, setCategories] = useState<Category[]>([]);
  const [label, setLabel] = useState('');
  const [cat, setCat] = useState<string>(categoryId ?? '');
  const [emoji, setEmoji] = useState('');
  const [imageFile, setImageFile] = useState<string | null>(null);
  const [audioFile, setAudioFile] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  // When editing, the form stays hidden until the saved values are in, so a quick Save can't write blanks over them.
  const [status, setStatus] = useState<'loading' | 'ready' | 'missing'>(id ? 'loading' : 'ready');
  const emojiInput = useRef<TextInputInstance>(null);

  // Files made during this session. If the parent leaves without saving, they are deleted again.
  const created = useRef<string[]>([]);
  const saved = useRef(false);

  const recorder = useAudioRecorder({ ...RecordingPresets.HIGH_QUALITY, directory: 'document' });
  const recState = useAudioRecorderState(recorder);

  useEffect(() => {
    getCategories(true)
      .then((all) => {
        setCategories(all);
        setCat((cur) => cur || all[0]?.id || '');
      })
      .catch(() => setStatus('missing'));
    if (id) {
      getTiles({ includeHidden: true })
        .then((all) => {
          const t = all.find((x) => x.id === id);
          if (!t) return setStatus('missing');
          setLabel(t.label);
          setCat(t.categoryId);
          setEmoji(t.emoji ?? '');
          setImageFile(t.imageFile);
          setAudioFile(t.audioFile);
          setStatus('ready');
        })
        .catch(() => setStatus('missing'));
    }
    return () => {
      stopSpeaking();
      if (!saved.current) created.current.forEach(deleteMedia);
    };
  }, [id]);

  /** Drops a file the parent no longer wants. Files from before this session are cleaned up on save. */
  const discard = (file: string | null) => {
    if (file && created.current.includes(file)) {
      deleteMedia(file);
      created.current = created.current.filter((f) => f !== file);
    }
  };

  const takePhoto = async () => {
    try {
      const perm = await ImagePicker.requestCameraPermissionsAsync();
      if (!perm.granted) {
        Alert.alert('Camera needed', 'Allow camera access in your device settings to take a photo.');
        return;
      }
      const res = await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: 0.8 });
      await handlePicked(res);
    } catch {
      Alert.alert('Sorry', 'The camera could not be opened. Please try again.');
    }
  };

  const choosePhoto = async () => {
    try {
      const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: 0.8 });
      await handlePicked(res);
    } catch {
      Alert.alert('Sorry', 'Your photos could not be opened. Please try again.');
    }
  };

  const handlePicked = async (res: ImagePicker.ImagePickerResult) => {
    if (res.canceled || !res.assets[0]) return;
    setBusy(true);
    try {
      const name = await savePhoto(res.assets[0].uri);
      created.current.push(name);
      discard(imageFile);
      setImageFile(name);
    } catch {
      Alert.alert('Sorry', 'That photo could not be used. Please try another one.');
    } finally {
      setBusy(false);
    }
  };

  const startRecording = async () => {
    try {
      const perm = await requestRecordingPermissionsAsync();
      if (!perm.granted) {
        Alert.alert('Microphone needed', 'Allow microphone access in your device settings to record your voice.');
        return;
      }
      stopSpeaking();
      await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
      await recorder.prepareToRecordAsync();
      recorder.record();
    } catch {
      Alert.alert('Sorry', 'Recording could not start. Please try again.');
    }
  };

  const stopRecording = async () => {
    try {
      await recorder.stop();
      await setAudioModeAsync({ allowsRecording: false, playsInSilentMode: true });
      if (!recorder.uri) return;
      const name = saveRecording(recorder.uri);
      created.current.push(name);
      discard(audioFile);
      setAudioFile(name);
    } catch {
      Alert.alert('Sorry', 'That recording could not be saved. Please try again.');
    }
  };

  const save = async () => {
    if (!label.trim()) {
      Alert.alert('Please type the word first.');
      return;
    }
    if (!cat) {
      Alert.alert('Please choose a group.');
      return;
    }
    const input = {
      label,
      categoryId: cat,
      emoji: emoji.trim() || null,
      imageFile,
      audioFile,
    };
    setBusy(true);
    try {
      if (id) await updateTile(id, input);
      else await addTile(input);
      saved.current = true;
      useAppStore.getState().bumpData();
      router.back();
    } catch {
      Alert.alert('Could not save', 'The word was not saved. Please try again.');
      setBusy(false);
    }
  };

  const preview = { label: label || 'Preview', emoji: emoji.trim() || (imageFile ? null : '🔤'), imageFile };
  const recording = recState.isRecording;

  return (
    <Screen>
      <ScreenHeader align="start" title={id ? 'Edit word' : 'Add a word'} />
      {status === 'loading' ? (
        <LoadingSkeleton style={styles.loading}>
          <Skeleton style={{ height: 52 }} />
          <Skeleton style={{ height: 64 }} />
          <Skeleton style={{ height: 130 }} />
        </LoadingSkeleton>
      ) : status === 'missing' ? (
        <StatusView
          emoji="🔎"
          title="That word could not be found"
          actionLabel="Go back"
          onAction={() => router.back()}
        />
      ) : (
        <FormScroll contentStyle={styles.form}>
          <FormLabel>The word</FormLabel>
          <FormInput
            value={label}
            onChangeText={setLabel}
            placeholder="e.g. Grandma, trampoline, Buddy"
            maxLength={30}
            accessibilityLabel="The word"
            returnKeyType="next"
            onSubmitEditing={() => emojiInput.current?.focus()}
          />

          <FormLabel>Group</FormLabel>
          <CategoryPicker categories={categories} selectedId={cat} onSelect={setCat} />

          <FormLabel>Picture</FormLabel>
          <View style={styles.pictureRow}>
            <View style={styles.preview}>
              <TilePicture tile={preview} size={110} />
            </View>
            <View style={styles.pictureButtons}>
              <BigButton emoji="📷" label="Take a photo" onPress={takePhoto} disabled={busy} style={styles.wide} />
              <BigButton emoji="🖼️" label="Choose a photo" onPress={choosePhoto} disabled={busy} style={styles.wide} />
              {imageFile ? (
                <BigButton
                  emoji="🗑️"
                  label="Remove photo"
                  color={colors.danger}
                  style={styles.wide}
                  onPress={() => {
                    discard(imageFile);
                    setImageFile(null);
                  }}
                />
              ) : null}
            </View>
          </View>
          <Text style={styles.hint}>
            No photo? Use an emoji instead (tap here and use the emoji key on your keyboard). A photo is shown instead of the emoji.
          </Text>
          <FormInput
            ref={emojiInput}
            style={styles.emoji}
            value={emoji}
            onChangeText={setEmoji}
            placeholder="🙂"
            maxLength={8}
            accessibilityLabel="Emoji picture"
            returnKeyType="done"
          />

          <FormLabel>Voice (optional)</FormLabel>
          <Text style={styles.hint}>
            Record yourself saying the word and the app will play your voice instead of the computer voice.
          </Text>
          <View style={styles.voiceRow}>
            {recording ? (
              <BigButton emoji="⏹️" label="Stop recording" color={colors.danger} onPress={stopRecording} style={styles.voiceBtn} />
            ) : (
              <BigButton emoji="🎙️" label={audioFile ? 'Record again' : 'Record my voice'} onPress={startRecording} style={styles.voiceBtn} />
            )}
            {audioFile && !recording ? (
              <>
                <BigButton emoji="▶️" label="Play" color="#C8E6C9" onPress={() => playMedia(audioFile)} style={styles.voiceBtn} />
                <BigButton
                  emoji="🗑️"
                  color={colors.danger}
                  onPress={() => {
                    discard(audioFile);
                    setAudioFile(null);
                  }}
                  accessibilityLabel="Remove recording"
                  style={styles.voiceBtn}
                />
              </>
            ) : null}
          </View>
          {recording ? <Text style={styles.recording} accessibilityLiveRegion="polite">● Recording… say the word, then tap Stop</Text> : null}
          <BigButton
            emoji="🔊"
            label="Hear the computer voice"
            onPress={() => label.trim() && speakText(label)}
            disabled={!label.trim()}
            style={[styles.wide, { alignSelf: 'flex-start' }]}
          />

          <BigButton emoji="💾" label="Save word" color={colors.action} style={styles.save} onPress={save} disabled={busy || recording} />
        </FormScroll>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  loading: { gap: 12, paddingVertical: 16 },
  form: { paddingBottom: 40 },
  hint: { ...type.caption, color: colors.inkSoft },
  emoji: { fontSize: 34, width: 140, textAlign: 'center' },
  pictureRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, alignItems: 'center' },
  preview: { width: 130, height: 130, borderRadius: 20, backgroundColor: colors.card, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: colors.line },
  pictureButtons: { flex: 1, gap: 8, minWidth: 0 },
  wide: { flexDirection: 'row', gap: 8, minHeight: 56 },
  voiceRow: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  voiceBtn: { flexDirection: 'row', gap: 8, minHeight: 56 },
  recording: { color: colors.bad, fontWeight: '800', fontSize: 16 },
  save: { marginTop: 24, flexDirection: 'row', gap: 8, height: 76 },
});
