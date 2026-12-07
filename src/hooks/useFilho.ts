import { useFamilyStore } from '@/store/useFamilyStore';

/** O primeiro filho (o do onboarding) ou o de `id`. */
export function useFilho(id?: string) {
  return useFamilyStore((s) => (id ? s.filhos.find((f) => f.id === id) : s.filhos[0]));
}
