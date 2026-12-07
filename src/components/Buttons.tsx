import { Pressable, StyleSheet, Text } from 'react-native';

import { colors, ctaShadow, fonts, radius } from '@/theme/tokens';

type PrimaryProps = { label: string; onPress?: () => void; disabled?: boolean; small?: boolean; tone?: 'green' | 'dark' | 'black'; testID?: string };

export function PrimaryButton({ label, onPress, disabled, small, tone = 'green', testID }: PrimaryProps) {
  const height = small ? 40 : 52;
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.primary,
        { height, borderRadius: height / 2 },
        !small && tone === 'green' && !disabled && ctaShadow,
        tone === 'dark' && { backgroundColor: colors.darkSession },
        tone === 'black' && { backgroundColor: '#111' },
        disabled && styles.disabled,
        pressed && !disabled && styles.pressed,
      ]}>
      <Text style={[styles.primaryLabel, small && styles.smallLabel, disabled && styles.disabledLabel]} numberOfLines={1}>
        {label}
      </Text>
    </Pressable>
  );
}

type GhostProps = { label: string; onPress?: () => void; outlined?: boolean; tone?: 'muted' | 'green' | 'ink'; testID?: string };

export function GhostButton({ label, onPress, outlined, tone = 'muted', testID }: GhostProps) {
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.ghost, outlined && styles.outlined, tone === 'green' && outlined && styles.greenOutline, pressed && styles.pressed]}>
      <Text style={[styles.ghostLabel, tone === 'green' && { color: colors.greenInk }, tone === 'ink' && { color: colors.ink }]} numberOfLines={1}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  primary: { backgroundColor: colors.green, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16 },
  primaryLabel: { fontFamily: fonts.nunito700, fontSize: 15, color: '#fff' },
  smallLabel: { fontSize: 13.5 },
  disabled: { backgroundColor: colors.ink12 },
  disabledLabel: { color: colors.ink40 },
  ghost: { minHeight: 44, alignItems: 'center', justifyContent: 'center', borderRadius: radius.button, paddingHorizontal: 14 },
  outlined: { borderWidth: 1, borderColor: colors.ink12, backgroundColor: colors.bgCard },
  greenOutline: { borderColor: colors.greenBorder, backgroundColor: colors.greenSoft },
  ghostLabel: { fontFamily: fonts.inter600, fontSize: 13, color: colors.ink60 },
  pressed: { opacity: 0.8 },
});
