import { Voice, VoiceQuality } from 'expo-speech';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { BigButton } from '@/components/BigButton';
import { OptionButton } from '@/components/OptionButton';
import { PinPad } from '@/components/PinPad';
import { Screen } from '@/components/Screen';
import { ScreenHeader } from '@/components/ScreenHeader';
import { LoadingSkeleton, Skeleton } from '@/components/Skeleton';
import { exportBackup, importBackup } from '@/db/backup';
import { setPin } from '@/db/repository';
import { getEnglishVoices, speakText } from '@/services/speech';
import { useAppStore } from '@/store/useAppStore';
import { colors, space, type } from '@/theme';

const SPEEDS: { label: string; rate: number }[] = [
  { label: '🐢 Slow', rate: 0.65 },
  { label: '🙂 Normal', rate: 0.85 },
  { label: '🐇 Fast', rate: 1.05 },
];

export default function Settings() {
  const settings = useAppStore((s) => s.settings);
  const [voices, setVoices] = useState<Voice[] | null>(null);
  const [pinStep, setPinStep] = useState<null | 'new' | 'confirm'>(null);
  const [newPin, setNewPin] = useState('');
  const [pinMessage, setPinMessage] = useState<string | undefined>();
  const [working, setWorking] = useState(false);

  useEffect(() => {
    getEnglishVoices().then(setVoices).catch(() => setVoices([]));
  }, []);

  const update = useAppStore.getState().updateSettings;

  const saveFailed = () => Alert.alert('Could not save that', 'Please try again.');

  const pickVoice = (voice: string | null) => {
    update({ voice })
      .then(() => speakText('Hello! I want juice please.'))
      .catch(saveFailed);
  };

  const doExport = async () => {
    setWorking(true);
    try {
      await exportBackup();
    } catch (e) {
      Alert.alert('Could not save the backup', e instanceof Error ? e.message : String(e));
    } finally {
      setWorking(false);
    }
  };

  const doImport = () =>
    Alert.alert(
      'Restore from a backup?',
      'This replaces all of the current words, pictures and recordings with the ones in the backup file.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Choose file',
          style: 'destructive',
          onPress: async () => {
            setWorking(true);
            try {
              if (await importBackup()) {
                useAppStore.getState().bumpData();
                Alert.alert('Done', 'Your words and pictures were restored.');
              }
            } catch (e) {
              Alert.alert('Could not restore', e instanceof Error ? e.message : String(e));
            } finally {
              setWorking(false);
            }
          },
        },
      ],
    );

  const onNewPin = useCallback(
    async (pin: string) => {
      if (pinStep === 'new') {
        setNewPin(pin);
        setPinMessage(undefined);
        setPinStep('confirm');
      } else if (pin === newPin) {
        try {
          await setPin(pin);
          setPinStep(null);
          Alert.alert('PIN changed');
        } catch {
          setPinMessage('The PIN could not be saved. Try again.');
          setPinStep('new');
        }
      } else {
        setPinMessage('Those did not match. Start again.');
        setPinStep('new');
      }
    },
    [pinStep, newPin],
  );

  if (pinStep) {
    return (
      <Screen>
        <ScreenHeader align="start" title="Change PIN" onBack={() => setPinStep(null)} />
        <ScrollView contentContainerStyle={{ paddingBottom: 24 }}>
          <PinPad
            title={pinStep === 'new' ? 'Choose a new 4-digit PIN' : 'Enter it again to confirm'}
            message={pinMessage}
            onComplete={onNewPin}
          />
        </ScrollView>
      </Screen>
    );
  }

  return (
    <Screen>
      <ScreenHeader align="start" title="Voice, layout and backup" />
      <ScrollView contentContainerStyle={styles.body}>
        <Text style={styles.section} accessibilityRole="header">Voice speed</Text>
        <View style={styles.row}>
          {SPEEDS.map((s) => (
            <OptionButton
              key={s.rate}
              label={s.label}
              selected={settings.rate === s.rate}
              onPress={() => update({ rate: s.rate }).then(() => speakText('I want more please.')).catch(saveFailed)}
              style={styles.flex}
            />
          ))}
        </View>

        <Text style={styles.section} accessibilityRole="header">Voice</Text>
        <OptionButton
          label="Automatic (most natural voice)"
          selected={settings.voice === null}
          onPress={() => pickVoice(null)}
          style={styles.left}
        />
        {voices === null ? (
          <LoadingSkeleton label="Loading voices" style={{ gap: 8 }}>
            {[0, 1, 2].map((i) => (
              <Skeleton key={i} style={{ height: 60 }} />
            ))}
          </LoadingSkeleton>
        ) : null}
        {(voices ?? []).slice(0, 40).map((v) => (
          <OptionButton
            key={v.identifier}
            label={`${v.quality === VoiceQuality.Enhanced ? '⭐ ' : ''}${v.name} (${v.language})`}
            selected={settings.voice === v.identifier}
            onPress={() => pickVoice(v.identifier)}
            style={styles.left}
          />
        ))}
        {voices === null ? null : voices.length === 0 ? (
          <Text style={styles.hint}>
            Only the default voice was found. More voices can be installed in your device settings, under Text-to-speech.
          </Text>
        ) : (
          <Text style={styles.hint}>⭐ marks the most natural-sounding voices.</Text>
        )}

        <Text style={styles.section} accessibilityRole="header">Pictures per row on the Talk board</Text>
        <View style={styles.row}>
          {([2, 3, 4] as const).map((n) => (
            <OptionButton
              key={n}
              label={`${n}`}
              selected={settings.columns === n}
              onPress={() => update({ columns: n }).catch(saveFailed)}
              accessibilityLabel={`${n} pictures per row`}
              style={styles.flex}
            />
          ))}
        </View>
        <Text style={styles.hint}>Fewer per row means bigger pictures, which are easier to tap.</Text>

        <Text style={styles.section} accessibilityRole="header">Backup</Text>
        <Text style={styles.hint}>
          Save your words, photos and recordings to a file (for example to Google Drive or email) so they are safe if the
          phone is reset.
        </Text>
        <BigButton emoji="📤" label="Save a backup" onPress={doExport} disabled={working} style={styles.left} />
        <BigButton emoji="📥" label="Restore from a backup" onPress={doImport} disabled={working} style={styles.left} />
        {working ? (
          <View style={styles.working} accessibilityLiveRegion="polite">
            <ActivityIndicator color={colors.primary} />
            <Text style={styles.hint}>Working… please keep the app open.</Text>
          </View>
        ) : null}

        <Text style={styles.section} accessibilityRole="header">Security</Text>
        <BigButton emoji="🔑" label="Change PIN" onPress={() => { setPinMessage(undefined); setPinStep('new'); }} style={styles.left} />
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { gap: space.sm, paddingBottom: space.xxl },
  section: { ...type.heading, color: colors.ink, marginTop: space.xl },
  hint: { ...type.caption, color: colors.inkSoft },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  flex: { flex: 1, minWidth: 90 },
  working: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  left: { flexDirection: 'row', gap: 8, justifyContent: 'flex-start', alignItems: 'center', minHeight: 60, paddingHorizontal: 16 },
});
