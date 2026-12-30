import { useIsFocused } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { LayoutChangeEvent, Pressable, StyleSheet, Text, View } from 'react-native';
import { Screen } from '@/components/Screen';
import { ScreenHeader } from '@/components/ScreenHeader';
import { playSound } from '@/services/sound';
import { colors } from '@/theme';

type Bubble = { id: number; x: number; y: number; size: number; speed: number; color: string };
/** `ttl` is the seconds a pop sparkle has left. */
type Burst = { id: number; x: number; y: number; ttl: number };

const BUBBLE_COLORS = ['#81D4FA', '#F48FB1', '#A5D6A7', '#FFE082', '#CE93D8', '#FFAB91'];
const MAX_BUBBLES = 7;

/**
 * Bubbles float up; tapping pops them with a sound. Positions are driven by state (not native animation)
 * so the touch area always matches what is drawn.
 */
export default function BubblesScreen() {
  const focused = useIsFocused();
  const [area, setArea] = useState({ w: 0, h: 0 });
  // The refs are the live simulation; `frame` is the snapshot of it that gets drawn.
  const bubbles = useRef<Bubble[]>([]);
  const bursts = useRef<Burst[]>([]);
  const nextId = useRef(1);
  const [popped, setPopped] = useState(0);
  const [frame, setFrame] = useState<{ bubbles: Bubble[]; bursts: Burst[] }>({ bubbles: [], bursts: [] });

  const draw = useCallback(() => {
    setFrame({ bubbles: bubbles.current.map((b) => ({ ...b })), bursts: [...bursts.current] });
  }, []);

  useEffect(() => {
    if (!focused || area.w === 0) return;
    let raf = 0;
    let last = Date.now();
    let sinceSpawn = 1;
    const tick = () => {
      const now = Date.now();
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      sinceSpawn += dt;
      for (const b of bubbles.current) b.y -= b.speed * dt;
      for (const x of bursts.current) x.ttl -= dt;
      bubbles.current = bubbles.current.filter((b) => b.y > -b.size);
      bursts.current = bursts.current.filter((x) => x.ttl > 0);
      if (sinceSpawn > 0.8 && bubbles.current.length < MAX_BUBBLES) {
        sinceSpawn = 0;
        const size = 90 + Math.random() * 60;
        bubbles.current.push({
          id: nextId.current++,
          x: Math.random() * (area.w - size),
          y: area.h,
          size,
          speed: 70 + Math.random() * 70,
          color: BUBBLE_COLORS[Math.floor(Math.random() * BUBBLE_COLORS.length)],
        });
      }
      draw();
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [focused, area.w, area.h, draw]);

  const pop = (b: Bubble) => {
    bubbles.current = bubbles.current.filter((x) => x.id !== b.id);
    bursts.current.push({ id: b.id, x: b.x + b.size / 2, y: b.y + b.size / 2, ttl: 0.35 });
    playSound('pop');
    setPopped((n) => n + 1);
    draw();
  };

  const onLayout = (e: LayoutChangeEvent) =>
    setArea({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height });

  return (
    <Screen edges={['top']} style={styles.screen}>
      <ScreenHeader
        right={<Text style={styles.count} accessibilityLabel={`${popped} bubbles popped`}>🔵 {popped}</Text>}
      />
      <View style={styles.sky} onLayout={onLayout}>
        {frame.bubbles.map((b) => (
          <Pressable
            key={b.id}
            onPressIn={() => pop(b)}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel="Pop bubble"
            style={[
              styles.bubble,
              { left: b.x, top: b.y, width: b.size, height: b.size, borderRadius: b.size / 2, backgroundColor: b.color },
            ]}
          >
            <View style={[styles.shine, { width: b.size * 0.25, height: b.size * 0.25, borderRadius: b.size }]} />
          </Pressable>
        ))}
        {frame.bursts.map((x) => (
          <Text key={`burst-${x.id}`} style={[styles.burst, { left: x.x - 30, top: x.y - 30 }]} pointerEvents="none">
            ✨
          </Text>
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  screen: { backgroundColor: '#E1F5FE', paddingHorizontal: 10 },
  count: { fontSize: 28, fontWeight: '900', color: colors.ink },
  sky: { flex: 1, overflow: 'hidden' },
  bubble: { position: 'absolute', opacity: 0.85, borderWidth: 3, borderColor: 'rgba(255,255,255,0.8)' },
  shine: { position: 'absolute', top: '15%', left: '18%', backgroundColor: 'rgba(255,255,255,0.7)' },
  burst: { position: 'absolute', fontSize: 52, width: 60, textAlign: 'center' },
});
