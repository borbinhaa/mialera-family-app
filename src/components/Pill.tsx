import { StyleSheet, Text, View } from 'react-native';

import { colors, fonts, radius } from '@/theme/tokens';

const TONES = {
  green: { bg: colors.greenSoft, fg: colors.greenInk },
  teal: { bg: colors.tealSoft, fg: colors.tealInk },
  sand: { bg: colors.sandBg, fg: colors.sandInk },
} as const;

export function Pill({ label, tone = 'green' }: { label: string; tone?: keyof typeof TONES }) {
  return (
    <View style={[styles.pill, { backgroundColor: TONES[tone].bg }]}>
      <Text style={[styles.text, { color: TONES[tone].fg }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: { borderRadius: radius.chip, paddingHorizontal: 9, paddingVertical: 4, alignSelf: 'flex-start' },
  text: { fontFamily: fonts.inter600, fontSize: 11 },
});
