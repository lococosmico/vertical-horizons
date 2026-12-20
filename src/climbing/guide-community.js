import { supabase } from '../my-progress/client.js';

const esc = (value = '') => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const userText = (value = '') => '<span data-no-translate>' + esc(value) + '</span>';
const gpsFields = (row = {}) => '<section class="field wide gps-form-fields"><div class="row"><strong>Emplacement GPS</strong><span class="pill">Facultatif</span></div><p class="meta">Placez le marqueur en touchant la carte ou utilisez votre position actuelle. Les coordonnées restent privées sauf si vous choisissez de partager la fiche.</p><div class="map-tools"><button class="btn small lime" type="button" data-use-current-location>◎ Utiliser ma position actuelle</button><button class="btn small ghost" type="button" data-clear-gps>Retirer le point GPS</button></div><div id="guide-gps-status" class="gps-help" role="status">Touchez la carte pour choisir précisément un emplacement.</div><div id="guide-gps-map" class="guide-gps-map" aria-label="Carte de sélection GPS"></div><details class="gps-manual"><summary>Saisir les coordonnées manuellement</summary><div class="form-grid"><label class="field">Latitude<input class="input" name="latitude" type="number" step="any" inputmode="decimal" value="' + esc(row.latitude ?? '') + '" placeholder="46.000000"></label><label class="field">Longitude<input class="input" name="longitude" type="number" step="any" inputmode="decimal" value="' + esc(row.longitude ?? '') + '" placeholder="7.000000"></label></div></details></section>';
const today = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Europe/Zurich' });
const conditionLabels = { good:'En bon état', needs_attention:'À contrôler', damaged:'Dégradée', closed:'Fermée', unknown:'Non renseigné' };
const disciplineLabels = { sport:'Sportive', trad:'Trad', boulder:'Bloc', multipitch:'Grande voie', other:'Autre' };
const outcomeLabels = { sent:'Enchaînée', attempted:'Tentée', project:'Projet', repeated:'Répétée' };
const styleLabels = { onsight:'À vue', flash:'Flash', redpoint:'Après travail', lead:'En tête', top_rope:'En moulinette', other:'Autre' };
let current = { areas:[], sectors:[], routes:[], logs:[], profiles:[], openbetaRoutes:[] };
let activeUserId = null;
let mountedMap = null;
let mapContainer = null;

