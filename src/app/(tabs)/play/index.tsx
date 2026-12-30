import { ActivityMenu } from '@/components/ActivityMenu';

export default function PlayMenu() {
  return (
    <ActivityMenu
      title="Play"
      items={[
        { emoji: '🔵', label: 'Pop bubbles', href: '/play/bubbles', color: '#B3E5FC' },
        { emoji: '🎹', label: 'Music', href: '/play/music', color: '#F8BBD0' },
        { emoji: '🐮', label: 'Animal sounds', href: '/play/animals', color: '#C8E6C9' },
      ]}
    />
  );
}
