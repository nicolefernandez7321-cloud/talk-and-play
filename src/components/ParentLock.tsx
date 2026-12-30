import { router } from 'expo-router';
import { StyleSheet } from 'react-native';
import { BigButton } from './BigButton';

/** Small lock that needs a long press, so a child won't wander into parent mode by accident. */
export function ParentLock() {
  return (
    <BigButton
      emoji="🔒"
      onLongPress={() => router.push('/parent')}
      delayLongPress={1500}
      color="transparent"
      style={styles.lock}
      accessibilityLabel="Parent area (hold to open)"
    />
  );
}

const styles = StyleSheet.create({ lock: { elevation: 0, shadowOpacity: 0, opacity: 0.5, minWidth: 56, minHeight: 56 } });
