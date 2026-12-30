import { useKeepAwake } from 'expo-keep-awake';
import * as NavigationBar from 'expo-navigation-bar';
import { ErrorBoundaryProps, router, Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { ReduceMotion, ReducedMotionConfig } from 'react-native-reanimated';
import { ActivityIndicator, BackHandler, View } from 'react-native';
import { StatusView } from '@/components/StatusView';
import { getDb } from '@/db/db';
import { seedIfEmpty } from '@/db/repository';
import { stackScreenOptions } from '@/navigation';
import { useAppStore } from '@/store/useAppStore';
import { colors } from '@/theme';

/** Shown when a screen throws while rendering, so a bug never leaves a child on a blank or red screen. */
export function ErrorBoundary({ retry }: ErrorBoundaryProps) {
  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <StatusView
        emoji="🙈"
        title="Oops, something went wrong"
        message="Let's try that again."
        actionLabel="Try again"
        onAction={retry}
      />
    </View>
  );
}

export default function RootLayout() {
  const ready = useAppStore((s) => s.ready);
  const [initFailed, setInitFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useKeepAwake();

  useEffect(() => {
    (async () => {
      try {
        await getDb();
        await seedIfEmpty();
        await useAppStore.getState().loadSettings();
        useAppStore.getState().setReady();
      } catch {
        setInitFailed(true);
      }
    })();
    // Full-screen "immersive" mode: swiping from the edge shows the system bars only briefly.
    NavigationBar.setVisibilityAsync('hidden').catch(() => {});
  }, [attempt]);

  // Android's back button / gesture must not close the app by accident.
  // Inside a sub-screen it goes back as normal; at the top level it does nothing.
  // (Parent mode has its own "Close app" button.)
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => !router.canGoBack());
    return () => sub.remove();
  }, []);

  if (!ready) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg }}>
        {initFailed ? (
          <StatusView
            emoji="😕"
            title="Talk & Play could not start"
            message="Please try again. If it keeps happening, restart the app."
            actionLabel="Try again"
            onAction={() => {
              setInitFailed(false);
              setAttempt((n) => n + 1);
            }}
          />
        ) : (
          <ActivityIndicator size="large" color={colors.primary} accessibilityLabel="Loading" />
        )}
      </View>
    );
  }
  return (
    <>
      {/* Entrance and spring animations follow the system "remove animations" setting. */}
      <ReducedMotionConfig mode={ReduceMotion.System} />
      <StatusBar hidden />
      <Stack screenOptions={stackScreenOptions} />
    </>
  );
}
