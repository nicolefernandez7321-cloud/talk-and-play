import { router } from 'expo-router';
import { BackHandler, Platform, ScrollView, StyleSheet, Text } from 'react-native';
import { BigButton } from '@/components/BigButton';
import { Screen } from '@/components/Screen';
import Animated from 'react-native-reanimated';
import { enterUp } from '@/motion';
import { colors, space, type } from '@/theme';

export default function ParentHome() {
  return (
    <Screen>
      <Text style={styles.title} accessibilityRole="header">Parent area</Text>
      <ScrollView contentContainerStyle={styles.list}>
        <Animated.View entering={enterUp(0)}>
          <BigButton emoji="🖼️" label="Words and pictures" color="#FFE082" style={styles.btn} onPress={() => router.push('/parent/words')} />
        </Animated.View>
        <Animated.View entering={enterUp(1)}>
          <BigButton emoji="⚙️" label="Voice, layout and backup" color="#B3E5FC" style={styles.btn} onPress={() => router.push('/parent/settings')} />
        </Animated.View>
        <Animated.View entering={enterUp(2)}>
          <BigButton emoji="✅" label="Done (back to the child's app)" color="#C8E6C9" style={styles.btn} onPress={() => router.back()} />
        </Animated.View>
        {/* Apps cannot close themselves on iOS. */}
        {Platform.OS === 'android' ? (
          <Animated.View entering={enterUp(3)}>
            <BigButton emoji="🚪" label="Close the app" color={colors.danger} style={styles.btn} onPress={() => BackHandler.exitApp()} />
          </Animated.View>
        ) : null}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { ...type.title, color: colors.ink, textAlign: 'center', marginTop: space.md, marginBottom: space.lg },
  list: { gap: space.md, paddingBottom: space.xl },
  btn: { height: 100, flexDirection: 'row', gap: 12, justifyContent: 'flex-start', paddingHorizontal: 22 },
});
