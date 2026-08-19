export type Coordinates = {
  latitude: number;
  longitude: number;
};

export type Address = {
  id: string;
  street: string;
  complement?: string;
  latitude: number;
  longitude: number;
  createdAt: string;
};

export type TruckStatus = 'idle' | 'en_route' | 'collecting';

export type Truck = {
  id: string;
  name: string;
  plate: string;
  sector: string;
  currentPosition: Coordinates;
  heading: number;
  speedKmh: number;
  status: TruckStatus;
};

export type Route = {
  id: string;
  truckId: string;
  waypoints: Coordinates[];
  currentIndex: number;
};

export type ProximityStatus = 'far' | 'approaching' | 'passed';

export type TrackingSnapshot = {
  truck: Truck;
  route: Route;
  address: Address;
  distanceToAddressMeters: number;
  remainingRouteMeters: number;
  etaMinutes: number;
  proximityStatus: ProximityStatus;
};

export type Unsubscribe = () => void;

/**
 * Contrato isolado do rastreamento. Troque a implementação mock
 * (`services/truckTracking.ts`) por um cliente HTTP/WebSocket real
 * sem alterar as telas.
 */
export interface TruckTrackingService {
  start(address: Address): void;
  stop(): void;
  restart(): void;
  subscribe(listener: (snapshot: TrackingSnapshot) => void): Unsubscribe;
}
