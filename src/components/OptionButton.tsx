import { ComponentProps } from 'react';
import { colors } from '@/theme';
import { BigButton } from './BigButton';

type Props = Omit<ComponentProps<typeof BigButton>, 'color' | 'selected'> & { selected: boolean };

/** One choice in a set of settings; the chosen one is filled green and announced as selected. */
export function OptionButton({ selected, ...rest }: Props) {
  return <BigButton {...rest} selected={selected} color={selected ? colors.action : colors.card} />;
}
