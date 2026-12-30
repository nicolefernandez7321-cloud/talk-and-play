import { Tabs } from 'expo-router';
import { Text, View } from 'react-native';
import { colors } from '@/theme';

/** Emoji tab icon. The active tab gets a tinted pill, so the state never depends on label color alone. */
const icon = (emoji: string, tint: string) =>
  function TabIcon({ focused }: { focused: boolean }) {
    return (
      <View
        importantForAccessibility="no-hide-descendants"
        accessibilityElementsHidden
        style={{ width: 64, height: 40, alignItems: 'center', justifyContent: 'center', borderRadius: 20, backgroundColor: focused ? `${tint}40` : 'transparent' }}
      >
        <Text style={{ fontSize: 26, lineHeight: 34, opacity: focused ? 1 : 0.6 }} allowFontScaling={false}>{emoji}</Text>
      </View>
    );
  };

/** Labels stay dark for contrast: the amber and pink tab colors are too light to read as text on white. */
const label = (title: string) =>
  function TabLabel({ focused }: { focused: boolean }) {
    return (
      <Text
        maxFontSizeMultiplier={1.2}
        style={{ fontSize: 15, fontWeight: '800', color: focused ? colors.ink : colors.inkSoft }}
      >
        {title}
      </Text>
    );
  };

export default function TabsLayout() {
  return (
    <Tabs
      backBehavior="none"
      screenOptions={{
        headerShown: false,
        tabBarStyle: { height: 84, paddingTop: 6, paddingBottom: 10, backgroundColor: colors.card },
        tabBarItemStyle: { minHeight: 64 },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Talk', tabBarLabel: label('Talk'), tabBarIcon: icon('💬', colors.tabTalk), tabBarActiveTintColor: colors.tabTalk }} />
      <Tabs.Screen name="learn" options={{ title: 'Learn', tabBarLabel: label('Learn'), tabBarIcon: icon('🎓', colors.tabLearn), tabBarActiveTintColor: colors.tabLearn }} />
      <Tabs.Screen name="play" options={{ title: 'Play', tabBarLabel: label('Play'), tabBarIcon: icon('🎈', colors.tabPlay), tabBarActiveTintColor: colors.tabPlay }} />
      <Tabs.Screen name="stories" options={{ title: 'Stories', tabBarLabel: label('Stories'), tabBarIcon: icon('📚', colors.tabStories), tabBarActiveTintColor: colors.tabStories }} />
    </Tabs>
  );
}
