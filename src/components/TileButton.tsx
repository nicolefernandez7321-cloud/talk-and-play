import { memo } from 'react';
import { StyleSheet, Text } from 'react-native';
import { Tile } from '@/db/types';
import { colors, radius, type } from '@/theme';
import { PressableScale } from './PressableScale';
import { TilePicture } from './TilePicture';

type Props = { tile: Tile; color: string; width: number; onPress: (tile: Tile) => void };

/** One word on the Talk board: a picture with its label underneath. */
export const TileButton = memo(function TileButton({ tile, color, width, onPress }: Props) {
  const pic = width - 28;
  return (
    <PressableScale
      onPress={() => onPress(tile)}
      accessibilityRole="button"
      accessibilityLabel={tile.label}
      pressedScale={0.94}
      style={[styles.tile, { width, backgroundColor: color }]}
    >
      <TilePicture tile={tile} size={Math.min(pic, 120)} />
      <Text style={styles.label} numberOfLines={2} maxFontSizeMultiplier={1.3}>
        {tile.label}
      </Text>
    </PressableScale>
  );
});

const styles = StyleSheet.create({
  tile: {
    margin: 5,
    paddingVertical: 10,
    paddingHorizontal: 6,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 120,
    borderWidth: 3,
    borderColor: 'rgba(0,0,0,0.12)',
  },
  label: { ...type.label, marginTop: 6, color: colors.ink, textAlign: 'center' },
});
