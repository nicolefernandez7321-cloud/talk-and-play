import { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

export type BasicsKind = 'letters' | 'numbers' | 'shapes' | 'colors';

export type BasicsItem = {
  id: string;
  /** Spoken when explored. */
  say: string;
  /** Spoken in the "find it" game. */
  prompt: string;
  /** Short name used for a wrong-tap hint. */
  name: string;
  caption: string;
  /** Small picture shown on the explore grid (letters only). */
  emoji?: string;
  render: (size: number) => ReactNode;
};

const OBJECT_COLOR = '#FF7043';

const LETTER_WORDS: [string, string, string][] = [
  ['A', 'apple', '🍎'], ['B', 'ball', '⚽'], ['C', 'cat', '🐱'], ['D', 'dog', '🐶'], ['E', 'elephant', '🐘'],
  ['F', 'fish', '🐟'], ['G', 'grapes', '🍇'], ['H', 'hat', '🎩'], ['I', 'ice cream', '🍦'], ['J', 'juice', '🧃'],
  ['K', 'kite', '🪁'], ['L', 'lion', '🦁'], ['M', 'moon', '🌙'], ['N', 'nose', '👃'], ['O', 'orange', '🍊'],
  ['P', 'pizza', '🍕'], ['Q', 'queen', '👸'], ['R', 'rainbow', '🌈'], ['S', 'sun', '☀️'], ['T', 'tree', '🌳'],
  ['U', 'umbrella', '☂️'], ['V', 'van', '🚐'], ['W', 'whale', '🐳'], ['X', 'xylophone', '🎶'], ['Y', 'yo-yo', '🪀'],
  ['Z', 'zebra', '🦓'],
];

const NUMBER_WORDS = ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];

const COLOR_LIST: [string, string][] = [
  ['red', '#E53935'], ['blue', '#1E88E5'], ['yellow', '#FDD835'], ['green', '#43A047'], ['orange', '#FB8C00'],
  ['purple', '#8E24AA'], ['pink', '#F06292'], ['brown', '#795548'], ['black', '#212121'], ['white', '#FFFFFF'],
];

export function Shape({ kind, size, color = OBJECT_COLOR }: { kind: string; size: number; color?: string }) {
  const s = size * 0.7;
  switch (kind) {
    case 'circle':
      return <View style={{ width: s, height: s, borderRadius: s / 2, backgroundColor: color }} />;
    case 'square':
      return <View style={{ width: s, height: s, backgroundColor: color }} />;
    case 'rectangle':
      return <View style={{ width: s * 1.3, height: s * 0.7, backgroundColor: color }} />;
    case 'oval':
      return <View style={{ width: s * 1.2, height: s * 0.75, borderRadius: s, backgroundColor: color }} />;
    case 'diamond':
      return <View style={{ width: s * 0.75, height: s * 0.75, backgroundColor: color, transform: [{ rotate: '45deg' }] }} />;
    default: // triangle
      return (
        <View
          style={{
            width: 0,
            height: 0,
            borderLeftWidth: s * 0.6,
            borderRightWidth: s * 0.6,
            borderBottomWidth: s,
            borderLeftColor: 'transparent',
            borderRightColor: 'transparent',
            borderBottomColor: color,
          }}
        />
      );
  }
}

export function buildBasics(kind: BasicsKind): BasicsItem[] {
  switch (kind) {
    case 'letters':
      return LETTER_WORDS.map(([letter, word, emoji]) => ({
        id: letter,
        say: `${letter}. ${letter} is for ${word}.`,
        prompt: `Find the letter ${letter}`,
        name: `Letter ${letter}`,
        caption: `${letter}${letter.toLowerCase()}`,
        render: (size) => (
          <Text style={{ fontSize: size * 0.8, fontWeight: '900', color: OBJECT_COLOR }} allowFontScaling={false}>
            {letter}
          </Text>
        ),
        emoji,
      }));
    case 'numbers':
      return NUMBER_WORDS.map((word, i) => ({
        id: word,
        say: word,
        prompt: `Find the number ${word}`,
        name: word,
        caption: String(i + 1),
        render: (size) => (
          <View style={styles.numberWrap}>
            <Text style={{ fontSize: size * 0.55, fontWeight: '900', color: OBJECT_COLOR }} allowFontScaling={false}>
              {i + 1}
            </Text>
            <Text style={{ fontSize: Math.max(14, size * 0.16), textAlign: 'center' }} allowFontScaling={false}>
              {'⭐'.repeat(i + 1)}
            </Text>
          </View>
        ),
      }));
    case 'shapes':
      return ['circle', 'square', 'triangle', 'rectangle', 'oval', 'diamond'].map((name) => ({
        id: name,
        say: name,
        prompt: `Find the ${name}`,
        name,
        caption: name,
        render: (size) => <Shape kind={name} size={size} />,
      }));
    case 'colors':
      return COLOR_LIST.map(([name, hex]) => ({
        id: name,
        say: name,
        prompt: `Find ${name}`,
        name,
        caption: name,
        render: (size) => (
          <View
            style={{
              width: size * 0.8,
              height: size * 0.8,
              borderRadius: size * 0.4,
              backgroundColor: hex,
              borderWidth: 3,
              borderColor: 'rgba(0,0,0,0.15)',
            }}
          />
        ),
      }));
  }
}

export const BASICS_TITLES: Record<BasicsKind, string> = {
  letters: 'Letters',
  numbers: 'Numbers',
  shapes: 'Shapes',
  colors: 'Colors',
};

const styles = StyleSheet.create({ numberWrap: { alignItems: 'center', justifyContent: 'center', maxWidth: 220 } });
