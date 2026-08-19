import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

import { truckTrackingService } from '../services/truckTracking';
import type { TrackingSnapshot } from '../types/entities';
import { useAddress } from './AddressContext';

type TrackingContextValue = {
  snapshot: TrackingSnapshot | null;
  runId: number;
  restart: () => void;
};

const TrackingContext = createContext<TrackingContextValue | undefined>(undefined);

export function TrackingProvider({ children }: { children: ReactNode }) {
  const { address } = useAddress();
  const [snapshot, setSnapshot] = useState<TrackingSnapshot | null>(null);
  const [runId, setRunId] = useState(0);

  useEffect(() => {
    if (!address) {
      truckTrackingService.stop();
      setSnapshot(null);
      return;
    }

    truckTrackingService.start(address);
    setRunId((current) => current + 1);
    const unsubscribe = truckTrackingService.subscribe(setSnapshot);

    return () => {
      unsubscribe();
      truckTrackingService.stop();
    };
  }, [address]);

  const restart = useCallback(() => {
    truckTrackingService.restart();
    setRunId((current) => current + 1);
  }, []);

  const value = useMemo(
    () => ({ snapshot, runId, restart }),
    [snapshot, runId, restart],
  );

  return <TrackingContext.Provider value={value}>{children}</TrackingContext.Provider>;
}

export function useTracking(): TrackingContextValue {
  const ctx = useContext(TrackingContext);
  if (!ctx) {
    throw new Error('useTracking deve ser usado dentro de TrackingProvider');
  }
  return ctx;
}
