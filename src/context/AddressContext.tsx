import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { clearAddress, loadAddress, saveAddress } from '../services/addressStorage';
import type { Address } from '../types/entities';

type AddressContextValue = {
  address: Address | null;
  loading: boolean;
  save: (input: Omit<Address, 'id' | 'createdAt'> & { id?: string }) => Promise<Address>;
  remove: () => Promise<void>;
};

const AddressContext = createContext<AddressContextValue | undefined>(undefined);

export function AddressProvider({ children }: { children: ReactNode }) {
  const [address, setAddress] = useState<Address | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    void (async () => {
      try {
        const stored = await loadAddress();
        if (!cancelled) {
          setAddress(stored);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  const save = useCallback(
    async (input: Omit<Address, 'id' | 'createdAt'> & { id?: string }) => {
      const next: Address = {
        id: input.id ?? `addr-${Date.now()}`,
        street: input.street.trim(),
        complement: input.complement?.trim() || undefined,
        latitude: input.latitude,
        longitude: input.longitude,
        createdAt: new Date().toISOString(),
      };
      await saveAddress(next);
      setAddress(next);
      return next;
    },
    [],
  );

  const remove = useCallback(async () => {
    await clearAddress();
    setAddress(null);
  }, []);

  const value = useMemo(
    () => ({ address, loading, save, remove }),
    [address, loading, save, remove],
  );

  return <AddressContext.Provider value={value}>{children}</AddressContext.Provider>;
}

export function useAddress(): AddressContextValue {
  const ctx = useContext(AddressContext);
  if (!ctx) {
    throw new Error('useAddress deve ser usado dentro de AddressProvider');
  }
  return ctx;
}
