import { timeToMinutes } from './time';
/** Return unique stop names across all active trips, preserving first-seen travel order. */
export function getAllStopNames(trips) {
    const seen = new Map();
    for (const trip of trips) {
        if (!trip.is_active)
            continue;
        const sorted = [...trip.stops].sort((a, b) => a.stop_order - b.stop_order);
        for (const stop of sorted) {
            const clean = stop.stop_name.trim();
            if (!clean)
                continue;
            const key = clean.toLowerCase();
            if (!seen.has(key))
                seen.set(key, clean);
        }
    }
    return Array.from(seen.values());
}
/**
 * Find all trips travelling strictly from `fromStop` -> `toStop` in the direction of travel
 * (boarding index < alighting index). Sorted with the next upcoming bus FIRST,
 * followed by the rest of today's upcoming trips, and then earlier trips in order.
 */
export function searchTrips(trips, fromStop, toStop, nowTotalMinutes) {
    const fromKey = fromStop.trim().toLowerCase();
    const toKey = toStop.trim().toLowerCase();
    if (!fromKey || !toKey || fromKey === toKey)
        return [];
    const matches = [];
    for (const trip of trips) {
        if (!trip.is_active)
            continue;
        const orderedStops = [...trip.stops].sort((a, b) => a.stop_order - b.stop_order);
        // Find a valid boarding stop before a valid alighting stop along travel direction.
        let boardingIdx = -1;
        let alightingIdx = -1;
        for (let i = 0; i < orderedStops.length; i++) {
            const nameKey = orderedStops[i].stop_name.trim().toLowerCase();
            if (boardingIdx === -1 && nameKey === fromKey) {
                boardingIdx = i;
                continue;
            }
            if (boardingIdx !== -1 && nameKey === toKey) {
                alightingIdx = i;
                break;
            }
        }
        if (boardingIdx === -1 || alightingIdx === -1 || boardingIdx >= alightingIdx) {
            continue;
        }
        const boardingStop = orderedStops[boardingIdx];
        const alightingStop = orderedStops[alightingIdx];
        const boardingMinutes = timeToMinutes(boardingStop.estimated_time);
        const alightingMinutes = timeToMinutes(alightingStop.estimated_time);
        const durationMinutes = Number.isFinite(boardingMinutes) && Number.isFinite(alightingMinutes)
            ? alightingMinutes >= boardingMinutes
                ? alightingMinutes - boardingMinutes
                : alightingMinutes + 1440 - boardingMinutes
            : Number.NaN;
        const isUpcoming = Number.isFinite(boardingMinutes) && boardingMinutes >= nowTotalMinutes;
        const minutesUntil = isUpcoming ? boardingMinutes - nowTotalMinutes : boardingMinutes - nowTotalMinutes;
        matches.push({
            trip,
            boardingStop,
            alightingStop,
            boardingMinutes,
            alightingMinutes,
            durationMinutes,
            isUpcoming,
            isNextBus: false,
            minutesUntil,
        });
    }
    // Split upcoming vs earlier; both ordered chronologically by boarding time
    const upcoming = matches
        .filter((m) => m.isUpcoming)
        .sort((a, b) => a.boardingMinutes - b.boardingMinutes);
    const earlier = matches
        .filter((m) => !m.isUpcoming)
        .sort((a, b) => a.boardingMinutes - b.boardingMinutes);
    if (upcoming.length > 0) {
        upcoming[0].isNextBus = true;
    }
    return [...upcoming, ...earlier];
}
