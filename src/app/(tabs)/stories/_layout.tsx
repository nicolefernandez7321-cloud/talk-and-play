import { Stack } from 'expo-router';
import { stackScreenOptions } from '@/navigation';

export default function StoriesLayout() {
  return <Stack screenOptions={stackScreenOptions} />;
}
