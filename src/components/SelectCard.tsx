import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, fonts, radius } from '@/theme/tokens';

export function SelectCard({ label, selected, onPress, testID }: { label: string; selected: boolean; onPress: () => void; testID?: string }) {
  return (
    <Pressable
      testID={testID}
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={({ pressed }) => [styles.card, selected && styles.on, pressed && { opacity: 0.85 }]}>
      <Text style={[styles.label, selected && { color: colors.greenInk }]}>{label}</Text>
      <View style={[styles.dot, selected && styles.dotOn]}>{selected && <Text style={styles.check}>✓</Text>}</View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { minHeight: 56, borderRadius: radius.cardInner, borderWidth: 1, borderColor: colors.ink12, backgroundColor: colors.bgCard, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', gap: 12 },
  on: { backgroundColor: colors.greenSoft, borderColor: colors.green },
  label: { flex: 1, fontFamily: fonts.inter500, fontSize: 14.5, color: colors.ink },
  dot: { width: 22, height: 22, borderRadius: 11, borderWidth: 1.5, borderColor: colors.ink14, alignItems: 'center', justifyContent: 'center' },
  dotOn: { backgroundColor: colors.green, borderColor: colors.green },
  check: { color: '#fff', fontFamily: fonts.inter700, fontSize: 12 },
});
