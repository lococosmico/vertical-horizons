const ZURICH = 'Europe/Zurich';
const partsAt = date => Object.fromEntries(new Intl.DateTimeFormat('en-CA', {
  timeZone: ZURICH, year: 'numeric', month: '2-digit', day: '2-digit',
  hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
}).formatToParts(date).filter(part => part.type !== 'literal').map(part => [part.type, part.value]));

export function zurichDateInput(date = new Date()) {
  const parts = partsAt(date);
  return `${parts.year}-${parts.month}-${parts.day}`;
}

export function zurichDateTimeInput(date = new Date()) {
  const parts = partsAt(date);
  return `${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}`;
}

export function zurichDateParts(date) { return partsAt(date); }
export function zurichCalendarMonth(date = new Date()) {
  const parts = partsAt(date);
  return new Date(Date.UTC(+parts.year, +parts.month - 1, 1));
}

export class ZurichDateTimeError extends Error {
  constructor(code) {
    super(code === 'ZURICH_NONEXISTENT_TIME' ? 'Cette heure locale n’existe pas en raison du passage à l’heure d’été.' : 'Cette heure locale est ambiguë en raison du passage à l’heure d’hiver. Choisissez une autre heure.');
    this.name = 'ZurichDateTimeError';
    this.code = code;
  }
}

export function toZurichIso(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(String(value));
  if (!match) throw new TypeError('Invalid Zurich local date and time');
  const [year, month, day, hour, minute] = match.slice(1).map(Number);
  const wall = Date.UTC(year, month - 1, day, hour, minute);
  const check = new Date(wall);
  if (check.getUTCFullYear() !== year || check.getUTCMonth() + 1 !== month || check.getUTCDate() !== day || hour > 23 || minute > 59) throw new TypeError('Invalid Zurich local date and time');

  const offsets = new Set();
  for (let delta = -36; delta <= 36; delta += 3) {
    const instant = new Date(wall + delta * 60 * 60 * 1000);
    const p = partsAt(instant);
    offsets.add(Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute) - instant.getTime());
  }
  const candidates = [...offsets].map(offset => wall - offset).filter(instant => {
    const p = partsAt(new Date(instant));
    return +p.year === year && +p.month === month && +p.day === day && +p.hour === hour && +p.minute === minute;
  });
  if (!candidates.length) throw new ZurichDateTimeError('ZURICH_NONEXISTENT_TIME');
  if (candidates.length > 1) throw new ZurichDateTimeError('ZURICH_AMBIGUOUS_TIME');
  return new Date(candidates[0]).toISOString();
}

export function zurichEndLocal(dateValue, timeValue, durationMinutes) {
  const dateMatch = /^(\\d{4})-(\\d{2})-(\\d{2})$/.exec(String(dateValue || ''));
  const timeMatch = /^(\\d{2}):(\\d{2})$/.exec(String(timeValue || ''));
  const duration = Number(durationMinutes);
  if (!dateMatch || !timeMatch || !Number.isInteger(duration) || duration <= 0 || duration > 1440) {
    throw new TypeError('Invalid Zurich local session date, time or duration');
  }
  const [year, month, day] = dateMatch.slice(1).map(Number);
  const [hour, minute] = timeMatch.slice(1).map(Number);
  const start = new Date(Date.UTC(year, month - 1, day, hour, minute));
  if (start.getUTCFullYear() !== year || start.getUTCMonth() + 1 !== month || start.getUTCDate() !== day || hour > 23 || minute > 59) {
    throw new TypeError('Invalid Zurich local session date or time');
  }
  const end = new Date(start.getTime() + duration * 60 * 1000);
  const pad = value => String(value).padStart(2, '0');
  return {
    local: end.getUTCFullYear() + '-' + pad(end.getUTCMonth() + 1) + '-' + pad(end.getUTCDate()) + 'T' + pad(end.getUTCHours()) + ':' + pad(end.getUTCMinutes()),
    time: pad(end.getUTCHours()) + ':' + pad(end.getUTCMinutes()),
  };
}
