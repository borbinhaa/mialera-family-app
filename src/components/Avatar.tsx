import { StyleSheet, Text, View } from 'react-native';

import { colors, fonts } from '@/theme/tokens';

export function Avatar({ nome, size = 40 }: { nome: string; size?: number }) {
  return (
    <View style={[styles.av, { width: size, height: size, borderRadius: size / 2 }]}>
      <Text style={[styles.txt, { fontSize: size * 0.4 }]}>{nome.trim().charAt(0).toUpperCase() || '?'}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  av: { backgroundColor: colors.tealSoft, alignItems: 'center', justifyContent: 'center' },
  txt: { fontFamily: fonts.nunito800, color: colors.tealInk },
});