function flash(message, error = false) {
  document.querySelector('.toast')?.remove();
  const node = document.createElement('div');
  node.className = 'toast' + (error ? ' error' : '');
  node.textContent = message;
  document.body.append(node);
  setTimeout(() => node.remove(), 4200);
}
function modal(title, body, onSubmit) {
  const wrap = document.createElement('div');
  wrap.className = 'modal-backdrop';
  wrap.innerHTML = '<section class="modal"><div class="modal-head"><div><div class="eyebrow">VERTICAL HORIZONS · CARNET COMMUNAUTAIRE</div><h2>' + esc(title) + '</h2></div><button class="icon-btn" type="button" data-close>✕</button></div>' + body + '</section>';
  document.body.append(wrap);
  const form = wrap.querySelector('form');
  let gpsMap = null, gpsMarker = null;
  const latField = form?.elements.namedItem('latitude');
  const lngField = form?.elements.namedItem('longitude');
  const gpsStatus = wrap.querySelector('#guide-gps-status');
  const positionOnMap = (lat, lng, message) => {
    if (latField) latField.value = Number(lat).toFixed(6);
    if (lngField) lngField.value = Number(lng).toFixed(6);
    const point = [Number(lat), Number(lng)];
    if (gpsMap) {
      if (gpsMarker) gpsMarker.setLatLng(point);
      else gpsMarker = window.L.marker(point).addTo(gpsMap);
      gpsMap.setView(point, Math.max(14, gpsMap.getZoom()));
    }
    if (gpsStatus) gpsStatus.textContent = message;
  };
  const gpsNode = wrap.querySelector('#guide-gps-map');
  if (gpsNode && window.L) {
    const hasPosition = latField?.value && lngField?.value && Number.isFinite(Number(latField.value)) && Number.isFinite(Number(lngField.value));
    const centre = hasPosition ? [Number(latField.value), Number(lngField.value)] : [46.45, 7.1];
    gpsMap = window.L.map(gpsNode).setView(centre, hasPosition ? 15 : 7);
    window.L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom:19, attribution:'© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>' }).addTo(gpsMap);
    if (hasPosition) gpsMarker = window.L.marker(centre).addTo(gpsMap);
    gpsMap.on('click', event => positionOnMap(event.latlng.lat, event.latlng.lng, 'Position sélectionnée sur la carte. Vous pouvez maintenant enregistrer la fiche.'));
    setTimeout(() => gpsMap?.invalidateSize(), 160);
  } else if (gpsStatus && gpsNode) {
    gpsStatus.textContent = 'La carte n’est pas disponible. Vous pouvez saisir les coordonnées manuellement ou utiliser le GPS.';
  }
  form?.querySelector('[data-use-current-location]')?.addEventListener('click', event => {
    const button = event.currentTarget, original = button.textContent;
    if (!navigator.geolocation) { if (gpsStatus) gpsStatus.textContent = 'La géolocalisation n’est pas disponible sur cet appareil.'; flash('La géolocalisation n’est pas disponible sur cet appareil.', true); return; }
    button.disabled = true; button.textContent = 'Localisation en cours…';
    navigator.geolocation.getCurrentPosition(position => {
      const accuracy = Math.round(position.coords.accuracy || 0);
      positionOnMap(position.coords.latitude, position.coords.longitude, 'Position GPS obtenue (précision estimée : ± ' + accuracy + ' m). Vérifiez le marqueur avant d’enregistrer.');
      button.disabled = false; button.textContent = original;
    }, error => {
      const message = error.code === 1 ? 'Autorisez l’accès à la position dans les réglages du navigateur.' : error.code === 2 ? 'Position GPS indisponible. Vérifiez le signal ou choisissez un point sur la carte.' : 'La recherche GPS a expiré. Réessayez ou choisissez un point sur la carte.';
      if (gpsStatus) gpsStatus.textContent = message;
      flash(message, true); button.disabled = false; button.textContent = original;
    }, { enableHighAccuracy:true, timeout:15000, maximumAge:15000 });
  });
  form?.querySelector('[data-clear-gps]')?.addEventListener('click', () => {
    if (latField) latField.value = '';
    if (lngField) lngField.value = '';
    if (gpsMarker && gpsMap) gpsMap.removeLayer(gpsMarker);
    gpsMarker = null;
    if (gpsStatus) gpsStatus.textContent = 'Coordonnées GPS supprimées. La fiche sera enregistrée sans emplacement.';
  });
  wrap.addEventListener('click', event => {
    if (event.target === wrap || event.target.closest('[data-close]')) {
      gpsMap?.remove(); gpsMap = null;
      wrap.remove();
    }
  });
  if (form) form.addEventListener('submit', async event => {
    event.preventDefault();
    const button = form.querySelector('[type="submit"]');
    if (button) button.disabled = true;
    try {
      await onSubmit(new FormData(form));
      gpsMap?.remove(); gpsMap = null;
      wrap.remove();
      const refreshed = await refreshGuide();
      flash(refreshed ? 'Enregistré dans votre carnet.' : 'Fiche enregistrée, mais la liste ne s’est pas actualisée. Utilisez « Actualiser ».', !refreshed);
    }
    catch (error) { flash(error?.message || 'Impossible d’enregistrer cette fiche.', true); if (button) button.disabled = false; }
  });
  return wrap;
}
function coordPayload(fd) {
  const lat = String(fd.get('latitude') || '').trim(), lng = String(fd.get('longitude') || '').trim();
  if (!lat && !lng) return { latitude:null, longitude:null };
  if (!lat || !lng || !Number.isFinite(Number(lat)) || !Number.isFinite(Number(lng)) || Math.abs(Number(lat)) > 90 || Math.abs(Number(lng)) > 180) {
    throw new Error('Saisissez une latitude et une longitude valides, ou laissez les deux champs vides.');
  }
  return { latitude:Number(lat), longitude:Number(lng) };
}
function visibilitySelect(value = 'private', allowed = true) {
  return '<label class="field">Visibilité<select class="select" name="visibility"><option value="private" ' + (value === 'private' ? 'selected' : '') + '>Privée · seulement moi</option>' +
    (allowed ? '<option value="community" ' + (value === 'community' ? 'selected' : '') + '>Partager avec la communauté bêta</option>' : '') +
    '</select><small class="meta">Le partage concerne les membres connectés à la bêta, pas le site public.</small></label>';
}
function openAreaForm(item = null) {
  const row = item || {};
  const body = '<form class="guide-form"><div class="form-grid">' +
    '<label class="field wide">Nom du site d’escalade *<input class="input" name="area_name" required maxlength="160" value="' + esc(row.area_name || '') + '" placeholder="Ex. Saint-Loup"></label>' +
    '<label class="field">Région<input class="input" name="region" maxlength="120" value="' + esc(row.region || '') + '" placeholder="Vaud, Valais…"></label>' +
    '<label class="field">Pays<input class="input" name="country" maxlength="80" value="' + esc(row.country || 'Suisse') + '"></label>' +
    '<label class="field wide">Description / accès<textarea class="textarea" name="description" maxlength="2000">' + esc(row.description || '') + '</textarea></label>' +
    gpsFields(row) +
    visibilitySelect(row.visibility || 'private', true) +
    '</div><div class="form-actions"><button type="button" class="btn ghost" data-close>Annuler</button><button class="btn lime" type="submit">Enregistrer le site</button></div></form>';
  modal(item ? 'Modifier le site' : 'Créer une zone', body, async fd => {
    const coords = coordPayload(fd);
    const payload = { area_name:fd.get('area_name').trim(), region:fd.get('region').trim() || null, country:fd.get('country').trim() || null,
      description:fd.get('description').trim() || null, ...coords, visibility:fd.get('visibility'), updated_at:new Date().toISOString() };
    if (!payload.area_name) throw new Error('Le nom du site est obligatoire.');
    if (item) { const { error } = await supabase.from('climb_community_areas').update(payload).eq('id',item.id); if (error) throw error; }
    else { const { error } = await supabase.from('climb_community_areas').insert({ ...payload, created_by:activeUserId }); if (error) throw error; }
  });
}
function openSectorForm(area, item = null) {
  const row = item || {}, allowed = area.visibility === 'community';
  const body = '<form class="guide-form"><div class="form-grid">' +
    '<label class="field wide">Secteur *<input class="input" name="sector_name" required maxlength="160" value="' + esc(row.sector_name || '') + '" placeholder="Ex. Le Petit Surplomb"></label>' +
    '<label class="field wide">Description / accès<textarea class="textarea" name="description" maxlength="1600">' + esc(row.description || '') + '</textarea></label>' +
    gpsFields(row) +
    visibilitySelect(row.visibility || 'private', allowed) +
    '</div><div class="form-actions"><button type="button" class="btn ghost" data-close>Annuler</button><button class="btn lime" type="submit">Enregistrer le secteur</button></div></form>';
  modal(item ? 'Modifier le secteur' : 'Ajouter un secteur · ' + area.area_name, body, async fd => {
    const coords = coordPayload(fd), payload = { area_id:area.id, sector_name:fd.get('sector_name').trim(),
      description:fd.get('description').trim() || null, ...coords, visibility:fd.get('visibility'), updated_at:new Date().toISOString() };
    if (!payload.sector_name) throw new Error('Le nom du secteur est obligatoire.');
    if (item) { const { error } = await supabase.from('climb_community_sectors').update(payload).eq('id',item.id); if (error) throw error; }
    else { const { error } = await supabase.from('climb_community_sectors').insert({ ...payload, created_by:activeUserId }); if (error) throw error; }
  });
}
function openRouteForm(sector, area, item = null) {
  const row = item || {}, allowed = area.visibility === 'community' && sector.visibility === 'community';
  const body = '<form class="guide-form"><div class="form-grid">' +
    '<label class="field wide">Nom de la voie *<input class="input" name="route_name" required maxlength="160" value="' + esc(row.route_name || '') + '" placeholder="Ex. La Traversée"></label>' +
    '<label class="field">Cotation<input class="input" name="grade" maxlength="24" value="' + esc(row.grade || '') + '" placeholder="7a+"></label>' +
    '<label class="field">Discipline<select class="select" name="discipline">' + [['sport','Sportive'],['trad','Trad'],['boulder','Bloc'],['multipitch','Grande voie'],['other','Autre']].map(x => '<option value="' + x[0] + '" ' + ((row.discipline || 'sport') === x[0] ? 'selected' : '') + '>' + x[1] + '</option>').join('') + '</select></label>' +
    '<label class="field">Longueur (m)<input class="input" name="length_m" type="number" min="1" max="5000" value="' + esc(row.length_m ?? '') + '"></label>' +
    '<label class="field">Nombre de points d’équipement<input class="input" name="bolts_count" type="number" min="0" max="100" value="' + esc(row.bolts_count ?? '') + '" placeholder="Facultatif"></label>' +
    '<label class="field">Type de relais<input class="input" name="anchor_type" maxlength="120" value="' + esc(row.anchor_type || '') + '" placeholder="Chaîne, relais à deux points, anneau…"></label>' +
    '<label class="field">État de la voie<select class="select" name="route_condition">' + [['unknown','Non renseigné'],['good','En bon état'],['needs_attention','À contrôler'],['damaged','Dégradée'],['closed','Fermée']].map(x => '<option value="' + x[0] + '" ' + ((row.route_condition || 'unknown') === x[0] ? 'selected' : '') + '>' + x[1] + '</option>').join('') + '</select></label>' +
    '<label class="field wide">Commentaire<textarea class="textarea" name="comment" maxlength="2000" placeholder="Équipement, accès, remarques utiles…">' + esc(row.comment || '') + '</textarea></label>' +
    gpsFields(row) +
    visibilitySelect(row.visibility || 'private', allowed) +
    '</div><div class="form-actions"><button type="button" class="btn ghost" data-close>Annuler</button><button class="btn lime" type="submit">Enregistrer la voie</button></div></form>';
  modal(item ? 'Modifier la voie' : 'Ajouter une voie · ' + sector.sector_name, body, async fd => {
    const coords = coordPayload(fd), number = key => fd.get(key) === '' ? null : Number(fd.get(key));
    const payload = { sector_id:sector.id, route_name:fd.get('route_name').trim(), grade:fd.get('grade').trim() || null, discipline:fd.get('discipline'),
      length_m:number('length_m'), bolts_count:number('bolts_count'), anchor_type:fd.get('anchor_type').trim() || null,
      route_condition:fd.get('route_condition'), comment:fd.get('comment').trim() || null, ...coords,
      visibility:fd.get('visibility'), updated_at:new Date().toISOString() };
    if (!payload.route_name) throw new Error('Le nom de la voie est obligatoire.');
    if (item) { const { error } = await supabase.from('climb_community_routes').update(payload).eq('id',item.id); if (error) throw error; }
    else { const { error } = await supabase.from('climb_community_routes').insert({ ...payload, created_by:activeUserId }); if (error) throw error; }
  });
}
function openLogForm(route, item = null) {
  const row = item || {}, allowShare = route.visibility === 'community' || route.kind === 'openbeta';
  const body = '<form class="guide-form"><p class="meta">Voie : <strong>' + esc(route.name) + '</strong> · Enregistrement personnel. Les données restent privées par défaut.</p><div class="form-grid">' +
    '<label class="field">Date<input class="input" type="date" name="climbed_on" required value="' + esc(row.climbed_on || today()) + '"></label>' +
    '<label class="field">Résultat<select class="select" name="outcome">' + [['attempted','Tentée'],['project','Projet'],['sent','Enchaînée'],['repeated','Répétée']].map(x => '<option value="' + x[0] + '" ' + ((row.outcome || 'attempted') === x[0] ? 'selected' : '') + '>' + x[1] + '</option>').join('') + '</select></label>' +
    '<label class="field">Style d’ascension<select class="select" name="style">' + [['lead','En tête'],['top_rope','En moulinette'],['onsight','À vue'],['flash','Flash'],['redpoint','Après travail'],['other','Autre']].map(x => '<option value="' + x[0] + '" ' + ((row.style || 'lead') === x[0] ? 'selected' : '') + '>' + x[1] + '</option>').join('') + '</select></label>' +
    '<label class="field">Essais<input class="input" type="number" name="attempts" min="1" max="999" value="' + esc(row.attempts ?? 1) + '"></label>' +
    '<label class="field wide">Notes<textarea class="textarea" name="notes" maxlength="1200">' + esc(row.notes || '') + '</textarea></label>' +
    visibilitySelect(row.visibility || 'private', allowShare) +
    '</div><div class="form-actions"><button type="button" class="btn ghost" data-close>Annuler</button><button class="btn lime" type="submit">Enregistrer dans mon carnet d’escalade</button></div></form>';
  modal(item ? 'Modifier ma sortie' : 'Ajouter à mon carnet', body, async fd => {
    const payload = { climbed_on:fd.get('climbed_on'), outcome:fd.get('outcome'), style:fd.get('style'), attempts:Number(fd.get('attempts') || 1),
      notes:fd.get('notes').trim() || null, visibility:fd.get('visibility'), updated_at:new Date().toISOString() };
    if (route.kind === 'openbeta') payload.openbeta_route_uuid = route.uuid;
    else payload.community_route_id = route.id;
    if (!Number.isInteger(payload.attempts) || payload.attempts < 1 || payload.attempts > 999) throw new Error('Vérifiez le nombre d’essais.');
    if (item) { const { error } = await supabase.from('climb_community_route_logs').update(payload).eq('id',item.id); if (error) throw error; }
    else { const { error } = await supabase.from('climb_community_route_logs').insert({ ...payload, user_id:activeUserId }); if (error) throw error; }
  });
}
function authorName(id, userId) {
  if (id === userId) return 'Vous';
  return current.profiles.find(p => p.user_id === id)?.display_name || 'Membre de la bêta';
}
function renderMap() {
  const node = document.querySelector('#community-guide-map');
  if (!node || !window.L) return;
  if (mountedMap) { mountedMap.remove(); mountedMap = null; }
  mapContainer = node;
  const points = [];
  for (const a of current.areas) if (a.latitude != null && a.longitude != null && Number.isFinite(Number(a.latitude)) && Number.isFinite(Number(a.longitude))) points.push({lat:a.latitude,lng:a.longitude,label:a.area_name,kind:'Zone'});
  for (const s of current.sectors) if (s.latitude != null && s.longitude != null && Number.isFinite(Number(s.latitude)) && Number.isFinite(Number(s.longitude))) points.push({lat:s.latitude,lng:s.longitude,label:s.sector_name,kind:'Secteur'});
  for (const r of current.routes) if (r.latitude != null && r.longitude != null && Number.isFinite(Number(r.latitude)) && Number.isFinite(Number(r.longitude))) points.push({lat:r.latitude,lng:r.longitude,label:r.route_name,kind:'Voie'});
  const centre = points.length ? [Number(points[0].lat),Number(points[0].lng)] : [46.45,7.1];
  mountedMap = window.L.map(node).setView(centre, points.length ? 10 : 7);
  window.L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom:19, attribution:'© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>' }).addTo(mountedMap);
  const bounds = [];
  for (const p of points) { const ll=[Number(p.lat),Number(p.lng)]; bounds.push(ll); window.L.marker(ll).addTo(mountedMap).bindPopup('<strong>'+esc(p.kind)+'</strong><br>'+esc(p.label)); }
  if (bounds.length > 1) mountedMap.fitBounds(bounds,{padding:[24,24]});
  setTimeout(() => mountedMap?.invalidateSize(), 120);
}
function render() {
  const node = document.querySelector('#community-guide-list');
  if (!node) return;
  const areaCards = current.areas.map(area => {
    const own = area.created_by === activeUserId;
    const sectors = current.sectors.filter(s => s.area_id === area.id);
    return '<article class="panel community-area"><div class="row"><div><span class="pill ' + (area.visibility === 'community' ? 'lime' : '') + '">' + (area.visibility === 'community' ? 'Communauté bêta' : 'Privée') + '</span><h3>' + userText(area.area_name) + '</h3><p class="meta">' + userText([area.region,area.country].filter(Boolean).join(' · ')) + (area.description ? ' · ' + userText(area.description) : '') + '</p></div><span class="meta">' + sectors.length + ' secteur(s)</span></div><div class="card-actions">' +
      (own ? '<button class="btn small ghost" data-edit-community-area="' + area.id + '">Modifier le site</button>' : '') +
      '<button class="btn small lime" data-add-community-sector="' + area.id + '">＋ Ajouter un secteur</button>' +
      (area.latitude != null && area.longitude != null ? '<a class="btn small ghost" href="https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(area.latitude+','+area.longitude) + '" target="_blank" rel="noopener">Ouvrir la carte</a>' : '') + '</div>' +
      sectors.map(sector => {
        const sectorOwn = sector.created_by === activeUserId;
        const sectorRoutes = current.routes.filter(r => r.sector_id === sector.id);
        return '<section class="community-sector"><div class="row"><div><span class="pill">' + (sector.visibility === 'community' ? 'Communauté bêta' : 'Privé') + '</span><h4>' + userText(sector.sector_name) + '</h4><p class="meta">' + userText(sector.description || '') + '</p></div><span class="meta">' + sectorRoutes.length + ' voie(s)</span></div><div class="card-actions">' +
          (sectorOwn ? '<button class="btn small ghost" data-edit-community-sector="' + sector.id + '">Modifier</button>' : '') +
          '<button class="btn small lime" data-add-community-route="' + sector.id + '">＋ Ajouter une voie</button>' +
          (sector.latitude != null && sector.longitude != null ? '<a class="btn small ghost" href="https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(sector.latitude+','+sector.longitude) + '" target="_blank" rel="noopener">GPS</a>' : '') + '</div>' +
          sectorRoutes.map(route => {
            const routeOwn = route.created_by === activeUserId;
            const logs = current.logs.filter(log => log.community_route_id === route.id);
            return '<div class="community-route"><div class="row"><div><strong>' + userText(route.route_name) + '</strong><span class="meta"> · ' + userText(route.grade || '—') + ' · ' + esc(disciplineLabels[route.discipline] || route.discipline || '') + '</span><p class="meta">' +
              [route.length_m ? route.length_m + ' m' : '', route.bolts_count != null ? route.bolts_count + ' points' : '', route.anchor_type || '', conditionLabels[route.route_condition] || ''].filter(Boolean).map(esc).join(' · ') +
              '</p>' + (route.comment ? '<p class="meta">' + userText(route.comment) + '</p>' : '') + '</div><span class="pill">' + (route.visibility === 'community' ? 'Partagée' : 'Privée') + '</span></div><div class="card-actions">' +
              (routeOwn ? '<button class="btn small ghost" data-edit-community-route="' + route.id + '">Modifier</button>' : '') +
              '<button class="btn small lime" data-add-community-log="' + route.id + '">＋ Carnet / ascension</button>' +
              (route.latitude != null && route.longitude != null ? '<a class="btn small ghost" href="https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(route.latitude+','+route.longitude) + '" target="_blank" rel="noopener">GPS</a>' : '') + '</div>' +
              (logs.length ? '<div class="community-logs"><strong>Progression partagée et carnet personnel</strong>' + logs.slice().sort((a,b)=>b.climbed_on.localeCompare(a.climbed_on)).slice(0,8).map(log => '<div class="community-log"><span>' + esc(fmtDay(log.climbed_on)) + ' · ' + userText(authorName(log.user_id,activeUserId)) + '</span><b>' + esc(outcomeLabels[log.outcome] || log.outcome) + '</b><small>' + esc(styleLabels[log.style] || log.style || '') + ' · ' + esc(log.attempts || 1) + ' essais' + (log.notes ? ' · ' + userText(log.notes) : '') + '</small>' +
                (log.user_id === activeUserId ? '<span class="card-actions"><button class="btn small ghost" data-edit-community-log="' + log.id + '">Modifier</button><button class="btn small ghost" data-delete-community-log="' + log.id + '">Supprimer</button></span>' : '') + '</div>').join('') + '</div>' : '<p class="meta">Aucune ascension enregistrée.</p>') + '</div>';
          }).join('') + (sectorRoutes.length ? '' : '<p class="empty">Aucune voie n’est encore enregistrée. Ajoutez la première fiche.</p>') + '</section>';
      }).join('') + (sectors.length ? '' : '<p class="empty">Aucun secteur n’est encore enregistré dans ce site.</p>') + '</article>';
  }).join('');
  const ownLogs = current.logs.filter(log => log.user_id === activeUserId).slice().sort((a,b)=>b.climbed_on.localeCompare(a.climbed_on));
  node.innerHTML = areaCards + (areaCards ? '' : '<div class="empty">Aucune zone renseignée. Créez votre première zone, ajoutez un secteur, puis enregistre vos voies.</div>');
  const carnet = document.querySelector('#community-route-carnet');
  if (carnet) carnet.innerHTML = ownLogs.slice(0,12).map(log => {
    const route = log.community_route_id ? current.routes.find(r=>r.id===log.community_route_id) : null;
    const openbetaRoute = log.openbeta_route_uuid ? current.openbetaRoutes.find(r=>r.source_uuid===log.openbeta_route_uuid) : null;
    const sector = route ? current.sectors.find(s=>s.id===route.sector_id) : null;
    const area = sector ? current.areas.find(a=>a.id===sector.area_id) : null;
    const routeName = route?.route_name || openbetaRoute?.route_name || 'Voie OpenBeta';
    const routeGrade = route?.grade || openbetaRoute?.grade_french || '';
    return '<div class="point-row"><div><strong>' + userText(routeName) + '</strong><div class="meta">' + (routeGrade ? esc(routeGrade) + ' · ' : '') + (area?.area_name ? userText(area.area_name) : 'Catalogue OpenBeta') + ' · ' + esc(fmtDay(log.climbed_on)) + '</div></div><b>' + esc(outcomeLabels[log.outcome] || log.outcome) + '</b></div>';
  }).join('') || '<div class="empty">Votre carnet personnel apparaîtra ici après votre première saisie.</div>';
  renderMap();
}
function fmtDay(value) {
  return value ? new Intl.DateTimeFormat(window.VH_I18N?.locale || 'fr-CH',{dateStyle:'medium',timeZone:'Europe/Zurich'}).format(new Date(value+'T12:00:00Z')) : '—';
}
async function refreshGuide() {
  const node = document.querySelector('#community-guide-list');
  try {
    const queries = await Promise.all([
      supabase.from('climb_community_areas').select('*').order('updated_at',{ascending:false}).limit(250),
      supabase.from('climb_community_sectors').select('*').order('updated_at',{ascending:false}).limit(500),
      supabase.from('climb_community_routes').select('*').order('updated_at',{ascending:false}).limit(1000),
      supabase.from('climb_community_route_logs').select('*').order('climbed_on',{ascending:false}).limit(500)
    ]);
    const error = queries.find(q=>q.error)?.error;
    if (error) throw error;

    // Public profile labels are optional; a profile policy/network issue must not block
    // owners from creating or editing their own climbing guide entries.
    let profiles = [];
    try {
      const profileQuery = await supabase.from('climb_profiles')
        .select('user_id,display_name,profile_visible').eq('profile_visible',true).limit(250);
      if (!profileQuery.error) profiles = profileQuery.data||[];
    } catch { profiles = []; }

    const openbetaIds=[...new Set((queries[3].data||[]).map(log=>log.openbeta_route_uuid).filter(Boolean))];
    let openbetaRoutes = [];
    if (openbetaIds.length) {
      try {
        const openbetaQuery=await supabase.from('climb_guide_routes')
          .select('source_uuid,route_name,grade_french').in('source_uuid',openbetaIds);
        if (!openbetaQuery.error) openbetaRoutes=openbetaQuery.data||[];
      } catch { openbetaRoutes = []; }
    }
    current = {
      areas:queries[0].data||[], sectors:queries[1].data||[], routes:queries[2].data||[],
      logs:queries[3].data||[], profiles, openbetaRoutes
    };
    render();
    return true;
  } catch (error) {
    if (node) node.innerHTML = '<div class="message error" role="alert"><strong>Le carnet n’a pas pu charger ses données.</strong><p>' + esc(error?.message || 'Erreur inconnue') + '</p><button class="btn small" type="button" data-refresh-community-guide>Réessayer</button></div>';
    return false;
  }
}
function bindCommunityGuide(root, userId) {
  activeUserId = userId;
  if (!activeUserId) return;
  if (root.dataset.communityGuideBound) { refreshGuide(); return; }
  root.dataset.communityGuideBound = '1';
  root.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    const action = name => button.hasAttribute(name);
    if (action('data-refresh-community-guide')) {
      button.disabled = true;
      refreshGuide().then(ok => { button.disabled = false; flash(ok ? 'Carnet actualisé.' : 'Le carnet ne peut pas être actualisé.', !ok); });
      return;
    }
    if (action('data-new-community-area')) { openAreaForm(); return; }
    if (action('data-edit-community-area')) { const item=current.areas.find(x=>x.id===button.dataset.editCommunityArea); if(item)openAreaForm(item); return; }
    if (action('data-add-community-sector')) { const item=current.areas.find(x=>x.id===button.dataset.addCommunitySector); if(item)openSectorForm(item); return; }
    if (action('data-edit-community-sector')) { const item=current.sectors.find(x=>x.id===button.dataset.editCommunitySector),area=current.areas.find(x=>x.id===item?.area_id); if(item&&area)openSectorForm(area,item); return; }
    if (action('data-add-community-route')) { const item=current.sectors.find(x=>x.id===button.dataset.addCommunityRoute),area=current.areas.find(x=>x.id===item?.area_id); if(item&&area)openRouteForm(item,area); return; }
    if (action('data-edit-community-route')) { const item=current.routes.find(x=>x.id===button.dataset.editCommunityRoute),sector=current.sectors.find(x=>x.id===item?.sector_id),area=current.areas.find(x=>x.id===sector?.area_id); if(item&&sector&&area)openRouteForm(sector,area,item); return; }
    if (action('data-add-community-log')) { const item=current.routes.find(x=>x.id===button.dataset.addCommunityLog); if(item)openLogForm({kind:'community',id:item.id,name:item.route_name,visibility:item.visibility}); return; }
    if (action('data-guide-openbeta-log')) { openLogForm({kind:'openbeta',uuid:button.dataset.uuid,name:button.dataset.name,visibility:'community'}); return; }
    if (action('data-edit-community-log')) { const item=current.logs.find(x=>x.id===button.dataset.editCommunityLog); if(!item)return; const route=item.community_route_id?current.routes.find(x=>x.id===item.community_route_id):null; openLogForm(item.openbeta_route_uuid?{kind:'openbeta',uuid:item.openbeta_route_uuid,name:'Voie OpenBeta',visibility:'community'}:{kind:'community',id:item.community_route_id,name:route?.route_name||'Voie',visibility:route?.visibility||'private'},item); return; }
    if (action('data-delete-community-log')) { supabase.from('climb_community_route_logs').delete().eq('id',button.dataset.deleteCommunityLog).then(({error})=>{if(error)flash(error.message,true);else refreshGuide().then(()=>flash('Entrée supprimée.'));}); return; }
  });
  refreshGuide();
}
export { bindCommunityGuide, refreshGuide };