export type Language = 'en' | 'ta';

export interface RouteRecord {
  id: string;
  operator: string;
  route_number: string | null;
  origin: string;
  destination: string;
  direction_label: string | null;
  notes: string | null;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface TripStop {
  id: string;
  trip_id?: string;
  stop_order: number;
  stop_name: string;
  /** Stored strictly in 24-hour HH:MM format (IST) */
  estimated_time: string;
  /** Reserved for future GPS tracking */
  latitude?: number | null;
  longitude?: number | null;
  stop_code?: string | null;
}

export interface TripRecord {
  id: string;
  route_id: string | null;
  operator: string;
  route_number: string | null;
  origin: string;
  destination: string;
  /** Stored strictly in 24-hour HH:MM format (IST) */
  departure_time: string;
  /** Stored strictly in 24-hour HH:MM format (IST) */
  arrival_time: string;
  /** ISO date string YYYY-MM-DD or null */
  last_verified_date: string | null;
  is_active: boolean;
  /** Reserved for future GPS tracking */
  tracking_enabled?: boolean;
  default_vehicle_id?: string | null;
  stops: TripStop[];
  created_at?: string;
  updated_at?: string;
}

export interface SearchMatch {
  trip: TripRecord;
  boardingStop: TripStop;
  alightingStop: TripStop;
  boardingMinutes: number;
  alightingMinutes: number;
  durationMinutes: number;
  isUpcoming: boolean;
  isNextBus: boolean;
  minutesUntil: number;
}

export interface StopTimeWarning {
  index: number;
  stopName: string;
  currentTime: string;
  previousLabel: string;
  previousTime: string;
}
