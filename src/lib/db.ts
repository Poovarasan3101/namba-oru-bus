import { supabase } from './supabase';
import { normalizeTime24, timeToMinutes } from './time';
import type { RouteRecord, TripRecord, TripStop } from '../types';

function requireClient() {
  if (!supabase) {
    throw new Error('Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env.');
  }
  return supabase;
}

export async function fetchAllData(): Promise<{ routes: RouteRecord[]; trips: TripRecord[] }> {
  const client = requireClient();

  const [routesRes, tripsRes, stopsRes] = await Promise.all([
    client.from('routes').select('*').order('operator').order('route_number', { nullsFirst: false }),
    client.from('trips').select('*').order('departure_time', { ascending: true }),
    client.from('trip_stops').select('*').order('stop_order', { ascending: true }),
  ]);

  if (routesRes.error) throw routesRes.error;
  if (tripsRes.error) throw tripsRes.error;
  if (stopsRes.error) throw stopsRes.error;

  const stopsByTrip = new Map<string, TripStop[]>();
  for (const raw of stopsRes.data ?? []) {
    const tripId = String(raw.trip_id);
    const list = stopsByTrip.get(tripId) ?? [];
    list.push({
      id: String(raw.id),
      trip_id: tripId,
      stop_order: Number(raw.stop_order),
      stop_name: String(raw.stop_name),
      estimated_time: normalizeTime24(raw.estimated_time),
      latitude: raw.latitude ?? null,
      longitude: raw.longitude ?? null,
      stop_code: raw.stop_code ?? null,
    });
    stopsByTrip.set(tripId, list);
  }

  const trips: TripRecord[] = (tripsRes.data ?? []).map((raw) => {
    const id = String(raw.id);
    const stops = (stopsByTrip.get(id) ?? []).sort((a, b) => a.stop_order - b.stop_order);
    return {
      id,
      route_id: raw.route_id ?? null,
      operator: String(raw.operator),
      route_number: raw.route_number ? String(raw.route_number) : null,
      origin: String(raw.origin),
      destination: String(raw.destination),
      departure_time: normalizeTime24(raw.departure_time),
      arrival_time: normalizeTime24(raw.arrival_time),
      last_verified_date: raw.last_verified_date ?? null,
      is_active: Boolean(raw.is_active),
      tracking_enabled: Boolean(raw.tracking_enabled),
      default_vehicle_id: raw.default_vehicle_id ?? null,
      stops,
      created_at: raw.created_at,
      updated_at: raw.updated_at,
    };
  });

  trips.sort((a, b) => timeToMinutes(a.departure_time) - timeToMinutes(b.departure_time));

  const routes: RouteRecord[] = (routesRes.data ?? []).map((raw) => ({
    id: String(raw.id),
    operator: String(raw.operator),
    route_number: raw.route_number ? String(raw.route_number) : null,
    origin: String(raw.origin),
    destination: String(raw.destination),
    direction_label: raw.direction_label ?? null,
    notes: raw.notes ?? null,
    is_active: Boolean(raw.is_active),
    created_at: raw.created_at,
    updated_at: raw.updated_at,
  }));

  return { routes, trips };
}

export function subscribeToScheduleChanges(onChange: () => void): () => void {
  if (!supabase) return () => {};
  const channel = supabase
    .channel('namba-oru-bus-schedule')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'routes' }, onChange)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'trips' }, onChange)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'trip_stops' }, onChange)
    .subscribe();

  return () => {
    void supabase?.removeChannel(channel);
  };
}

/** Checks server-side admin table membership for the signed-in user (protected by RLS). */
export async function checkIsAdmin(): Promise<boolean> {
  const client = requireClient();
  const { data: userData, error: userErr } = await client.auth.getUser();
  if (userErr || !userData.user) return false;
  const { data, error } = await client
    .from('admin_users')
    .select('user_id')
    .eq('user_id', userData.user.id)
    .maybeSingle();
  if (error) {
    console.warn('Admin check failed:', error.message);
    return false;
  }
  return Boolean(data);
}

export interface SaveRoutePayload {
  id?: string;
  operator: string;
  route_number: string | null;
  origin: string;
  destination: string;
  direction_label: string | null;
  notes: string | null;
}

export async function saveRoute(payload: SaveRoutePayload): Promise<void> {
  const client = requireClient();
  const row = {
    operator: payload.operator.trim(),
    route_number: payload.route_number?.trim() || null,
    origin: payload.origin.trim(),
    destination: payload.destination.trim(),
    direction_label: payload.direction_label?.trim() || null,
    notes: payload.notes?.trim() || null,
  };

  if (payload.id) {
    const { error } = await client.from('routes').update(row).eq('id', payload.id);
    if (error) throw error;
  } else {
    const { error } = await client.from('routes').insert(row);
    if (error) throw error;
  }
}

export async function deleteRoute(id: string): Promise<void> {
  const client = requireClient();
  const { error } = await client.from('routes').delete().eq('id', id);
  if (error) throw error;
}

export interface SaveTripPayload {
  id?: string;
  route_id: string | null;
  operator: string;
  route_number: string | null;
  origin: string;
  destination: string;
  departure_time: string;
  arrival_time: string;
  last_verified_date: string | null;
  stops: Array<{
    stop_name: string;
    estimated_time: string;
    latitude?: number | null;
    longitude?: number | null;
    stop_code?: string | null;
  }>;
}

export async function saveTrip(payload: SaveTripPayload): Promise<string> {
  const client = requireClient();
  const tripRow = {
    route_id: payload.route_id || null,
    operator: payload.operator.trim(),
    route_number: payload.route_number?.trim() || null,
    origin: payload.origin.trim(),
    destination: payload.destination.trim(),
    departure_time: normalizeTime24(payload.departure_time),
    arrival_time: normalizeTime24(payload.arrival_time),
    last_verified_date: payload.last_verified_date?.trim() || null,
  };

  let tripId = payload.id;

  if (tripId) {
    const { error } = await client.from('trips').update(tripRow).eq('id', tripId);
    if (error) throw error;
  } else {
    const { data, error } = await client.from('trips').insert(tripRow).select('id').single();
    if (error) throw error;
    tripId = String(data.id);
  }

  // Replace stops atomically in order while preserving optional GPS coordinates
  const { error: delErr } = await client.from('trip_stops').delete().eq('trip_id', tripId);
  if (delErr) throw delErr;

  const cleanStops = payload.stops
    .map((s) => ({
      stop_name: s.stop_name.trim(),
      estimated_time: normalizeTime24(s.estimated_time),
      latitude: typeof s.latitude === 'number' && Number.isFinite(s.latitude) ? s.latitude : null,
      longitude: typeof s.longitude === 'number' && Number.isFinite(s.longitude) ? s.longitude : null,
      stop_code: s.stop_code?.trim() || null,
    }))
    .filter((s) => s.stop_name.length > 0 && /^\d{2}:\d{2}$/.test(s.estimated_time));

  if (cleanStops.length > 0) {
    const stopRows = cleanStops.map((s, idx) => ({
      trip_id: tripId,
      stop_order: idx,
      stop_name: s.stop_name,
      estimated_time: s.estimated_time,
      latitude: s.latitude,
      longitude: s.longitude,
      stop_code: s.stop_code,
    }));
    const { error: insErr } = await client.from('trip_stops').insert(stopRows);
    if (insErr) throw insErr;
  }

  return tripId;
}

export async function deleteTrip(id: string): Promise<void> {
  const client = requireClient();
  const { error } = await client.from('trips').delete().eq('id', id);
  if (error) throw error;
}
