import { Redirect } from 'expo-router';

import { useFamilyStore } from '@/store/useFamilyStore';

export default function Index() {
  const done = useFamilyStore((s) => s.onboardingConcluido);
  return <Redirect href={done ? '/(tabs)' : '/boas-vindas'} />;
}
