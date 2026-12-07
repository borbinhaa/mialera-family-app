import { Pressable, StyleSheet, Text } from 'react-native';

import { colors, fonts, radius } from '@/theme/tokens';

export function Chip({ label, selected, onPress }: { label: string; selected?: boolean; onPress?: () => void }) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ selected: !!selected }}
      onPress={onPress}
      hitSlop={6}
      style={({ pressed }) => [styles.chip, selected && styles.on, pressed && { opacity: 0.8 }]}>
      <Text style={[styles.label, selected && styles.labelOn]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: { height: 38, borderRadius: radius.chip, borderWidth: 1, borderColor: colors.ink12, paddingHorizontal: 15, justifyContent: 'center', backgroundColor: colors.bgCard },
  on: { backgroundColor: colors.greenSoft, borderColor: colors.greenBorder },
  label: { fontFamily: fonts.inter500, fontSize: 13, color: colors.ink60 },
  labelOn: { fontFamily: fonts.inter600, color: colors.greenInk },
});
