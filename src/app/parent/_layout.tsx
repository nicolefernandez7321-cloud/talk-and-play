import { router, Stack } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, Text, View } from 'react-native';
import { PinPad } from '@/components/PinPad';
import { Screen } from '@/components/Screen';
import { ScreenHeader } from '@/components/ScreenHeader';
import { StatusView } from '@/components/StatusView';
import { hasPin, setPin, verifyPin } from '@/db/repository';
import { stackScreenOptions } from '@/navigation';
import { useAppStore } from '@/store/useAppStore';
import { colors } from '@/theme';

/** Everything under /parent needs the PIN. Leaving parent mode locks it again. */
export default function ParentLayout() {
  const unlocked = useAppStore((s) => s.parentUnlocked);

  useEffect(() => () => useAppStore.getState().setParentUnlocked(false), []);

  if (!unlocked) return <PinGate />;
  return <Stack screenOptions={stackScreenOptions} />;
}

function PinGate() {
  const [mode, setMode] = useState<'loading' | 'error' | 'enter' | 'create' | 'confirm'>('loading');
  const [first, setFirst] = useState('');
  const [message, setMessage] = useState<string | undefined>();

  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    hasPin()
      .then((has) => setMode(has ? 'enter' : 'create'))
      .catch(() => setMode('error'));
  }, [attempt]);

  const onPin = async (pin: string) => {
    try {
      if (mode === 'enter') {
        if (await verifyPin(pin)) useAppStore.getState().setParentUnlocked(true);
        else setMessage('That PIN is not right. Try again.');
      } else if (mode === 'create') {
        setFirst(pin);
        setMessage(undefined);
        setMode('confirm');
      } else if (mode === 'confirm') {
        if (pin === first) {
          await setPin(pin);
          useAppStore.getState().setParentUnlocked(true);
        } else {
          setMessage('The PINs did not match. Start again.');
          setMode('create');
        }
      }
    } catch {
      setMessage('Something went wrong. Please try again.');
    }
  };

  const title =
    mode === 'enter'
      ? 'Parent area: enter your PIN'
      : mode === 'create'
        ? 'Welcome! Choose a 4-digit PIN for the parent area'
        : 'Enter the PIN again to confirm';

  return (
    <Screen style={{ paddingHorizontal: 12 }}>
      <ScreenHeader align="start" title="Parent area" onBack={() => router.back()} />
      {mode === 'loading' ? (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <ActivityIndicator size="large" color={colors.primary} accessibilityLabel="Loading" />
        </View>
      ) : mode === 'error' ? (
        <StatusView
          emoji="😕"
          title="Could not open the parent area"
          message="Something went wrong. Please try again."
          actionLabel="Try again"
          onAction={() => {
            setMode('loading');
            setAttempt((n) => n + 1);
          }}
        />
      ) : (
        <ScrollView contentContainerStyle={{ paddingBottom: 24 }} keyboardShouldPersistTaps="handled">
          <PinPad title={title} message={message} onComplete={onPin} />
          {mode === 'create' ? (
            <Text style={{ textAlign: 'center', marginTop: 16, color: colors.inkSoft, fontSize: 15, paddingHorizontal: 20 }}>
              Remember this PIN. It keeps the settings away from little fingers. If it is forgotten, the app’s data has
              to be cleared in your device settings.
            </Text>
          ) : null}
        </ScrollView>
      )}
    </Screen>
  );
}
