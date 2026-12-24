export const CLIMBING_ACTIVITY_TYPES = new Set([
  'sport_climbing',
  'bouldering',
  'indoor_climbing',
  'outdoor_climbing',
  'multipitch',
  'climbing_training'
]);

const DISCIPLINES = new Set(['sport', 'boulder', 'trad', 'multipitch', 'indoor', 'other']);
const STATUSES = new Set(['project', 'attempted', 'completed', 'repeated']);
const STYLES = new Set(['', 'onsight', 'flash', 'redpoint', 'top_rope', 'lead', 'boulder', 'other']);

export function defaultAscentDiscipline(activityType) {
  return ({
    bouldering: 'boulder',
    indoor_climbing: 'indoor',
    multipitch: 'multipitch',
    sport_climbing: 'sport',
    outdoor_climbing: 'sport',
    climbing_training: 'sport'
  })[activityType] || 'sport';
}

export function buildActivityAscentPayload(entries, { climbedOn, crag = null } = {}) {
  if (!Array.isArray(entries)) throw new TypeError('La liste des voies est invalide.');
  const date = String(climbedOn || '');
  const dateParts = date.split('-').map(Number);
  const dateCheck = dateParts.length === 3 ? new Date(Date.UTC(dateParts[0], dateParts[1] - 1, dateParts[2])) : null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !dateCheck || dateCheck.toISOString().slice(0,10) !== date) {
    throw new TypeError('Vérifiez la date de l’activité avant d’enregistrer les voies.');
  }

  const location = String(crag || '').trim();
  if (location.length > 200) {
    throw new TypeError('Le lieu de l’activité dépasse 200 caractères et ne peut pas être copié dans le carnet.');
  }

  const result = [];
  for (const [index, raw] of entries.entries()) {
    const row = raw || {};
    const id = String(row.id || '').trim() || null;
    const routeName = String(row.route_name || '').trim();
    const grade = String(row.grade || '').trim();
    const sector = String(row.sector || '').trim();

    // Newly added empty rows are ignored; an existing logbook entry must retain a name.
    if (!id && !routeName && !grade && !sector) continue;
    if (!routeName) throw new TypeError(`Ajoutez le nom de la voie ou du bloc à la ligne ${index + 1}.`);
    if (routeName.length > 200) throw new TypeError('Le nom d’une voie ne peut pas dépasser 200 caractères.');
    if (grade.length > 40) throw new TypeError('Le degré ne peut pas dépasser 40 caractères.');
    if (sector.length > 160) throw new TypeError('Le secteur ne peut pas dépasser 160 caractères.');

    const discipline = String(row.discipline || 'sport');
    const status = String(row.status || 'completed');
    const style = String(row.style || '');
    const attempts = Number(row.attempt_count || 1);

    if (!DISCIPLINES.has(discipline)) throw new TypeError('Choisissez une discipline valide pour chaque voie.');
    if (!STATUSES.has(status)) throw new TypeError('Choisissez un résultat valide pour chaque voie.');
    if (!STYLES.has(style)) throw new TypeError('Choisissez un style d’ascension valide.');
    if (!Number.isInteger(attempts) || attempts < 1 || attempts > 999) {
      throw new TypeError('Le nombre d’essais doit être compris entre 1 et 999.');
    }

    result.push({
      ...(id ? { id } : {}),
      route_name: routeName,
      climbed_on: date,
      crag: location || null,
      sector: sector || null,
      discipline,
      grade: grade || null,
      attempt_count: attempts,
      status,
      style: style || null
    });
  }

  const ids = result.map(row => row.id).filter(Boolean);
  if (new Set(ids).size !== ids.length) {
    throw new TypeError('Une même voie apparaît plusieurs fois dans cette activité.');
  }
  return result;
}
