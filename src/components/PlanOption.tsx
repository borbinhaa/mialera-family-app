import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { colors, radius } from '@/theme/tokens';

export function PlanOption({ selected, onPress, children, testID }: { selected: boolean; onPress: () => void; children: ReactNode; testID?: string }) {
  return (
    <Pressable testID={testID} accessibilityRole="radio" accessibilityState={{ selected }} onPress={onPress} style={[styles.card, selected && styles.on]}>
      <View style={[styles.radio, selected && styles.radioOn]} />
      <View style={{ flex: 1, gap: 2 }}>{children}</View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: radius.cardInner, borderWidth: 1, borderColor: colors.ink12, backgroundColor: colors.bgCard, padding: 14, flexDirection: 'row', alignItems: 'center', gap: 12 },
  on: { borderWidth: 1.5, borderColor: colors.green, backgroundColor: colors.greenSoft },
  radio: { width: 20, height: 20, borderRadius: 10, borderWidth: 1.5, borderColor: colors.ink14 },
  radioOn: { borderWidth: 6, borderColor: colors.green, backgroundColor: '#fff' },
});
