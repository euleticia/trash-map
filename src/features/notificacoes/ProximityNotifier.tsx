import { useEffect, useRef } from 'react';

import { useTracking } from '../../context/TrackingContext';
import { notifyTruckApproaching } from '../../services/notifications';
import { TRACKING_CONSTANTS } from '../../services/truckTracking';

export function ProximityNotifier() {
  const { snapshot, runId } = useTracking();
  const notifiedForRun = useRef(false);

  useEffect(() => {
    notifiedForRun.current = false;
  }, [runId]);

  useEffect(() => {
    if (!snapshot || notifiedForRun.current) {
      return;
    }

    const shouldNotify =
      snapshot.proximityStatus === 'approaching' &&
      snapshot.etaMinutes <= TRACKING_CONSTANTS.notifyThresholdMinutes;

    if (!shouldNotify) {
      return;
    }

    notifiedForRun.current = true;
    void notifyTruckApproaching(snapshot.etaMinutes, snapshot.address.street);
  }, [snapshot]);

  return null;
}
