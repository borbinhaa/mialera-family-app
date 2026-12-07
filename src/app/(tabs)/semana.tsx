import { useTranslation } from 'react-i18next';

import { Bento } from '@/components/Bento';
import { Card } from '@/components/Card';
import { Screen } from '@/components/Screen';
import { H1, Muted } from '@/components/Text';
import { useFamilyStore } from '@/store/useFamilyStore';

/**
 * O resumo semanal depende do que o celular do filho consegue enviar (no
 * iPhone, ainda em teste técnico). Até lá, a aba mostra só o estado honesto.
 */
export default function Semana() {
  const { t } = useTranslation();
  const filho = useFamilyStore((s) => s.filhos[0]);
  const nome = filho?.nome ?? '';
  return (
    <Screen edges={['top']}>
      <H1>{t('semana.titulo')}</H1>
      <Card style={{ alignItems: 'center', gap: 10 }}>
        <Bento pose="cozy" size={96} />
        <Muted style={{ textAlign: 'center' }}>{filho?.pareadoEm ? t('semana.vazio', { nome }) : t('semana.naoLigado', { nome })}</Muted>
      </Card>
    </Screen>
  );
}
