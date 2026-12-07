import { StyleSheet, View } from 'react-native';

import { colors } from '@/theme/tokens';

/** `tone="sand"`: limite atingido. Nada de vermelho (STYLEGUIDE). */
export function ProgressBar({ value, tone = 'green', height = 7 }: { value: number; tone?: 'green' | 'sand'; height?: number }) {
  const pct = Math.max(0, Math.min(1, value)) * 100;
  return (
    <View style={[styles.track, { height, borderRadius: height / 2 }]} accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: 100, now: Math.round(pct) }}>
      <View style={[styles.fill, { width: `${pct}%`, borderRadius: height / 2 }, tone === 'sand' && { backgroundColor: colors.sandBar }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  track: { backgroundColor: colors.ink07, overflow: 'hidden' },
  fill: { height: '100%', backgroundColor: colors.green },
});
