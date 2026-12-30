import { useWindowDimensions } from 'react-native';

/** Number of big-button columns that suits the window: 2 on phones, more on tablets and wide windows. */
export function useGridColumns(): number {
  const { width } = useWindowDimensions();
  if (width >= 900) return 4;
  if (width >= 600) return 3;
  return 2;
}
