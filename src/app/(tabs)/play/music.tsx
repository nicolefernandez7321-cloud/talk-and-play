import { StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { BigButton } from '@/components/BigButton';
import { Screen } from '@/components/Screen';
import { ScreenHeader } from '@/components/ScreenHeader';
import { useTapAnimation } from '@/hooks/useTapAnimation';
import { playSound } from '@/services/sound';
import { SoundName } from '@/services/synth';
import { radius, space } from '@/theme';

const PAD_COLORS = ['#EF5350', '#FF7043', '#FFCA28', '#66BB6A', '#26C6DA', '#42A5F5', '#7E57C2', '#EC407A'];

/** Eight colorful pads that play the notes of a scale. Every tap makes a happy sound, so nothing is "wrong". */
export default function MusicScreen() {
  return (
    <Screen edges={['top']}>
      <ScreenHeader title="Music" />
      <View style={styles.grid}>
        {PAD_COLORS.map((c, i) => (
          <Pad key={c} index={i} color={c} note={`note${i}` as SoundName} />
        ))}
      </View>
    </Screen>
  );
}

function Pad({ color, note, index }: { color: string; note: SoundName; index: number }) {
  const [squash, play] = useTapAnimation('squash');
  const hit = () => {
    playSound(note);
    play();
  };
  return (
    <View style={styles.cell}>
      <Animated.View style={[styles.padWrap, squash]}>
        <BigButton onPress={hit} color={color} style={styles.pad} accessibilityLabel={`Note ${index + 1} of 8`}>
          <View />
        </BigButton>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flex: 1, flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -space.xs, paddingBottom: space.sm },
  cell: { width: '50%', height: '25%', padding: space.xs },
  padWrap: { flex: 1 },
  pad: { flex: 1, width: '100%', borderRadius: radius.xl },
});
