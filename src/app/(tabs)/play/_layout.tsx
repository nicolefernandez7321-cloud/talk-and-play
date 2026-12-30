import { Stack } from 'expo-router';
import { stackScreenOptions } from '@/navigation';

export default function PlayLayout() {
  return <Stack screenOptions={stackScreenOptions} />;
}
