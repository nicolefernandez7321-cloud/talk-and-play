import { ComponentProps, ReactNode } from 'react';
import { KeyboardAvoidingView, ScrollView, StyleProp, StyleSheet, Text, TextInput, ViewStyle } from 'react-native';
import { colors, space, type } from '@/theme';

/** The scrolling, keyboard-aware body of an editor screen. */
export function FormScroll({ children, contentStyle }: { children: ReactNode; contentStyle?: StyleProp<ViewStyle> }) {
  return (
    <KeyboardAvoidingView behavior="padding" style={styles.flex}>
      <ScrollView contentContainerStyle={[styles.form, contentStyle]} keyboardShouldPersistTaps="handled">
        {children}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

export function FormLabel({ children }: { children: ReactNode }) {
  return <Text style={styles.label}>{children}</Text>;
}

export function FormInput({ style, ...props }: ComponentProps<typeof TextInput>) {
  return <TextInput {...props} style={[styles.input, style]} />;
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  form: { gap: 8, paddingBottom: 30 },
  label: { ...type.label, color: colors.inkSoft, marginTop: space.md },
  input: {
    backgroundColor: colors.card,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: colors.line,
    fontSize: 22,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
});
