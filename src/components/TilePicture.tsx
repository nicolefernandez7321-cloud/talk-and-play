import { useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { mediaUri } from '@/db/media';
import { Tile } from '@/db/types';

/** Shows a word's own photo if the parent added one, otherwise its emoji. */
export function TilePicture({ tile, size }: { tile: Pick<Tile, 'imageFile' | 'emoji' | 'label'>; size: number }) {
  const uri = mediaUri(tile.imageFile);
  // Remembering which photo failed (not just "one failed") gives a replacement photo a fresh chance to load.
  const [failedUri, setFailedUri] = useState<string | null>(null);

  // A missing or unreadable photo falls back to the emoji instead of leaving a blank square.
  if (uri && uri !== failedUri) {
    return (
      <Image
        source={{ uri }}
        style={{ width: size, height: size, borderRadius: size * 0.14 }}
        resizeMode="cover"
        onError={() => setFailedUri(uri)}
        accessibilityLabel={tile.label}
      />
    );
  }
  return (
    <View style={[styles.emojiBox, { width: size, height: size }]}>
      <Text style={{ fontSize: size * 0.72, lineHeight: size * 0.9 }} allowFontScaling={false}>
        {tile.emoji || '🔤'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({ emojiBox: { alignItems: 'center', justifyContent: 'center' } });
