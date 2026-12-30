export const colors = {
  bg: '#FFF8E1',
  card: '#FFFFFF',
  ink: '#263238',
  inkSoft: '#607D8B',
  primary: '#FF8F00',
  good: '#43A047',
  bad: '#E53935',
  line: '#E0D7B8',
  /** Fill for the main or currently chosen button. */
  action: '#A5D6A7',
  /** Fill for buttons that remove or stop something. */
  danger: '#FFCDD2',
  skeleton: '#EADFB8',
  tabTalk: '#FFB300',
  tabLearn: '#42A5F5',
  tabPlay: '#EC407A',
  tabStories: '#7E57C2',
};

/** Palette parents can pick from for a new category. */
export const categoryPalette = [
  '#FFE082', '#F8BBD0', '#C5E1A5', '#90CAF9', '#FFCC80', '#CE93D8', '#80DEEA', '#BCAAA4',
];

/** Smallest touch target used anywhere in the app (dp). */
export const MIN_TARGET = 64;

/** Spacing scale (dp). Screens use `lg` for side padding and `md`/`sm` between related items. */
export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;

/** Corner radii: small chips, cards, big picture buttons. */
export const radius = { sm: 12, md: 18, lg: 24, xl: 28 } as const;

/**
 * Type scale. Spread one into a text style, e.g. `{ ...type.title, color: colors.ink }`.
 * Sizes step up clearly (34 / 28 / 24 / 20 / 17 / 14) so a screen's title, sections and hints never compete.
 */
export const type = {
  display: { fontSize: 34, lineHeight: 40, fontWeight: '900', letterSpacing: -0.3 },
  title: { fontSize: 28, lineHeight: 34, fontWeight: '900', letterSpacing: -0.2 },
  header: { fontSize: 24, lineHeight: 30, fontWeight: '900' },
  heading: { fontSize: 20, lineHeight: 26, fontWeight: '800' },
  label: { fontSize: 18, lineHeight: 22, fontWeight: '800' },
  body: { fontSize: 17, lineHeight: 24, fontWeight: '500' },
  caption: { fontSize: 14, lineHeight: 19, fontWeight: '600' },
} as const;
