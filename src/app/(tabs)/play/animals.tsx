import { StyleSheet } from 'react-native';
import Animated from 'react-native-reanimated';
import { BigButton } from '@/components/BigButton';
import { CardGrid } from '@/components/CardGrid';
import { Screen } from '@/components/Screen';
import { ScreenHeader } from '@/components/ScreenHeader';
import { useTapAnimation } from '@/hooks/useTapAnimation';
import { speakText } from '@/services/speech';
import { radius } from '@/theme';

const ANIMALS: { emoji: string; sound: string; pitch: number; color: string }[] = [
  { emoji: '🐶', sound: 'Woof woof!', pitch: 1.2, color: '#FFE0B2' },
  { emoji: '🐱', sound: 'Meow!', pitch: 1.8, color: '#F8BBD0' },
  { emoji: '🐮', sound: 'Moooo!', pitch: 0.6, color: '#E1BEE7' },
  { emoji: '🐷', sound: 'Oink oink!', pitch: 0.9, color: '#FFCDD2' },
  { emoji: '🐑', sound: 'Baaa!', pitch: 1.5, color: '#CFD8DC' },
  { emoji: '🐸', sound: 'Ribbit!', pitch: 0.7, color: '#C8E6C9' },
  { emoji: '🦆', sound: 'Quack quack!', pitch: 1.6, color: '#FFF9C4' },
  { emoji: '🐴', sound: 'Neigh!', pitch: 1.4, color: '#D7CCC8' },
  { emoji: '🐔', sound: 'Cluck cluck!', pitch: 1.7, color: '#FFECB3' },
  { emoji: '🦁', sound: 'Roar!', pitch: 0.5, color: '#FFE082' },
];

/** Tap an animal to hear what it says. Uses the phone's text-to-speech voice, so no sound files are needed. */
export default function AnimalsScreen() {
  return (
    <Screen edges={['top']}>
      <ScreenHeader title="Animal sounds" />
      <CardGrid data={ANIMALS} keyExtractor={(a) => a.emoji} renderItem={(a) => <AnimalCard {...a} />} />
    </Screen>
  );
}

function AnimalCard({ emoji, sound, pitch, color }: (typeof ANIMALS)[number]) {
  const [bounce, play] = useTapAnimation('bounce');
  const hit = () => {
    speakText(sound, { pitch, rate: 0.8 });
    play();
  };
  return (
    <BigButton onPress={hit} color={color} style={styles.card} accessibilityLabel={sound}>
      <Animated.Text style={[styles.emoji, bounce]} allowFontScaling={false}>
        {emoji}
      </Animated.Text>
    </BigButton>
  );
}

const styles = StyleSheet.create({
  card: { width: '100%', height: 170, borderRadius: radius.xl },
  emoji: { fontSize: 90, lineHeight: 110 },
});
