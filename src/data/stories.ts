export type StoryPage = { scene: string; text: string };
export type Story = { id: string; title: string; emoji: string; color: string; pages: StoryPage[] };

// Short, simple, read aloud page by page. Emoji limited to Unicode 13 or older.
export const STORIES: Story[] = [
  {
    id: 'hungry-bear',
    title: 'The Hungry Bear',
    emoji: '🐻',
    color: '#FFE0B2',
    pages: [
      { scene: '🐻💤', text: 'Bear woke up. He was very hungry.' },
      { scene: '🐻🍯', text: 'Bear found some honey. Yum, yum, yum!' },
      { scene: '🐝🐝🐻', text: 'Buzz, buzz! The bees did not like that.' },
      { scene: '🐻💨🏃', text: 'Bear ran away. Run, Bear, run!' },
      { scene: '🐻🍎', text: 'Then Bear found a big red apple. Crunch!' },
      { scene: '🐻😀', text: 'Bear was full and happy.' },
    ],
  },
  {
    id: 'park',
    title: 'Going to the Park',
    emoji: '🌳',
    color: '#C8E6C9',
    pages: [
      { scene: '🚗👦', text: 'We get in the car. We are going to the park!' },
      { scene: '🌳☀️', text: 'Look! The park is big and sunny.' },
      { scene: '🧒⬆️', text: 'I go on the swing. Up, up, up!' },
      { scene: '🧒⬇️', text: 'Then I go down the slide. Whee!' },
      { scene: '🧃🍪', text: 'We have a snack and a drink.' },
      { scene: '🏠😴', text: 'Time to go home. What a fun day!' },
    ],
  },
  {
    id: 'bedtime',
    title: 'Time for Bed',
    emoji: '🌙',
    color: '#D1C4E9',
    pages: [
      { scene: '🛁🧼', text: 'First, a warm bath. Splash, splash!' },
      { scene: '👕🧒', text: 'Then I put on my pajamas.' },
      { scene: '🪥😁', text: 'I brush my teeth. Brush, brush, brush.' },
      { scene: '📖👩', text: 'Mom reads me a story.' },
      { scene: '🛏️🧸', text: 'I cuddle my teddy in my bed.' },
      { scene: '🌙😴', text: 'Good night, moon. Good night, me.' },
    ],
  },
  {
    id: 'sad',
    title: 'Sam Feels Sad',
    emoji: '🤗',
    color: '#F8BBD0',
    pages: [
      { scene: '🧒😢', text: 'Sam felt sad. His tower fell down.' },
      { scene: '🧱💥', text: 'Crash! All the blocks fell.' },
      { scene: '👩🤗', text: 'Mom came and gave Sam a big hug.' },
      { scene: '🧒🧘', text: 'Sam took a big, slow breath. In, and out.' },
      { scene: '🧒🧱', text: 'Sam tried again. He built a new tower.' },
      { scene: '🧒😀', text: 'Now Sam felt happy.' },
    ],
  },
];
