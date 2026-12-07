import { useEffect, useState } from 'react';

import { useFamilyStore } from '@/store/useFamilyStore';

/** A store persiste no AsyncStorage: só decide a rota depois de ler o disco. */
export function useHydrated(): boolean {
  const [ok, setOk] = useState(() => useFamilyStore.persist.hasHydrated());
  useEffect(() => {
    if (ok) return;
    const off = useFamilyStore.persist.onFinishHydration(() => setOk(true));
    if (useFamilyStore.persist.hasHydrated()) setOk(true);
    return off;
  }, [ok]);
  return ok;
}
