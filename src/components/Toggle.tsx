import { Pressable, StyleSheet, View } from 'react-native';

import { colors } from '@/theme/tokens';

export function Toggle({ value, onChange, label }: { value: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <Pressable accessibilityRole="switch" accessibilityLabel={label} accessibilityState={{ checked: value }} hitSlop={10} onPress={() => onChange(!value)}>
      <View style={[styles.track, !value && styles.off]}>
        <View style={[styles.knob, value ? styles.right : styles.left]} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  track: { width: 44, height: 26, borderRadius: 13, backgroundColor: colors.green, justifyContent: 'center' },
  off: { backgroundColor: colors.ink18 },
  knob: { width: 20, height: 20, borderRadius: 10, backgroundColor: '#fff', position: 'absolute' },
  right: { right: 3 },
  left: { left: 3 },
});
