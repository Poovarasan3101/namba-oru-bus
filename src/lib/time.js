const IST_TIMEZONE = 'Asia/Kolkata';
/** Normalize Postgres TIME values like "06:55:00" or "6:55" to strict 24-hour "HH:MM". */
export function normalizeTime24(value) {
    if (!value)
        return '';
    const match = value.trim().match(/^(\d{1,2}):(\d{2})/);
    if (!match)
        return value.trim();
    const hours = Math.min(23, Math.max(0, Number(match[1])));
    const minutes = Math.min(59, Math.max(0, Number(match[2])));
    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
}
/** Convert 24-hour "HH:MM" (or "HH:MM:SS") to minutes since midnight (0..1439). */
export function timeToMinutes(time24) {
    const normalized = normalizeTime24(time24);
    if (!normalized || !/^\d{2}:\d{2}$/.test(normalized))
        return Number.NaN;
    const [h, m] = normalized.split(':').map(Number);
    return h * 60 + m;
}
/** Format 24-hour "HH:MM" to 12-hour display (e.g. "6:55 AM", "12:55 PM"). */
export function formatTime12(time24) {
    const normalized = normalizeTime24(time24);
    if (!normalized || !/^\d{2}:\d{2}$/.test(normalized))
        return time24;
    const [h, m] = normalized.split(':').map(Number);
    const period = h >= 12 ? 'PM' : 'AM';
    const hour12 = h % 12 === 0 ? 12 : h % 12;
    return `${hour12}:${String(m).padStart(2, '0')} ${period}`;
}
/** Return current India Standard Time (Asia/Kolkata) hours, minutes, and formatted strings. */
export function getNowIST(referenceDate = new Date()) {
    const parts = new Intl.DateTimeFormat('en-GB', {
        timeZone: IST_TIMEZONE,
        hour12: false,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
    }).formatToParts(referenceDate);
    const get = (type) => parts.find((p) => p.type === type)?.value ?? '00';
    let hours = Number(get('hour'));
    if (hours === 24)
        hours = 0;
    const minutes = Number(get('minute'));
    const time24 = `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
    const dateISO = `${get('year')}-${get('month')}-${get('day')}`;
    return {
        hours,
        minutes,
        totalMinutes: hours * 60 + minutes,
        time24,
        time12: formatTime12(time24),
        dateISO,
    };
}
/** Format duration in minutes into concise text, e.g. "1h 15m" or "45m". */
export function formatDuration(minutes, lang) {
    if (!Number.isFinite(minutes) || minutes < 0)
        return '—';
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    if (lang === 'ta') {
        if (h === 0)
            return `${m} நிமிடம்`;
        if (m === 0)
            return `${h} மணி`;
        return `${h} மணி ${m} நி`;
    }
    if (h === 0)
        return `${m}m`;
    if (m === 0)
        return `${h}h`;
    return `${h}h ${m}m`;
}
/** Format "in X min" / "in Xh Ym" for upcoming departures. */
export function formatCountdown(minutesUntil, lang) {
    if (minutesUntil <= 0) {
        return lang === 'ta' ? 'இப்போது புறப்படுகிறது' : 'Departing now';
    }
    if (minutesUntil < 60) {
        return lang === 'ta' ? `${minutesUntil} நிமிடத்தில்` : `in ${minutesUntil} min`;
    }
    const h = Math.floor(minutesUntil / 60);
    const m = minutesUntil % 60;
    if (lang === 'ta') {
        return m === 0 ? `${h} மணி நேரத்தில்` : `${h} மணி ${m} நிமிடத்தில்`;
    }
    return m === 0 ? `in ${h}h` : `in ${h}h ${m}m`;
}
/** Format YYYY-MM-DD into a human-friendly date string. */
export function formatVerifiedDate(isoDate, lang) {
    if (!isoDate)
        return lang === 'ta' ? 'சரிபார்க்கப்படவில்லை' : 'Not verified yet';
    const match = isoDate.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (!match)
        return isoDate;
    const date = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])));
    return new Intl.DateTimeFormat(lang === 'ta' ? 'ta-IN' : 'en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        timeZone: 'UTC',
    }).format(date);
}
/** Detect any stop whose estimated time is earlier than the previous stop (out of order). */
export function findOutOfOrderStops(stops, departureTime, arrivalTime) {
    const warnings = [];
    if (stops.length === 0)
        return warnings;
    let prevMinutes = departureTime ? timeToMinutes(departureTime) : Number.NaN;
    let prevLabel = 'Departure';
    let prevTime = departureTime ? normalizeTime24(departureTime) : '';
    stops.forEach((stop, index) => {
        const curMin = timeToMinutes(stop.estimated_time);
        const curTime = normalizeTime24(stop.estimated_time);
        if (Number.isFinite(curMin) && Number.isFinite(prevMinutes) && curMin < prevMinutes) {
            warnings.push({
                index,
                stopName: stop.stop_name || `Stop ${index + 1}`,
                currentTime: curTime,
                previousLabel: prevLabel,
                previousTime: prevTime,
            });
        }
        if (Number.isFinite(curMin)) {
            prevMinutes = curMin;
            prevLabel = stop.stop_name || `Stop ${index + 1}`;
            prevTime = curTime;
        }
    });
    if (arrivalTime && Number.isFinite(timeToMinutes(arrivalTime))) {
        const arrMin = timeToMinutes(arrivalTime);
        if (Number.isFinite(prevMinutes) && arrMin < prevMinutes) {
            warnings.push({
                index: stops.length,
                stopName: 'Arrival',
                currentTime: normalizeTime24(arrivalTime),
                previousLabel: prevLabel,
                previousTime: prevTime,
            });
        }
    }
    return warnings;
}
