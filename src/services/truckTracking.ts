import type {
  Address,
  Coordinates,
  Route,
  TrackingSnapshot,
  Truck,
  TruckTrackingService,
  Unsubscribe,
} from '../types/entities';
import { bearingDegrees, haversineMeters, interpolate, offsetMeters } from '../utils/geo';

/**
 * Constantes da simulação. Velocidade média assume coleta urbana.
 * O tick emite uma nova coordenada a cada poucos segundos — o mesmo
 * contrato que um backend real usaria via polling ou websocket.
 */
export const TRACKING_CONSTANTS = {
  /** Velocidade média assumida da coleta urbana (também move o mock). */
  averageSpeedKmh: 50,
  tickMs: 1500,
  farThresholdMinutes: 4,
  approachingMinutes: 4,
  notifyThresholdMinutes: 3,
} as const;

type DemoRoute = {
  waypoints: Coordinates[];
  passIndex: number;
};

function buildDemoRoute(origin: Coordinates): DemoRoute {
  const offsets: Array<[number, number]> = [
    [-4200, -2600],
    [-3400, -2000],
    [-2600, -1400],
    [-1900, -900],
    [-1300, -520],
    [-800, -280],
    [-320, -90],
    [0, 0],
    [220, 70],
    [620, 220],
    [1100, 340],
    [1650, 260],
    [2200, 80],
  ];

  return {
    waypoints: offsets.map(([north, east]) => offsetMeters(origin, north, east)),
    passIndex: 7,
  };
}

class MockTruckTrackingService implements TruckTrackingService {
  private listeners = new Set<(snapshot: TrackingSnapshot) => void>();
  private timer: ReturnType<typeof setInterval> | null = null;
  private address: Address | null = null;
  private truck: Truck | null = null;
  private route: Route | null = null;
  private passIndex = 0;
  private hasPassed = false;
  private distanceTraveledOnSegment = 0;

  start(address: Address): void {
    this.stopTimer();
    this.address = address;
    this.hasPassed = false;
    this.distanceTraveledOnSegment = 0;

    const { waypoints, passIndex } = buildDemoRoute({
      latitude: address.latitude,
      longitude: address.longitude,
    });
    this.passIndex = passIndex;

    const start = waypoints[0];
    this.truck = {
      id: 'truck-zona-sul-01',
      name: 'Caminhão 04',
      plate: 'ABC1D23',
      sector: 'Setor Sul',
      currentPosition: start,
      heading: bearingDegrees(waypoints[0], waypoints[1]),
      speedKmh: TRACKING_CONSTANTS.averageSpeedKmh,
      status: 'en_route',
    };
    this.route = {
      id: `route-${address.id}`,
      truckId: this.truck.id,
      waypoints,
      currentIndex: 0,
    };

    this.emit();
    this.timer = setInterval(() => this.tick(), TRACKING_CONSTANTS.tickMs);
  }

  restart(): void {
    if (this.address) {
      this.start(this.address);
    }
  }

  stop(): void {
    this.stopTimer();
  }

  subscribe(listener: (snapshot: TrackingSnapshot) => void): Unsubscribe {
    this.listeners.add(listener);
    const current = this.snapshot();
    if (current) {
      listener(current);
    }
    return () => {
      this.listeners.delete(listener);
    };
  }

  private stopTimer(): void {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  private tick(): void {
    if (!this.truck || !this.route) {
      return;
    }

    const { waypoints } = this.route;
    if (this.route.currentIndex >= waypoints.length - 1) {
      this.truck = { ...this.truck, status: 'idle', speedKmh: 0 };
      this.hasPassed = true;
      this.emit();
      this.stopTimer();
      return;
    }

    const stepMeters =
      (this.truck.speedKmh * 1000 * TRACKING_CONSTANTS.tickMs) / 3_600_000;

    let remaining = stepMeters;
    let index = this.route.currentIndex;
    let traveled = this.distanceTraveledOnSegment;
    let position = this.truck.currentPosition;

    while (remaining > 0 && index < waypoints.length - 1) {
      const from = waypoints[index];
      const to = waypoints[index + 1];
      const segmentLength = Math.max(haversineMeters(from, to), 0.01);
      const left = segmentLength - traveled;

      if (remaining < left) {
        traveled += remaining;
        position = interpolate(from, to, traveled / segmentLength);
        remaining = 0;
      } else {
        remaining -= left;
        traveled = 0;
        index += 1;
        position = to;
      }
    }

    this.distanceTraveledOnSegment = traveled;
    this.route = { ...this.route, currentIndex: index };

    if (index >= this.passIndex) {
      this.hasPassed = true;
    }

    const headingTo = waypoints[Math.min(index + 1, waypoints.length - 1)];
    const headingFrom = waypoints[Math.min(index, waypoints.length - 2)];

    this.truck = {
      ...this.truck,
      currentPosition: position,
      heading: bearingDegrees(headingFrom, headingTo),
      status: this.hasPassed && index > this.passIndex ? 'collecting' : 'en_route',
    };

    this.emit();
  }

  private remainingMetersToPass(): number {
    if (!this.route || !this.truck) {
      return 0;
    }
    if (this.hasPassed && this.route.currentIndex >= this.passIndex) {
      return 0;
    }

    const { waypoints, currentIndex } = this.route;
    const nextIndex = Math.min(currentIndex + 1, waypoints.length - 1);
    let total = haversineMeters(this.truck.currentPosition, waypoints[nextIndex]);

    for (let i = nextIndex; i < this.passIndex; i += 1) {
      total += haversineMeters(waypoints[i], waypoints[i + 1]);
    }

    return total;
  }

  private snapshot(): TrackingSnapshot | null {
    if (!this.truck || !this.route || !this.address) {
      return null;
    }

    const distanceToAddressMeters = haversineMeters(this.truck.currentPosition, {
      latitude: this.address.latitude,
      longitude: this.address.longitude,
    });
    const remainingRouteMeters = this.remainingMetersToPass();
    const metersPerMinute = (TRACKING_CONSTANTS.averageSpeedKmh * 1000) / 60;
    const etaMinutes = remainingRouteMeters <= 0 ? 0 : remainingRouteMeters / metersPerMinute;

    let proximityStatus: TrackingSnapshot['proximityStatus'] = 'far';
    if (this.hasPassed && this.route.currentIndex >= this.passIndex) {
      proximityStatus = 'passed';
    } else if (etaMinutes <= TRACKING_CONSTANTS.approachingMinutes) {
      proximityStatus = 'approaching';
    }

    return {
      truck: this.truck,
      route: this.route,
      address: this.address,
      distanceToAddressMeters,
      remainingRouteMeters,
      etaMinutes,
      proximityStatus,
    };
  }

  private emit(): void {
    const snap = this.snapshot();
    if (!snap) {
      return;
    }
    this.listeners.forEach((listener) => listener(snap));
  }
}

/** Singleton mock. Substitua por um cliente real mantendo `TruckTrackingService`. */
export const truckTrackingService: TruckTrackingService = new MockTruckTrackingService();
