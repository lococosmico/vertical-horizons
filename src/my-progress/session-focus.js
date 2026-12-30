export const SESSION_FOCUS = Object.freeze([
  {
    id: 'max_strength',
    label: 'Force maximale',
    short: 'Efforts très courts et très intenses, avec récupération complète.',
    guidance: 'Quelques mouvements ou quelques secondes à intensité maximale. Peu d’essais, repos long (souvent 2 à 5 minutes) et recherche de qualité à chaque tentative. Exemples : bloc limite, mouvement maximal, suspensions lourdes.'
  },
  {
    id: 'strength_endurance',
    label: 'Force-endurance',
    short: 'Séquences difficiles répétées, avec récupération incomplète.',
    guidance: 'Efforts soutenus d’environ 30 secondes à 3 minutes, à intensité élevée. La pompe apparaît nettement et les repos restent partiels. Exemples : circuits de blocs, intervalles difficiles ou voies courtes répétées.'
  },
  {
    id: 'endurance',
    label: 'Endurance',
    short: 'Escalade soutenue pendant plusieurs minutes, à intensité contrôlée.',
    guidance: 'Voies ou longues séquences généralement de plusieurs minutes, à intensité sous-maximale. La fatigue augmente progressivement ; l’objectif est de maintenir l’effort et de gérer les points de repos.'
  },
  {
    id: 'continuity',
    label: 'Continuité (aérobie)',
    short: 'Volume prolongé à faible intensité, avec peu de pompe.',
    guidance: 'Escalade facile à modérée, en continu ou en longues séries, avec respiration maîtrisée et peu de congestion. Exemples : traversées faciles, voies faciles en volume ou travail ARC.'
  }
]);

export const SESSION_FOCUS_BY_ID = Object.freeze(
  Object.fromEntries(SESSION_FOCUS.map(item => [item.id, item]))
);

export const SESSION_FOCUS_ACTIVITY_TYPES = new Set([
  'sport_climbing',
  'bouldering',
  'indoor_climbing',
  'outdoor_climbing',
  'multipitch',
  'climbing_training',
  'strength_training'
]);

export function isSessionFocusApplicable(activityType) {
  return SESSION_FOCUS_ACTIVITY_TYPES.has(String(activityType || ''));
}

function dateKeyInZone(value, timeZone) {
  const date = value instanceof Date ? value : new Date(value);
  if (!Number.isFinite(date.getTime())) return null;
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).formatToParts(date);
  const fields = Object.fromEntries(parts.map(part => [part.type, part.value]));
  return `${fields.year}-${fields.month}-${fields.day}`;
}

export function calculateSessionFocusStats(
  activities,
  { asOf = new Date(), days = 90, timeZone = 'Europe/Zurich' } = {}
) {
  if (!Array.isArray(activities)) throw new TypeError('Les activités doivent être une liste.');
  if (!Number.isInteger(days) || days < 1 || days > 3660) {
    throw new TypeError('La période doit être comprise entre 1 et 3 660 jours.');
  }

  const endKey = dateKeyInZone(asOf, timeZone);
  if (!endKey) throw new TypeError('La date de référence est invalide.');
  const startDate = new Date(`${endKey}T00:00:00.000Z`);
  startDate.setUTCDate(startDate.getUTCDate() - (days - 1));
  const startKey = startDate.toISOString().slice(0, 10);

  const stats = SESSION_FOCUS.map(focus => ({
    ...focus,
    sessions: 0,
    days: 0,
    minutes: 0,
    _activeDays: new Set()
  }));
  const byId = new Map(stats.map(item => [item.id, item]));

  for (const activity of activities) {
    if (activity?.status !== 'completed') continue;
    const item = byId.get(activity.training_focus);
    if (!item) continue;
    const dateKey = dateKeyInZone(activity.activity_date, timeZone);
    if (!dateKey || dateKey < startKey || dateKey > endKey) continue;

    item.sessions += 1;
    item.minutes += Math.max(0, Number(activity.duration_minutes) || 0);
    item._activeDays.add(dateKey);
  }

  return stats.map(({ _activeDays, ...item }) => ({ ...item, days: _activeDays.size }));
}

export function getAscentOutcome(status, style) {
  if (status === 'attempted') return { key: 'working', label: 'Essai de travail' };
  if (status === 'project') return { key: 'project', label: 'Projet' };
  if (status === 'repeated') return { key: 'repeated', label: 'Répétée' };
  if (style === 'onsight') return { key: 'onsight', label: 'À vue' };
  if (style === 'flash') return { key: 'flash', label: 'Flash' };
  if (status === 'completed' && (!style || style === 'redpoint')) {
    return { key: 'sent', label: 'Enchaînée' };
  }
  if (style === 'top_rope') return { key: 'other', label: 'Moulinette' };
  if (style === 'lead') return { key: 'other', label: 'En tête' };
  if (style === 'boulder') return { key: 'other', label: 'Bloc' };
  return { key: 'other', label: status === 'completed' ? 'Enchaînée' : 'Autre' };
}
