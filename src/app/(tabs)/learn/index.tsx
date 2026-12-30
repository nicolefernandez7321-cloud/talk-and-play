import { ActivityMenu } from '@/components/ActivityMenu';

export default function LearnMenu() {
  return (
    <ActivityMenu
      title="Learn"
      items={[
        { emoji: '🖼️', label: 'Find the picture', href: '/learn/quiz', color: '#BBDEFB' },
        { emoji: '🃏', label: 'Memory match', href: '/learn/match', color: '#C8E6C9' },
        { emoji: '🔤', label: 'Letters', href: { pathname: '/learn/basics', params: { kind: 'letters' } }, color: '#FFE0B2' },
        { emoji: '🔢', label: 'Numbers', href: { pathname: '/learn/basics', params: { kind: 'numbers' } }, color: '#F8BBD0' },
        { emoji: '🔺', label: 'Shapes', href: { pathname: '/learn/basics', params: { kind: 'shapes' } }, color: '#D1C4E9' },
        { emoji: '🎨', label: 'Colors', href: { pathname: '/learn/basics', params: { kind: 'colors' } }, color: '#B2EBF2' },
      ]}
    />
  );
}
