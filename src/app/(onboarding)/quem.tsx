import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { PrimaryButton } from '@/components/Buttons';
import { Card } from '@/components/Card';
import { Chip } from '@/components/Chip';
import { ObHeader } from '@/components/ObHeader';
import { Stepper } from '@/components/Stepper';
import { Screen } from '@/components/Screen';
import { H1, Label, Muted } from '@/components/Text';
import { ajustarIdade } from '@/lib/projecao';
import type { Plataforma } from '@/lib/types';
import { useFamilyStore } from '@/store/useFamilyStore';
import { colors, fonts, radius } from '@/theme/tokens';

const PLATAFORMAS: Plataforma[] = ['ios', 'android'];

export default function Quem() {
  const { t } = useTranslation();
  const rascunho = useFamilyStore((s) => s.rascunho);
  const setRascunho = useFamilyStore((s) => s.setRascunho);
  const [tentou, setTentou] = useState(false);
  const nomeOk = rascunho.nome.trim().length > 0;

  const seguir = () => {
    setTentou(true);
    if (nomeOk) router.push('/uso');
  };

  return (
    <Screen bg="flat" header={<ObHeader progress={0.12} />} footer={<PrimaryButton testID="ob-quem-continuar" label={t('common.continuar')} onPress={seguir} />}>
      <H1>{t('onboarding.filho.titulo')}</H1>
      <View style={styles.field}>
        <Label>{t('onboarding.filho.nome')}</Label>
        <TextInput
          testID="ob-nome"
          value={rascunho.nome}
          onChangeText={(nome) => setRascunho({ nome })}
          placeholder={t('onboarding.filho.nomePlaceholder')}
          placeholderTextColor={colors.ink38}
          autoCapitalize="words"
          autoCorrect={false}
          returnKeyType="done"
          maxLength={30}
          style={[styles.input, tentou && !nomeOk && styles.inputErr]}
          accessibilityLabel={t('onboarding.filho.nome')}
        />
        {tentou && !nomeOk && <Muted style={styles.err}>{t('onboarding.filho.nomeErro')}</Muted>}
      </View>
      <View style={styles.field}>
        <Label>{t('onboarding.filho.idade')}</Label>
        <Card style={styles.idade}>
          <Stepper
            grande
            passo={1}
            texto={t('common.anos', { count: rascunho.idade })}
            onChange={(d) => setRascunho({ idade: ajustarIdade(rascunho.idade, d) })}
            labelMenos={t('onboarding.filho.idadeMenos')}
            labelMais={t('onboarding.filho.idadeMais')}
          />
        </Card>
      </View>
      <View style={styles.field}>
        <Label>{t('onboarding.filho.celular')}</Label>
        <View style={styles.chips}>
          {PLATAFORMAS.map((p) => (
            <Chip key={p} label={t(`common.plataformas.${p}`)} selected={rascunho.plataforma === p} onPress={() => setRascunho({ plataforma: p })} />
          ))}
        </View>
      </View>
      <Muted>{t('onboarding.filho.nota')}</Muted>
    </Screen>
  );
}

const styles = StyleSheet.create({
  field: { gap: 8 },
  idade: { paddingVertical: 10, paddingHorizontal: 12 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  input: { height: 50, borderRadius: radius.cardInner, borderWidth: 1, borderColor: colors.ink12, backgroundColor: colors.bgCard, paddingHorizontal: 14, fontFamily: fonts.inter500, fontSize: 15, color: colors.ink },
  inputErr: { borderColor: colors.sandText },
  err: { color: colors.sandInk, fontSize: 13 },
});
