const esc = (value = '') => String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const fmt = value => value === null || value === undefined || value === '' ? 'Non renseigné' : String(value);
const numeric = (value, digits = 0) => value === null || value === undefined || value === '' ? 'Non renseigné' : Number(value).toFixed(digits);
const validCoord = (lat,lng) => lat !== null && lat !== undefined && String(lat).trim() !== '' && lng !== null && lng !== undefined && String(lng).trim() !== '' && Number.isFinite(Number(lat)) && Number.isFinite(Number(lng)) && Math.abs(Number(lat)) <= 90 && Math.abs(Number(lng)) <= 180;
const sourceType = url => {
  if (!url) return null;
  if (!(url.startsWith('https://') || url.startsWith('http://'))) throw new Error('Le lien source doit commencer par https:// ou http://.');
  return 'climbing_guide';
};
const disciplineLabels = { sport:'Sportive', trad:'Trad', boulder:'Bloc', multipitch:'Grande voie', other:'Autre' };
const mapCategoryLabels = { unknown:'Non renseigné', sport:'Couenne équipée', boulder:'Bloc', multipitch:'Grande voie', trad:'Trad / autoprotection', mixed:'Mixte' };
const mapCategoryPinClasses = { boulder:'is-boulder', multipitch:'is-multipitch', trad:'is-trad' };
const gpsCentreApproxNote = {
  fr:'GPS approximatif hérité du centre du secteur ; il ne correspond pas à la position exacte de la voie. À vérifier et corriger.',
  en:'Approximate GPS inherited from the sector centre; this is not the route’s exact location. Check and correct.',
  es:'GPS aproximado heredado del centro del sector; no es la posición exacta de la vía. Revisar y corregir.'
};
const legacyGpsCentreApproxNotes = [
  'Coordonnées GPS approximatives reprises du centre du secteur ; elles ne correspondent pas à l’emplacement exact de cette voie. À vérifier et à corriger sur le terrain.',
  'Approximate GPS coordinates inherited from the sector centre; they do not identify the exact position of this route. Check and correct them on site.',
  'Coordenadas GPS aproximadas heredadas del centro del sector; no indican la posición exacta de la vía. Revisar y corregir sobre el terreno.'
];
const isGpsCentreApproxNote = value => [...Object.values(gpsCentreApproxNote), ...legacyGpsCentreApproxNotes].includes(String(value ?? '').trim());
const normalizeGpsCentreApproxNote = value => { const text=String(value ?? '').trim(); return isGpsCentreApproxNote(text) ? gpsCentreApproxNote.fr : (text || null); };
const fieldLabels = {
  parking_description:'Parking', access_description:'Accès', access_restrictions:'Restrictions',
  recommendations:'Conseils', map_category:'Type de secteur', orientation:'Orientation', sun_hours_summer:'Ensoleillement en été',
  sun_hours_winter:'Ensoleillement en hiver', bolts_count:'Nombre de points d’équipement', anchor_type:'Type de relais',
  equipped_by:'Équipé par', opened_year:'Année d’ouverture', rebolted_year:'Année du rééquipement',
  rebolted_by:'Rééquipement par', grade:'Cotation', approach_minutes:'Temps d’approche',
  altitude_m:'Altitude', rock_type:'Nature du rocher', access_notes:'Accès et approche'
};

export function communityMappingView() {
  return "<div class='page-title'><div><div class='eyebrow'>CARTOGRAPHIE · BASE COMMUNE · VERTICAL HORIZONS</div><h1>Cartographie</h1><details class='community-map-info'><summary aria-label='Plus d’informations sur la cartographie' title='Plus d’informations sur la cartographie'>ⓘ</summary><p>Chaque site rassemble son parking, ses secteurs et ses voies. Les membres de la bêta peuvent compléter les coordonnées, les accès, l’orientation et les informations sur les voies.</p></details></div><div class='card-actions'><button class='btn lime' type='button' data-map-action='add-contribution'>＋ Ajouter un repère GPS</button><button class='btn ghost' type='button' data-map-action='add-site'>＋ Ajouter un site</button></div></div>" +
    "<section class='panel community-map-intro'><div class='row'><div><strong>Base de données commune</strong><p class='meta'>Un site comprend plusieurs secteurs ; chaque secteur regroupe les voies qui s’y trouvent. Les informations non sourcées ou non confirmées restent signalées comme telles.</p></div><span class='pill lime'>Réservé aux membres de la bêta</span></div><div class='form-grid community-map-filters'><label class='field wide'>Rechercher un site, un secteur ou une voie<input class='input' id='community-map-search' type='search' placeholder='Ex. Dorénaz, Miéville, une cotation…'></label></div></section>" +
    "<section class='panel community-map-proposal-panel' id='community-map-proposals' hidden></section>" +
    "<div class='community-map-grid'><section class='community-map-left'><div class='panel'><div class='row'><div><h2>Parkings et sites d’escalade</h2><p class='meta'>Lorsqu’il est connu, le parking est indiqué par un repère distinct. Sélectionnez un site pour afficher ses secteurs et les voies documentées.</p></div><span class='pill' id='community-map-point-count'>Chargement…</span></div><div id='community-map-leaflet' class='community-map-leaflet' aria-label='Carte interactive des sites d’escalade'></div><div class='community-map-legend' aria-label='Légende de la carte'><span><i class='map-legend-dot is-parking'></i>Parking</span><span><i class='map-legend-dot is-crag'></i>Site</span><span><i class='map-legend-dot is-boulder'></i>Bloc</span><span><i class='map-legend-dot is-multipitch'></i>Grande voie</span><span><i class='map-legend-dot is-trad'></i>Trad / autoprotection</span></div></div><div class='panel'><div class='row'><h2>Sites répertoriés</h2><button class='btn small ghost' type='button' data-map-action='refresh'>↻ Actualiser</button></div><div id='community-map-site-list' class='list'><div class='empty'>Chargement de la base communautaire…</div></div></div></section>" +
    "<aside class='panel community-map-detail' id='community-map-detail'><div class='empty'>Choisissez un site sur la carte ou dans la liste pour afficher sa fiche, ses secteurs et ses voies.</div></aside></div>" +
    "<p class='notice' style='margin-top:16px'>Les cotations, l’équipement, les conditions d’accès et les périodes d’ensoleillement peuvent évoluer. Vérifiez les restrictions locales, l’état des équipements et les informations récentes avant de grimper.</p>";
}

export function bindCommunityMapping(root, supabase, userId, notify = () => {}, isAdmin = false) {
  if (!root || !userId) return;
  let data = {sites:[],sectors:[],routes:[],sources:[],feedback:[],comments:[],contributions:[],ascents:[],proposals:[]};
  let selectedSiteId = null;
  let leafletMap = null;
  let markerLayer = null;
  let loading = false;
  let destroyed = false;

  const tell = (message, error = false) => notify(message,error);
  const labelFor = key => fieldLabels[key] || key;
  const siteById = id => data.sites.find(row => row.id === id);
  const sectorById = id => data.sectors.find(row => row.id === id);
  const routeById = id => data.routes.find(row => row.id === id);
  const sectorsFor = siteId => data.sectors.filter(row => row.site_id === siteId);
  const routesFor = sectorId => data.routes.filter(row => row.sector_id === sectorId);
  const sourcesFor = (type,id) => data.sources.filter(row => row.target_type === type && row.target_id === id);
  const commentsFor = (type,id) => data.comments.filter(row => row.target_type === type && row.target_id === id);
  const contributionsFor = siteId => data.contributions.filter(row => row.site_id === siteId);
  const contributionById = id => data.contributions.find(row => row.id === id);
  const feedbackFor = (type,id,key) => data.feedback.filter(row => row.target_type === type && row.target_id === id && row.field_key === key);
  // The map pin represents the parking point whenever one is known. A crag coordinate is only a fallback.
  const coordinates = site => {
    if (validCoord(site.parking_latitude,site.parking_longitude)) return [Number(site.parking_latitude),Number(site.parking_longitude)];
    if (validCoord(site.latitude,site.longitude)) return [Number(site.latitude),Number(site.longitude)];
    return null;
  };
  const sourceLink = (type,id) => {
    const rows = sourcesFor(type,id);
    if (!rows.length) return "<p class='meta'>Aucune source ajoutée pour le moment.</p>";
    return "<div class='community-map-sources'>" + rows.map(row =>
      "<a href='" + esc(row.source_url) + "' target='_blank' rel='noopener noreferrer'><span data-no-translate>" + esc(row.source_name) + " ↗</span></a><span class='meta' data-no-translate>" + esc(row.note || '') + "</span><span class='meta'>Consulté le " + esc(sourceDateLabel(row)) + "</span>"
    ).join('') + "</div>";
  };
  const commentsMarkup = (type,id) => {
    const rows = commentsFor(type,id);
    return "<div class='community-map-comments'>" +
      (rows.length ? rows.map(row =>
        "<article class='community-map-comment'><div class='row'><span class='pill'>" + (row.visibility === 'community' ? 'Communauté' : 'Privé · vous seul') + "</span><span class='meta'>" + esc(new Intl.DateTimeFormat(window.VH_I18N?.locale || 'fr-CH',{dateStyle:'medium'}).format(new Date(row.created_at))) + "</span></div><p data-no-translate>" + esc(row.content) + "</p></article>"
      ).join('') : "<p class='meta'>Aucun commentaire. Ajoutez une observation personnelle ou partagez-la avec la communauté.</p>") +
      "<button class='btn small ghost' type='button' data-map-action='comment' data-target-type='" + type + "' data-target-id='" + id + "'>＋ Ajouter un commentaire</button></div>";
  };
  const voteMarkup = (type,id,key) => {
    const rows = feedbackFor(type,id,key);
    const yes = rows.filter(row => row.vote === 'confirm').length;
    const no = rows.filter(row => row.vote === 'revoke').length;
    const own = rows.find(row => row.user_id === userId);
    const yesLabel = yes === 1 ? 'confirmation' : 'confirmations';
    const noLabel = no === 1 ? 'contestation' : 'contestations';
    return "<div class='community-map-votes'><span class='meta'><span>" + yes + "</span> <span>" + yesLabel + "</span> · <span>" + no + "</span> <span>" + noLabel + "</span></span>" +
      "<button class='btn tiny " + (own?.vote === 'confirm' ? 'lime' : 'ghost') + "' type='button' data-map-action='vote' data-target-type='" + type + "' data-target-id='" + id + "' data-field-key='" + esc(key) + "' data-vote='confirm' aria-pressed='" + (own?.vote === 'confirm') + "'>✓ Confirmer</button>" +
      "<button class='btn tiny " + (own?.vote === 'revoke' ? 'warn' : 'ghost') + "' type='button' data-map-action='vote' data-target-type='" + type + "' data-target-id='" + id + "' data-field-key='" + esc(key) + "' data-vote='revoke' aria-pressed='" + (own?.vote === 'revoke') + "'>⚑ Contester / révoquer</button></div>";
  };
  const fieldMarkup = (type,id,key,value,unit='') => {
    if (value === null || value === undefined || value === '') return "<div class='community-map-field'><div><span class='meta'>" + esc(labelFor(key)) + "</span><strong class='muted'>À documenter</strong></div></div>";
    return "<div class='community-map-field'><div><span class='meta'>" + esc(labelFor(key)) + "</span><strong data-no-translate>" + esc(value) + (unit ? " " + esc(unit) : '') + "</strong></div>" + voteMarkup(type,id,key) + "</div>";
  };
  const statusLabel = row => {
    const votes = feedbackFor(row._type,row.id,'__record__');
    const yes = votes.filter(v => v.vote === 'confirm').length;
    const no = votes.filter(v => v.vote === 'revoke').length;
    if (no > yes) return "<span class='pill warn'>Information contestée</span>";
    if (yes >= 3 && yes > no) return "<span class='pill lime'>Confirmée par la communauté · " + yes + "</span>";
    if (row.verification_status === 'source_documented') return "<span class='pill'>Source documentée · confirmation locale attendue</span>";
    return "<span class='pill'>À vérifier</span>";
  };
  const recordVote = (type,id,key) => {
    if (type === 'route' && key === '__record__') {
      const rows = feedbackFor(type,id,key);
      const yes = rows.filter(row => row.vote === 'confirm').length;
      const no = rows.filter(row => row.vote === 'revoke').length;
      const own = rows.find(row => row.user_id === userId);
      const label = yes === 1 ? 'confirmation' : 'confirmations';
      const noLabel = no === 1 ? 'contestation' : 'contestations';
      return "<div class='community-map-votes community-map-route-verify'><span class='meta'><span>" + yes + "</span> <span>" + label + "</span>" + (no ? " · <span>" + no + "</span> <span>" + noLabel + "</span>" : '') + "</span><button class='btn tiny " + (own?.vote === 'confirm' ? 'lime' : 'ghost') + "' type='button' data-map-action='vote' data-target-type='route' data-target-id='" + id + "' data-field-key='__record__' data-vote='confirm' aria-label='Confirmer les informations de cette voie' title='Confirmer les informations de cette voie' aria-pressed='" + (own?.vote === 'confirm') + "'>👍 Vérifier</button></div>";
    }
    return voteMarkup(type,id,key);
  };
  const sourceDateLabel = row => row.checked_at ? new Intl.DateTimeFormat(window.VH_I18N?.locale || 'fr-CH',{dateStyle:'medium'}).format(new Date(row.checked_at)) : '';
  const contributionMarkup = row => "<article class='community-map-contribution'><div class='row'><strong data-no-translate>" + esc(row.title) + "</strong><span class='pill'>" + (row.entry_basis === 'personal_observation' ? 'Observation personnelle' : row.entry_basis === 'member_report' ? 'Information rapportée par un membre' : 'Donnée issue d’une source') + "</span></div><p data-no-translate>" + esc(row.description) + "</p>" + (row.source_url ? "<a href='" + esc(row.source_url) + "' target='_blank' rel='noopener noreferrer'>" + esc(row.source_name || 'Consulter la source') + " ↗</a>" : '') + "</article>";
  const sectorMarkup = sector => {
    const routes = routesFor(sector.id);
    const sourceCount = sourcesFor('sector',sector.id).length;
    const isOwner = sector.created_by === userId;
    const categoryLabel = mapCategoryLabels[sector.map_category] || mapCategoryLabels.unknown;
    const categoryMarkup = "<div class='community-map-field'><div><span class='meta'>" + esc(labelFor('map_category')) + "</span><strong>" + esc(categoryLabel) + "</strong></div>" + (sector.map_category && sector.map_category !== 'unknown' ? voteMarkup('sector',sector.id,'map_category') : '') + "</div>";
    return "<section class='community-map-sector' id='community-map-sector-" + sector.id + "'><div class='row'><div><div class='eyebrow'>SECTEUR</div><h3 data-no-translate>" + esc(sector.sector_name) + "</h3></div><div class='row'>" + statusLabel({...sector,_type:'sector'}) + (isOwner || isAdmin ? "<button class='btn tiny ghost' type='button' data-map-action='edit-sector' data-id='" + sector.id + "'>Modifier</button>" : '') + "<button class='btn tiny ghost' type='button' data-map-action='propose-sector' data-id='" + sector.id + "'>Proposer une modification</button>" + "</div></div>" +
      (sector.description ? "<p data-no-translate>" + esc(sector.description) + "</p>" : '') +
      "<div class='community-map-field-grid'>" +
      categoryMarkup +
      fieldMarkup('sector',sector.id,'orientation',sector.orientation) +
      fieldMarkup('sector',sector.id,'sun_hours_summer',sector.sun_hours_summer) +
      fieldMarkup('sector',sector.id,'sun_hours_winter',sector.sun_hours_winter) +
      fieldMarkup('sector',sector.id,'approach_minutes',sector.approach_minutes,'min') +
      fieldMarkup('sector',sector.id,'altitude_m',sector.altitude_m,'m') +
      fieldMarkup('sector',sector.id,'rock_type',sector.rock_type) +
      fieldMarkup('sector',sector.id,'access_notes',sector.access_notes) +
      fieldMarkup('sector',sector.id,'access_restrictions',sector.access_restrictions) +
      fieldMarkup('sector',sector.id,'recommendations',sector.recommendations) +
      "</div><div class='row community-map-route-header'><h4>Voies · " + routes.length + "</h4><button class='btn small lime' type='button' data-map-action='add-route' data-sector-id='" + sector.id + "'>＋ Ajouter une voie</button></div>" +
      (routes.length ? routes.map(routeMarkup).join('') : "<p class='empty'>Aucune voie répertoriée dans ce secteur pour le moment.</p>") +
      "<div class='community-map-source-footer'>" + sourceLink('sector',sector.id) + "</div>" +
      commentsMarkup('sector',sector.id) + recordVote('sector',sector.id,'__record__') + "</section>";
  };
  const routeMarkup = route => {
    const isOwner = route.created_by === userId;
    const notes = route.route_notes || route.rebolting_notes;
    const displayNotes = isGpsCentreApproxNote(notes) ? (window.VH_I18N?.translate(gpsCentreApproxNote.fr) || gpsCentreApproxNote.fr) : notes;
    const notesMarkup = notes ? "<p class='meta'" + (isGpsCentreApproxNote(notes) ? '' : ' data-no-translate') + ">" + esc(displayNotes) + "</p>" : '';
    const sharedAscents = data.ascents.filter(ascent => ascent.map_route_id === route.id);
    const ascentCountLabel = sharedAscents.length === 0 ? 'Aucune ascension partagée' : sharedAscents.length === 1 ? '1 ascension partagée' : sharedAscents.length + ' ascensions partagées';
    const ascentRows = sharedAscents.map(ascent => "<article class='community-map-ascent'><strong>" + esc(ascent.climbed_on) + " · " + esc(ascent.grade || '—') + " · " + esc(({project:'Projet',attempted:'Tentative',completed:'Enchaînée',repeated:'Répétée'})[ascent.status] || ascent.status) + "</strong>" + (ascent.style ? " <span class='meta'>" + esc(({onsight:'À vue',flash:'Flash',redpoint:'Après travail'})[ascent.style] || ascent.style) + "</span>" : '') + (ascent.attempt_count ? " <span class='meta'>· " + ascent.attempt_count + " essai(s)</span>" : '') + (ascent.public_comment ? "<p>" + esc(ascent.public_comment) + "</p>" : '') + "</article>").join('');
    const ascentSection = "<section class='community-map-ascent-list'><div class='row'><strong>" + esc(ascentCountLabel) + "</strong><a class='btn tiny ghost' href='../app.html?view=logbook&map_route_id=" + encodeURIComponent(route.id) + "&new_ascent=1'>Enregistrer une ascension</a></div>" + (ascentRows || "<p class='meta'>Pas encore d’ascension partagée pour cette voie.</p>") + "</section>";
    return "<article class='community-map-route' id='community-map-route-" + route.id + "'><div class='row'><div><strong data-no-translate>" + esc(route.route_name) + "</strong><div class='meta'>" + esc(route.grade || 'Cotation à confirmer') + (route.discipline ? " · " + esc(disciplineLabels[route.discipline] || route.discipline) : '') + (route.length_m ? " · " + route.length_m + " m" : '') + (route.pitches ? " · " + route.pitches + " longueurs" : '') + "</div></div><div class='row'>" + statusLabel({...route,_type:'route'}) + (isOwner || isAdmin ? "<button class='btn tiny ghost' type='button' data-map-action='edit-route' data-id='" + route.id + "'>Modifier</button>" : '') + "<button class='btn tiny ghost' type='button' data-map-action='propose-route' data-id='" + route.id + "'>Proposer une modification</button>" + recordVote('route',route.id,'__record__') + "</div></div>" +
      "<div class='community-map-field-grid route-fields'>" +
      fieldMarkup('route',route.id,'grade',route.grade) +
      fieldMarkup('route',route.id,'bolts_count',route.bolts_count,'points') +
      fieldMarkup('route',route.id,'anchor_type',route.anchor_type) +
      fieldMarkup('route',route.id,'equipped_by',route.equipped_by) +
      fieldMarkup('route',route.id,'opened_year',route.opened_year) +
      fieldMarkup('route',route.id,'rebolted_year',route.rebolted_year) +
      fieldMarkup('route',route.id,'rebolted_by',route.rebolted_by) +
      "</div>" + notesMarkup + ascentSection +
      sourceLink('route',route.id) + commentsMarkup('route',route.id) + "</article>";
  };
  const detailMarkup = site => {
    if (!site) return "<div class='empty'>Choisissez un site sur la carte ou dans la liste pour afficher sa fiche.</div>";
    const sectors = sectorsFor(site.id);
    const isOwner = site.created_by === userId;
    const location = coordinates(site);
    return "<div class='community-map-detail-head'><div class='eyebrow'>FICHE DU SITE</div><div class='row'><h2 data-no-translate>" + esc(site.site_name) + "</h2>" + statusLabel({...site,_type:'site'}) + "</div><p class='meta' data-no-translate>" + esc([site.municipality,site.region,site.canton,site.country].filter(Boolean).join(' · ')) + "</p><div class='card-actions'>" +
      (isOwner || isAdmin ? "<button class='btn small ghost' type='button' data-map-action='edit-site' data-id='" + site.id + "'>Modifier la fiche</button>" : '') + "<button class='btn small ghost' type='button' data-map-action='propose-site' data-id='" + site.id + "'>Proposer une modification</button>" +
      "<button class='btn small lime' type='button' data-map-action='add-sector' data-site-id='" + site.id + "'>＋ Ajouter un secteur</button>" +
      (site.parking_latitude && site.parking_longitude ? "<a class='btn small ghost' href='https://www.google.com/maps/dir/?api=1&destination=" + encodeURIComponent(site.parking_latitude + ',' + site.parking_longitude) + "' target='_blank' rel='noopener'>Itinéraire parking ↗</a>" : location ? "<a class='btn small ghost' href='https://www.google.com/maps/dir/?api=1&destination=" + encodeURIComponent(location[0] + ',' + location[1]) + "' target='_blank' rel='noopener'>Itinéraire ↗</a>" : '') +
      "</div></div><div class='community-map-field-grid site-fields'>" +
      fieldMarkup('site',site.id,'parking_description',site.parking_description) +
      fieldMarkup('site',site.id,'access_description',site.access_description) +
      fieldMarkup('site',site.id,'access_restrictions',site.access_restrictions) +
      fieldMarkup('site',site.id,'recommendations',site.recommendations) +
      fieldMarkup('site',site.id,'approach_minutes',site.approach_minutes,'min') +
      fieldMarkup('site',site.id,'altitude_m',site.altitude_m,'m') +
      fieldMarkup('site',site.id,'rock_type',site.rock_type) +
      "</div><div class='community-map-source-footer'>" + sourceLink('site',site.id) + "</div>" +
      "<div class='row community-map-sector-heading'><h2>Secteurs · " + sectors.length + "</h2></div>" +
      (sectors.length ? sectors.map(sectorMarkup).join('') : "<p class='empty'>Aucun secteur documenté. Ajoutez le premier secteur.</p>") +
      "<section class='community-map-contributions'><div class='row'><h3>Repères et contributions</h3><button class='btn tiny lime' type='button' data-map-action='add-contribution' data-site-id='" + site.id + "'>＋ Ajouter ici</button></div>" + (contributionsFor(site.id).length ? contributionsFor(site.id).map(contributionMarkup).join('') : "<p class='meta'>Aucune repère complémentaire pour ce site.</p>") + "</section>" +
      commentsMarkup('site',site.id) + recordVote('site',site.id,'__record__');
  };
  const filteredSites = () => {
    const term = String(root.querySelector('#community-map-search')?.value || '').trim().toLocaleLowerCase('fr');
    if (!term) return data.sites;
    const sectorIds = new Set(data.sectors.filter(s => String(s.sector_name + ' ' + (s.description || '')).toLocaleLowerCase('fr').includes(term)).map(s => s.site_id));
    const routeSectorIds = new Set(data.routes.filter(r => String(r.route_name + ' ' + (r.grade || '')).toLocaleLowerCase('fr').includes(term)).map(r => r.sector_id));
    const routeSiteIds = new Set(data.sectors.filter(s => routeSectorIds.has(s.id)).map(s => s.site_id));
    const contributionSiteIds = new Set(data.contributions.filter(row => String(row.title + ' ' + row.description).toLocaleLowerCase('fr').includes(term)).map(row => row.site_id).filter(Boolean));
    return data.sites.filter(site =>
      String([site.site_name,site.region,site.municipality].join(' ')).toLocaleLowerCase('fr').includes(term) ||
      sectorIds.has(site.id) || routeSiteIds.has(site.id) || contributionSiteIds.has(site.id)
    );
  };
  const siteCard = site => {
    const sectors = sectorsFor(site.id);
    const count = sectors.reduce((n,sector) => n + routesFor(sector.id).length,0);
    const point = coordinates(site);
    const hasParking = validCoord(site.parking_latitude,site.parking_longitude);
    const gpsLabel = hasParking ? 'parking GPS' : point ? 'zone GPS (parking non confirmé)' : 'GPS à ajouter';
    return "<article class='community-map-site-card " + (site.id === selectedSiteId ? 'is-selected' : '') + "'><button type='button' class='community-map-site-select' data-map-action='select-site' data-id='" + site.id + "'><span class='site-card-name' data-no-translate>" + esc(site.site_name) + "</span><span class='meta' data-no-translate>" + esc([site.municipality,site.region].filter(Boolean).join(' · ')) + "</span><span class='site-card-meta'>" + sectors.length + " secteur(s) · " + count + " voie(s) · " + gpsLabel + "</span></button></article>";
  };
  const proposalPanelMarkup=()=>{
    if(!isAdmin)return '';
    const pending=data.proposals.filter(row=>row.status==='pending');
    if(!pending.length)return "<h3>Propositions de la communauté</h3><p class='meta'>Aucune proposition en attente.</p>";
    return "<div class='row'><div><h3>Propositions de la communauté · "+pending.length+"</h3><p class='meta'>Les fiches publiques ne changent qu’après votre validation.</p></div></div>"+pending.map(row=>{
      const target=row.target_type==='site'?siteById(row.target_id):row.target_type==='sector'?sectorById(row.target_id):routeById(row.target_id);
      const title=target?(target.site_name||target.sector_name||target.route_name):'Fiche supprimée ou indisponible';
      const changes=Object.entries(row.proposed_changes||{}).map(([key,value])=>"<li><strong>"+esc(labelFor(key))+":</strong> "+esc(value===null?'Effacer':String(value))+"</li>").join('');
      return "<article class='community-map-proposal'><div class='row'><strong>"+esc(title)+"</strong><span class='pill'>"+esc(row.target_type)+"</span></div>"+(row.proposal_note?"<p>"+esc(row.proposal_note)+"</p>":'')+"<ul>"+changes+"</ul><div class='card-actions'><button class='btn tiny ghost' type='button' data-map-proposal-review='"+row.id+"'>Revoir la fiche</button><button class='btn tiny ghost' type='button' data-map-proposal-decision='reject' data-id='"+row.id+"'>Refuser</button><button class='btn tiny lime' type='button' data-map-proposal-decision='approve' data-id='"+row.id+"'>Approuver</button></div></article>";
    }).join('');
  };
  const render = () => {
    if (destroyed) return;
    const list = root.querySelector('#community-map-site-list');
    const detail = root.querySelector('#community-map-detail');
    const count = root.querySelector('#community-map-point-count');
    const filtered = filteredSites();
    if (list) list.innerHTML = filtered.length ? filtered.map(siteCard).join('') : "<p class='empty'>Aucun site ne correspond à cette recherche.</p>";
    if (detail) detail.innerHTML = detailMarkup(siteById(selectedSiteId));
    const proposalPanel=root.querySelector('#community-map-proposals');
    if(proposalPanel){proposalPanel.hidden=!isAdmin;proposalPanel.innerHTML=proposalPanelMarkup();}
    if (count) count.textContent = data.sites.length + " sites · " + data.sectors.length + " secteurs · " + data.routes.length + " voies · " + data.contributions.filter(row => row.visibility === 'community' || row.created_by === userId).length + " repères";
    root.querySelectorAll('[data-map-action]').forEach(button => {
      if (button.dataset.bound === '1') return;
      button.dataset.bound = '1';
    });
    renderMarkers();
  };
  const sitePopup = (site,positionKind='parking') => {
    const hasParking = validCoord(site.parking_latitude,site.parking_longitude);
    const positionLabel = positionKind === 'parking' && hasParking ? 'Parking GPS' : validCoord(site.latitude,site.longitude) ? 'Falaise / zone GPS · parking ' + (hasParking ? 'indiqué séparément' : 'non confirmé') : 'Position GPS à compléter';
    const sectorBlocks = sectorsFor(site.id).map(sector => {
      const routes = routesFor(sector.id);
      const routeItems = routes.length
        ? "<ul class='map-popup-routes'>" + routes.map(route =>
            "<li><button type='button' data-map-popup-select='route' data-id='" + route.id + "'>" + esc(route.route_name) + " · " + esc(route.grade || 'cotation à confirmer') + "</button></li>"
          ).join('') + "</ul>"
        : "<p class='meta'>Aucune voie enregistrée pour ce secteur.</p>";
      return "<div class='map-popup-sector'><div class='map-popup-sector-head'><strong data-no-translate>" + esc(sector.sector_name) + "</strong><span class='meta'>" + routes.length + " voie(s)</span></div><button type='button' data-map-popup-select='sector' data-id='" + sector.id + "'>Voir le secteur</button>" + routeItems + "</div>";
    }).join('');
    const contributions = contributionsFor(site.id);
    const contributionBlocks = contributions.map(row => "<div class='map-popup-sector'><strong data-no-translate>" + esc(row.title) + "</strong><p class='meta' data-no-translate>" + esc(row.description) + "</p>" + (row.source_url ? "<a href='" + esc(row.source_url) + "' target='_blank' rel='noopener noreferrer'>" + esc(row.source_name || 'Source') + " ↗</a>" : '') + "</div>").join('');
    return "<div class='map-popup-item'><strong data-no-translate>" + esc(site.site_name) + "</strong><span class='pill'>" + positionLabel + "</span>" +
      (site.parking_description ? "<p class='meta' data-no-translate>" + esc(site.parking_description) + "</p>" : '') +
      "<button type='button' data-map-popup-select='site' data-id='" + site.id + "'>Ouvrir la fiche complète</button>" +
      "<div class='map-popup-sector-list'><strong>Secteurs et voies liés à ce repère</strong>" + (sectorBlocks || "<p class='meta'>Aucun secteur enregistré.</p>") + "</div>" +
      (contributionBlocks ? "<div class='map-popup-sector-list'><strong>Repères et apports de la communauté</strong>" + contributionBlocks + "</div>" : '') + "</div>";
  };
  const syncSectorLabelVisibility = () => {
    if (!leafletMap) return;
    leafletMap.getContainer().classList.toggle('show-sector-labels',leafletMap.getZoom() >= 14);
  };
  const renderMarkers = () => {
    if (!leafletMap || !markerLayer) return;
    markerLayer.clearLayers();
    const visibleSites = filteredSites();
    const visibleSiteIds = new Set(visibleSites.map(site => site.id));
    const points = [];
    for (const site of visibleSites) {
      const parking = validCoord(site.parking_latitude,site.parking_longitude) ? [Number(site.parking_latitude),Number(site.parking_longitude)] : null;
      const crag = validCoord(site.latitude,site.longitude) ? [Number(site.latitude),Number(site.longitude)] : null;
      if (parking) points.push({type:'site',id:site.id,name:site.site_name,positionKind:'parking',lat:parking[0],lng:parking[1]});
      if (crag && (!parking || Math.abs(crag[0]-parking[0]) > 0.00012 || Math.abs(crag[1]-parking[1]) > 0.00012)) {
        points.push({type:'site',id:site.id,name:site.site_name,positionKind:'crag',lat:crag[0],lng:crag[1]});
      }
    }
    for (const sector of data.sectors) {
      if (!visibleSiteIds.has(sector.site_id) || !validCoord(sector.latitude,sector.longitude)) continue;
      points.push({type:'sector',id:sector.id,name:sector.sector_name,lat:Number(sector.latitude),lng:Number(sector.longitude)});
    }
    for (const row of data.contributions) {
      if (row.visibility !== 'community' && row.created_by !== userId) continue;
      if (row.site_id && !visibleSiteIds.has(row.site_id)) continue;
      if (!validCoord(row.latitude,row.longitude)) continue;
      points.push({type:'contribution',id:row.id,name:row.title,lat:Number(row.latitude),lng:Number(row.longitude)});
    }
    const groups = new Map();
    for (const point of points) {
      if (!validCoord(point.lat,point.lng)) continue;
      const key = Number(point.lat).toFixed(5) + ',' + Number(point.lng).toFixed(5);
      const list = groups.get(key) || [];
      list.push(point);groups.set(key,list);
    }
    const bounds = [];
    for (const group of groups.values()) {
      const first = group[0], latlng = [first.lat,first.lng];
      bounds.push(latlng);
      const sectorPoints = group.filter(point => point.type === 'sector');
      const categories = sectorPoints.map(point => sectorById(point.id)?.map_category || 'unknown');
      const sectorCategory = categories.length && categories.every(category => category === categories[0]) ? categories[0] : 'unknown';
      const isParking = group.some(point => point.positionKind === 'parking' || (point.type === 'contribution' && contributionById(point.id)?.marker_type === 'parking'));
      const markerClass = isParking ? 'is-parking' : sectorPoints.length ? (mapCategoryPinClasses[sectorCategory] || 'is-sector') : 'is-crag';
      const markerGlyph = isParking ? 'P' : sectorPoints.length ? ({boulder:'B',multipitch:'M',trad:'T'}[sectorCategory] || '⌖') : '⌖';
      const marker = window.L.marker(latlng,{icon:window.L.divIcon({
        className:'community-map-pin-host',
        html:"<span class='community-map-pin " + markerClass + "'><span>" + markerGlyph + "</span></span>",
        iconSize:[30,38],iconAnchor:[15,36],popupAnchor:[0,-32]
      })}).addTo(markerLayer);
      const popup = group.map(point => {
        if (point.type === 'site') {
          const site = siteById(point.id);
          return site ? sitePopup(site,point.positionKind) : '';
        }
        if (point.type === 'contribution') {
          const row = contributionById(point.id);
          if (!row) return '';
          const typeLabel = row.marker_type === 'parking' ? 'Parking' : row.marker_type === 'sector' ? 'Secteur' : row.marker_type === 'route' ? 'Voie' : row.marker_type === 'crag' ? 'Falaise / zone' : 'Observation';
          const basisLabel = row.entry_basis === 'personal_observation' ? 'Observation personnelle' : row.entry_basis === 'member_report' ? 'Information rapportée par un membre' : 'Donnée issue d’une source';
          return "<div class='map-popup-item'><strong data-no-translate>" + esc(row.title) + "</strong><span class='pill'>" + typeLabel + " · " + basisLabel + "</span><p data-no-translate>" + esc(row.description) + "</p>" + (row.source_url ? "<a href='" + esc(row.source_url) + "' target='_blank' rel='noopener noreferrer'>" + esc(row.source_name || 'Voir la source') + " ↗</a>" : '') + (row.site_id ? "<button type='button' data-map-popup-select='contribution' data-id='" + row.id + "'>Ouvrir la fiche associée</button>" : '') + "</div>";
        }
        const sector = sectorById(point.id);
        if (!sector) return '';
        const site = siteById(sector.site_id);
        const routes = routesFor(sector.id);
        return "<div class='map-popup-item'><strong data-no-translate>" + esc(sector.sector_name) + "</strong><span class='meta' data-no-translate>" + esc(site?.site_name || '') + "</span><button type='button' data-map-popup-select='sector' data-id='" + sector.id + "'>Voir le secteur</button>" +
          (routes.length ? "<ul class='map-popup-routes'>" + routes.map(route => "<li><button type='button' data-map-popup-select='route' data-id='" + route.id + "'>" + esc(route.route_name) + " · " + esc(route.grade || 'cotation à confirmer') + "</button></li>").join('') + "</ul>" : '') + "</div>";
      }).join("<hr class='map-popup-divider'>");
      marker.bindPopup(popup);
      const markerLabel=group.find(point=>point.type==='sector')?.name||'';
      if(markerLabel)marker.bindTooltip(esc(markerLabel),{permanent:true,direction:'top',offset:[0,-28],opacity:.98,className:'community-map-marker-label'});
      marker.on('click',() => {
        const siteId = group.find(point => point.type === 'site')?.id || data.contributions.find(row => group.some(point => point.type === 'contribution' && point.id === row.id))?.site_id;
        if (siteId) selectSite(siteId,false);
      });
    }
    if (bounds.length > 1) leafletMap.fitBounds(bounds,{padding:[44,44],maxZoom:12});
    else if (bounds.length === 1) leafletMap.setView(bounds[0],13);
    else leafletMap.setView([46.32,7.04],9);
    syncSectorLabelVisibility();
    setTimeout(() => leafletMap?.invalidateSize(),180);
  };
  const selectSite = (id,scroll = true) => {
    selectedSiteId = id;
    render();
    if (scroll) root.querySelector('#community-map-detail')?.scrollIntoView({behavior:'smooth',block:'start'});
  };
  const refresh = async (keepSelection = true) => {
    if (loading) return;
    loading = true;
    try {
      const results = await Promise.all([
        supabase.from('climb_map_sites').select('*').order('site_name').limit(250),
        supabase.from('climb_map_sectors').select('*').order('sector_name').limit(1000),
        supabase.from('climb_map_routes').select('*').order('route_name').limit(3000),
        supabase.from('climb_map_sources').select('*').order('checked_at',{ascending:false}).limit(3000),
        supabase.from('climb_map_feedback').select('*').limit(5000),
        supabase.from('climb_map_comments').select('*').order('created_at',{ascending:false}).limit(3000),
        supabase.from('climb_map_contributions').select('*').order('created_at',{ascending:false}).limit(3000),
        supabase.from('ascents').select('map_route_id,climbed_on,grade,status,style,attempt_count,public_comment').eq('visibility','community').not('map_route_id','is',null).order('climbed_on',{ascending:false}).limit(5000),
        supabase.from('climb_map_edit_proposals').select('*').order('created_at',{ascending:false}).limit(500)
      ]);
      const error = results.find(result => result.error)?.error;
      if (error) throw error;
      data = {sites:results[0].data||[],sectors:results[1].data||[],routes:results[2].data||[],sources:results[3].data||[],feedback:results[4].data||[],comments:results[5].data||[],contributions:results[6].data||[],ascents:results[7].data||[],proposals:results[8].data||[]};
      if (!keepSelection || !data.sites.some(site => site.id === selectedSiteId)) {
        const params=new URLSearchParams(location.search);
        const requestedRoute=data.routes.find(row=>row.id===params.get('route_id'));
        const requestedSector=data.sectors.find(row=>row.id===(params.get('sector_id')||requestedRoute?.sector_id));
        const requestedSiteId=params.get('site_id')||requestedSector?.site_id;
        const routeName=params.get('route_name'),sectorName=params.get('sector_name'),siteName=params.get('site_name');
        let namedMatches=routeName?data.routes.filter(row=>String(row.route_name||'').toLocaleLowerCase('fr')===routeName.toLocaleLowerCase('fr')):[];
        if(sectorName)namedMatches=namedMatches.filter(row=>String(sectorById(row.sector_id)?.sector_name||'').toLocaleLowerCase('fr')===sectorName.toLocaleLowerCase('fr'));
        if(siteName)namedMatches=namedMatches.filter(row=>String(siteById(sectorById(row.sector_id)?.site_id)?.site_name||'').toLocaleLowerCase('fr')===siteName.toLocaleLowerCase('fr'));
        const namedRouteMatch=namedMatches.length===1?namedMatches[0]:null,namedSector=data.sectors.find(row=>row.id===namedRouteMatch?.sector_id);
        const namedSite=namedSector&&data.sites.find(row=>row.id===namedSector.site_id);
        const requestedSite=data.sites.find(row=>row.id===requestedSiteId)||namedSite||data.sites.find(row=>row.site_name===siteName)||null;
        selectedSiteId=requestedRoute?data.sectors.find(row=>row.id===requestedRoute.sector_id)?.site_id||null:namedRouteMatch?namedSector?.site_id||null:requestedSector?.site_id||requestedSite?.id||data.sites[0]?.id||null;
        if(!requestedRoute&&!requestedSector&&!namedRouteMatch&&routeName){const search=root.querySelector('#community-map-search');if(search)search.value=routeName;}
      }
      render();
      if(!keepSelection){
        const params=new URLSearchParams(location.search),route=data.routes.find(row=>row.id===params.get('route_id'));
        const sectorId=params.get('sector_id'),routeName=params.get('route_name');
        let routeTarget=route;
        if(!routeTarget&&routeName){const matches=data.routes.filter(row=>row.route_name.toLocaleLowerCase('fr')===routeName.toLocaleLowerCase('fr')&&(!params.get('sector_name')||sectorById(row.sector_id)?.sector_name===params.get('sector_name'))&&(!params.get('site_name')||siteById(sectorById(row.sector_id)?.site_id)?.site_name===params.get('site_name')));if(matches.length===1)routeTarget=matches[0];}
        const routeId=routeTarget?.id;
        if(routeId||sectorId)setTimeout(()=>root.querySelector(routeId?'#community-map-route-'+routeId:'#community-map-sector-'+sectorId)?.scrollIntoView({behavior:'smooth',block:'start'}),180);
      }
    } catch (error) {
      tell(error?.message || 'Impossible de charger la cartographie communautaire.',true);
    } finally { loading = false; }
  };
  const closeModal = wrap => {
    const maps = wrap?._pickerMaps || [];
    maps.forEach(map => { try { map.remove(); } catch {} });
    if (wrap) { wrap._pickerMaps = []; wrap._pickerSetters = {}; }
    wrap?.remove();
  };
  const addSource = async (type,id,url,note,sourceName) => {
    if (!url) return;
    sourceType(url);
    const payload = {created_by:userId,target_type:type,target_id:id,field_key:'__record__',source_name:sourceName || 'Source ajoutée par un membre',source_url:url,source_type:'community',note:note || 'Source proposée par un membre de la communauté.',checked_at:new Date().toISOString()};
    const {error} = await supabase.from('climb_map_sources').upsert(payload,{onConflict:'target_type,target_id,field_key,source_url'});
    if (error) throw error;
  };
  const parseNullableNumber = (fd,key) => {
    const raw = String(fd.get(key) ?? '').trim();
    return raw === '' ? null : Number(raw);
  };
  const openPicker = (wrap,nodeId,latInput,lngInput) => {
    const node = wrap.querySelector('#' + nodeId);
    if (!node || !window.L) return;
    const lat = wrap.querySelector('[name="' + latInput + '"]');
    const lng = wrap.querySelector('[name="' + lngInput + '"]');
    const has = lat?.value && lng?.value && validCoord(lat.value,lng.value);
    const centre = has ? [Number(lat.value),Number(lng.value)] : [46.28,7.05];
    const picker = window.L.map(node).setView(centre,has ? 14 : 8);
    window.L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© OpenStreetMap'}).addTo(picker);
    let marker = has ? window.L.marker(centre).addTo(picker) : null;
    const setPosition = (p) => {
      lat.value = Number(p.lat).toFixed(6);lng.value = Number(p.lng).toFixed(6);
      if (marker) marker.setLatLng(p); else marker = window.L.marker(p).addTo(picker);
      picker.setView(p,Math.max(14,picker.getZoom()));
    };
    picker.on('click',event => setPosition(event.latlng));
    wrap._pickerSetters ||= {};
    wrap._pickerSetters[nodeId] = setPosition;
    wrap._pickerMaps ||= [];
    wrap._pickerMaps.push(picker);
    setTimeout(() => picker.invalidateSize(),120);
  };
  const wireCurrentLocation = (wrap,buttonId,latInput,lngInput,pickerId) => {
    wrap.querySelector('#' + buttonId)?.addEventListener('click',() => {
      const button = wrap.querySelector('#' + buttonId);
      const lat = wrap.querySelector('[name="' + latInput + '"]');
      const lng = wrap.querySelector('[name="' + lngInput + '"]');
      if (!navigator.geolocation) { tell('La géolocalisation n’est pas disponible sur cet appareil.',true);return; }
      button.disabled = true;
      navigator.geolocation.getCurrentPosition(position => {
        lat.value = position.coords.latitude.toFixed(6);lng.value = position.coords.longitude.toFixed(6);button.disabled = false;
        const setPosition = wrap._pickerSetters?.[pickerId];
        if (setPosition) setPosition({lat:position.coords.latitude,lng:position.coords.longitude});
      },error => { button.disabled=false;tell(error.code === 1 ? 'Autorisez l’accès à la position dans les réglages du navigateur.' : 'Impossible de récupérer votre position GPS.',true); },{enableHighAccuracy:true,timeout:15000,maximumAge:15000});
    });
  };
  const openForm = (title,body,kind,item = null,context = {}) => {
    const wrap = document.createElement('div');
    wrap.className = 'modal-backdrop';
    wrap.innerHTML = "<section class='modal community-map-form-modal'><div class='modal-head'><div><div class='eyebrow'>CARTOGRAPHIE COMMUNAUTAIRE</div><h2>" + esc(title) + "</h2></div><button class='icon-btn' type='button' data-map-close>✕</button></div>" + body + "</section>";
    document.body.append(wrap);
    const form = wrap.querySelector('form');
    if(context.proposal && form){
      const note=document.createElement('label');note.className='field wide proposal-note';
      note.innerHTML="<span>Motif ou précision (facultatif)</span><textarea class='textarea' name='proposal_note' maxlength='1200' placeholder='Expliquez ce qui doit être corrigé ou complété…'></textarea>";
      form.querySelector('.form-actions')?.before(note);
      const submit=form.querySelector('[type="submit"]');if(submit)submit.textContent='Envoyer la proposition';
    }
    wrap.addEventListener('click',event => { if (event.target === wrap || event.target.closest('[data-map-close]')) closeModal(wrap); });
    if (kind !== 'comment') form?.addEventListener('submit',async event => {
      event.preventDefault();
      const button = form.querySelector('[type="submit"]');
      button.disabled = true;
      try {
        const fd = new FormData(form);
        let payload = {};
        let table = '';
        let type = '';
        let targetId = null;
        if (kind === 'site') {
          table = 'climb_map_sites';type = 'site';
          payload = {
            created_by:userId,site_name:String(fd.get('site_name')||'').trim(),
            region:String(fd.get('region')||'').trim() || null,canton:String(fd.get('canton')||'').trim() || null,
            country:String(fd.get('country')||'Suisse').trim() || 'Suisse',municipality:String(fd.get('municipality')||'').trim() || null,
            latitude:parseNullableNumber(fd,'latitude'),longitude:parseNullableNumber(fd,'longitude'),
            parking_latitude:parseNullableNumber(fd,'parking_latitude'),parking_longitude:parseNullableNumber(fd,'parking_longitude'),
            parking_description:String(fd.get('parking_description')||'').trim() || null,
            access_description:String(fd.get('access_description')||'').trim() || null,
            access_restrictions:String(fd.get('access_restrictions')||'').trim() || null,
            recommendations:String(fd.get('recommendations')||'').trim() || null,
            approach_minutes:parseNullableNumber(fd,'approach_minutes'),altitude_m:parseNullableNumber(fd,'altitude_m'),
            rock_type:String(fd.get('rock_type')||'').trim() || null,topo_url:String(fd.get('source_url')||'').trim() || null,verification_status:'needs_review'
          };
        } else if (kind === 'sector') {
          table = 'climb_map_sectors';type = 'sector';
          payload = {
            created_by:userId,site_id:context.site.id,sector_name:String(fd.get('sector_name')||'').trim(),
            description:String(fd.get('description')||'').trim() || null,
            latitude:parseNullableNumber(fd,'latitude'),longitude:parseNullableNumber(fd,'longitude'),
            map_category:String(fd.get('map_category')||'unknown'),
            orientation:String(fd.get('orientation')||'').trim() || null,
            sun_hours_summer:String(fd.get('sun_hours_summer')||'').trim() || null,
            sun_hours_winter:String(fd.get('sun_hours_winter')||'').trim() || null,
            approach_minutes:parseNullableNumber(fd,'approach_minutes'),altitude_m:parseNullableNumber(fd,'altitude_m'),
            rock_type:String(fd.get('rock_type')||'').trim() || null,
            access_notes:String(fd.get('access_notes')||'').trim() || null,
            access_restrictions:String(fd.get('access_restrictions')||'').trim() || null,
            recommendations:String(fd.get('recommendations')||'').trim() || null,
            verification_status:'needs_review'
          };
        } else if (kind === 'contribution') {
          table = 'climb_map_contributions';type = 'contribution';
          payload = {
            created_by:userId,site_id:String(fd.get('site_id')||'').trim() || null,
            sector_id:String(fd.get('sector_id')||'').trim() || null,route_id:String(fd.get('route_id')||'').trim() || null,
            marker_type:String(fd.get('marker_type')||'observation'),entry_basis:String(fd.get('entry_basis')||'source_research'),
            visibility:String(fd.get('visibility')||'community'),title:String(fd.get('title')||'').trim(),description:String(fd.get('description')||'').trim(),
            latitude:parseNullableNumber(fd,'latitude'),longitude:parseNullableNumber(fd,'longitude'),
            source_name:String(fd.get('source_name')||'').trim() || null,source_url:String(fd.get('source_url')||'').trim() || null
          };
          if (!validCoord(payload.latitude,payload.longitude)) throw new Error('Choisissez un point GPS sur la carte ou avec le bouton de position actuelle.');
        } else if (kind === 'route') {
          table = 'climb_map_routes';type = 'route';
          payload = {
            created_by:userId,sector_id:context.sector.id,route_name:String(fd.get('route_name')||'').trim(),
            grade:String(fd.get('grade')||'').trim() || null,grade_system:'French',
            discipline:String(fd.get('discipline')||'').trim() || null,
            length_m:parseNullableNumber(fd,'length_m'),pitches:parseNullableNumber(fd,'pitches'),
            bolts_count:parseNullableNumber(fd,'bolts_count'),anchor_type:String(fd.get('anchor_type')||'').trim() || null,
            equipped_by:String(fd.get('equipped_by')||'').trim() || null,
            opened_year:parseNullableNumber(fd,'opened_year'),rebolted_year:parseNullableNumber(fd,'rebolted_year'),
            rebolted_by:String(fd.get('rebolted_by')||'').trim() || null,
            rebolting_notes:String(fd.get('rebolting_notes')||'').trim() || null,
            route_notes:normalizeGpsCentreApproxNote(fd.get('route_notes')),
            source_url:String(fd.get('source_url')||'').trim() || null,
            verification_status:'needs_review'
          };
        }
        if(context.proposal){
          const allowed={
            site:['site_name','region','canton','country','municipality','latitude','longitude','parking_latitude','parking_longitude','parking_description','access_description','access_restrictions','recommendations','approach_minutes','altitude_m','rock_type','topo_url'],
            sector:['sector_name','description','latitude','longitude','map_category','orientation','sun_hours_summer','sun_hours_winter','approach_minutes','altitude_m','rock_type','access_notes','access_restrictions','recommendations'],
            route:['route_name','grade','discipline','length_m','pitches','bolts_count','anchor_type','equipped_by','opened_year','rebolted_year','rebolted_by','rebolting_notes','route_notes','source_url']
          };
          const proposedChanges=Object.fromEntries(allowed[type].filter(key=>{
            if(!Object.prototype.hasOwnProperty.call(payload,key))return false;
            const before=item[key]??null,after=payload[key];
            const normalizedBefore=typeof after==='number'&&before!==null?Number(before):before;
            return JSON.stringify(normalizedBefore)!==JSON.stringify(after);
          }).map(key=>[key,payload[key]]));
          if(!Object.keys(proposedChanges).length)throw new Error('Aucun changement à proposer.');
          const {error}=await supabase.from('climb_map_edit_proposals').insert({created_by:userId,target_type:type,target_id:item.id,target_updated_at:item.updated_at,proposed_changes:proposedChanges,proposal_note:String(fd.get('proposal_note')||'').trim()||null});
          if(error)throw error;
          closeModal(wrap);await refresh(true);tell('Proposition envoyée. La fiche reste inchangée jusqu’à validation.');return;
        }
        const isEdit = Boolean(item);
        let result;
        if (isEdit) { delete payload.created_by; payload.updated_at=new Date().toISOString(); result = await supabase.from(table).update(payload).eq('id',item.id).select().single(); }
        else result = await supabase.from(table).insert(payload).select().single();
        if (result.error) throw result.error;
        targetId = result.data.id;
        const sourceUrl = kind === 'route' ? payload.source_url : String(fd.get('source_url')||'').trim();
        const sourceName = String(fd.get('source_name')||'').trim();
        if (sourceUrl && kind !== 'contribution') await addSource(type,targetId,sourceUrl,'Source fournie avec la fiche; à consulter et confirmer.',sourceName);
        closeModal(wrap);
        if (kind === 'site') selectedSiteId = targetId;
        if (kind === 'sector') selectedSiteId = context.site.id;
        if (kind === 'route') selectedSiteId = context.site.id;
        if (kind === 'contribution' && payload.site_id) selectedSiteId = payload.site_id;
        await refresh(true);
        tell(isEdit ? 'Fiche mise à jour.' : 'Fiche ajoutée à la cartographie.');
      } catch (error) {
        tell(error?.message || 'Impossible d’enregistrer cette fiche.',true);
        button.disabled = false;
      }
    });
    return wrap;
  };
  const contributionForm = (siteId = null) => {
    const siteOptions = data.sites.map(site => "<option value='" + site.id + "'" + (site.id === siteId ? ' selected' : '') + ">" + esc(site.site_name) + "</option>").join('');
    const sectorOptions = data.sectors.map(sector => "<option value='" + sector.id + "'>" + esc(siteById(sector.site_id)?.site_name || 'Site') + " — " + esc(sector.sector_name) + "</option>").join('');
    const routeOptions = data.routes.map(route => "<option value='" + route.id + "'>" + esc(sectorById(route.sector_id)?.sector_name || 'Secteur') + " — " + esc(route.route_name) + (route.grade ? ' (' + esc(route.grade) + ')' : '') + "</option>").join('');
    const body = "<form><div class='form-grid'>" +
      "<label class='field wide'>Titre du repère *<input class='input' name='title' required maxlength='160' placeholder='Ex. Parking principal, accès au secteur, état d’une voie…'></label>" +
      "<label class='field'>Type de repère<select class='select' name='marker_type'><option value='parking'>Parking</option><option value='crag'>Falaise / zone</option><option value='sector'>Secteur</option><option value='route'>Voie</option><option value='observation' selected>Observation / conseil</option></select></label>" +
      "<label class='field'>Origine de l’information<select class='select' name='entry_basis'><option value='source_research' selected>Topo / source consultée</option><option value='personal_observation'>Observation personnelle sur place</option><option value='member_report'>Information rapportée par un membre</option></select></label>" +
      "<label class='field wide'>Site associé (facultatif)<select class='select' name='site_id'><option value=''>Aucun site lié</option>" + siteOptions + "</select></label>" +
      "<label class='field'>Secteur associé (facultatif)<select class='select' name='sector_id'><option value=''>Aucun secteur lié</option>" + sectorOptions + "</select></label>" +
      "<label class='field'>Voie associée (facultatif)<select class='select' name='route_id'><option value=''>Aucune voie liée</option>" + routeOptions + "</select></label>" +
      "<div class='field wide'><strong>Position GPS du repère</strong><p class='meta'>Cliquez sur la carte à l’emplacement exact ou utilisez votre GPS si vous êtes sur place.</p><div class='map-tools'><button class='btn small ghost' type='button' id='contribution-current-location'>◎ Utiliser ma position</button></div><div id='map-contribution-picker' class='community-map-picker'></div></div>" +
      "<label class='field'>Latitude *<input class='input' name='latitude' type='number' step='any' inputmode='decimal' required></label><label class='field'>Longitude *<input class='input' name='longitude' type='number' step='any' inputmode='decimal' required></label>" +
      "<label class='field wide'>Information à partager *<textarea class='textarea' name='description' required maxlength='2000' rows='4' placeholder='Parking autorisé, approche, orientation, conditions du rocher, relais, point à vérifier…'></textarea></label>" +
      "<label class='field wide'>Nom de la source (facultatif)<input class='input' name='source_name' placeholder='Ex. topo CAS, association, guide…'></label>" +
      "<label class='field wide'>Lien vers la source (facultatif)<input class='input' name='source_url' type='url' placeholder='https://…'></label>" +
      "<label class='field wide'>Visibilité<select class='select' name='visibility'><option value='community' selected>Partager avec la communauté bêta</option><option value='private'>Garder privé</option></select></label>" +
      "</div><div class='notice'>Choisissez « Observation personnelle » uniquement pour une information constatée sur place. Les repères initiales sont identifiées comme des données compilées depuis des sources.</div><div class='form-actions'><button class='btn ghost' type='button' data-map-close>Annuler</button><button class='btn lime' type='submit'>Ajouter le repère à la carte</button></div></form>";
    const wrap = openForm('Ajouter une repère GPS',body,'contribution',null,{});
    openPicker(wrap,'map-contribution-picker','latitude','longitude');
    wireCurrentLocation(wrap,'contribution-current-location','latitude','longitude','map-contribution-picker');
  };
  const siteForm = (item = null,proposal = false) => {
    const r = item || {};
    const val = (key) => esc(r[key] ?? '');
    const body = "<form><div class='form-grid'>" +
      "<label class='field wide'>Nom du site *<input class='input' name='site_name' required maxlength='150' value='" + val('site_name') + "' placeholder='Ex. Saint-Triphon'></label>" +
      "<label class='field'>Région<input class='input' name='region' value='" + val('region') + "' placeholder='Ex. Chablais vaudois'></label>" +
      "<label class='field'>Commune<input class='input' name='municipality' value='" + val('municipality') + "'></label>" +
      "<label class='field'>Canton<input class='input' name='canton' value='" + val('canton') + "'></label>" +
      "<label class='field'>Pays<input class='input' name='country' value='" + val('country') + "'></label>" +
      "<div class='field wide'><strong>Position du site</strong><p class='meta'>Touchez la carte ou utilisez le GPS. Les coordonnées de parking se saisissent séparément ci-dessous.</p><div class='map-tools'><button class='btn small ghost' type='button' id='site-current-location'>◎ Utiliser ma position</button></div><div id='map-site-picker' class='community-map-picker'></div></div>" +
      "<label class='field'>Latitude du site<input class='input' name='latitude' type='number' step='any' inputmode='decimal' value='" + val('latitude') + "'></label>" +
      "<label class='field'>Longitude du site<input class='input' name='longitude' type='number' step='any' inputmode='decimal' value='" + val('longitude') + "'></label>" +
      "<h3 class='wide'>Parking et accès</h3>" +
      "<label class='field'>Latitude du parking<input class='input' name='parking_latitude' type='number' step='any' inputmode='decimal' value='" + val('parking_latitude') + "'></label>" +
      "<label class='field'>Longitude du parking<input class='input' name='parking_longitude' type='number' step='any' inputmode='decimal' value='" + val('parking_longitude') + "'></label>" +
      "<div class='field wide'><strong>Position du parking sur la carte</strong><div class='map-tools'><button class='btn small ghost' type='button' id='parking-current-location'>◎ Utiliser ma position</button></div><div id='map-parking-picker' class='community-map-picker'></div></div>" +
      "<label class='field wide'>Informations parking<textarea class='textarea' name='parking_description'>" + val('parking_description') + "</textarea></label>" +
      "<label class='field wide'>Accès et approche<textarea class='textarea' name='access_description'>" + val('access_description') + "</textarea></label>" +
      "<label class='field wide'>Restrictions et règles<textarea class='textarea' name='access_restrictions'>" + val('access_restrictions') + "</textarea></label>" +
      "<label class='field wide'>Recommandations<textarea class='textarea' name='recommendations'>" + val('recommendations') + "</textarea></label>" +
      "<label class='field'>Temps d’approche à pied (min)<input class='input' name='approach_minutes' type='number' min='0' max='1440' value='" + val('approach_minutes') + "'></label>" +
      "<label class='field'>Altitude (m)<input class='input' name='altitude_m' type='number' min='-500' max='9000' value='" + val('altitude_m') + "'></label>" +
      "<label class='field'>Nature du rocher<input class='input' name='rock_type' value='" + val('rock_type') + "'></label>" +
      "<label class='field wide'>Nom de la source<input class='input' name='source_name' value='" + val('source_name') + "' placeholder='Ex. topo officiel, CAS, association…'></label>" +
      "<label class='field wide'>Lien vers le topo ou la source<input class='input' name='source_url' type='url' value='" + val('topo_url') + "' placeholder='https://…'></label>" +
      "</div><div class='notice'>Une fiche est partagée avec les membres de la bêta. Les coordonnées GPS restent dans cet espace privé, non indexé publiquement.</div><div class='form-actions'><button class='btn ghost' type='button' data-map-close>Annuler</button><button class='btn lime' type='submit'>Enregistrer le site</button></div></form>";
    const wrap = openForm(item ? (proposal?'Proposer une modification du site':'Modifier le site') : 'Ajouter un site',body,'site',item,{proposal});
    openPicker(wrap,'map-site-picker','latitude','longitude');
    wireCurrentLocation(wrap,'site-current-location','latitude','longitude','map-site-picker');
    openPicker(wrap,'map-parking-picker','parking_latitude','parking_longitude');
    wireCurrentLocation(wrap,'parking-current-location','parking_latitude','parking_longitude','map-parking-picker');
  };
  const sectorForm = (site,item = null,proposal = false) => {
    const r=item||{},val=key=>esc(r[key]??'');
    const categoryOptions = [['unknown','Non renseigné'],['sport','Couenne équipée'],['boulder','Bloc'],['multipitch','Grande voie'],['trad','Trad / autoprotection'],['mixed','Mixte']].map(([value,label]) => "<option value='" + value + "'" + ((r.map_category || 'unknown') === value ? ' selected' : '') + ">" + label + "</option>").join('');
    const body = "<form><div class='form-grid'>" +
      "<div class='notice wide'>Site : <strong data-no-translate>" + esc(site.site_name) + "</strong></div>" +
      "<label class='field wide'>Nom du secteur *<input class='input' name='sector_name' required maxlength='150' value='" + val('sector_name') + "'></label>" +
      "<label class='field wide'>Description<textarea class='textarea' name='description'>" + val('description') + "</textarea></label>" +
      "<div class='field wide'><strong>Position du secteur (facultatif)</strong><div class='map-tools'><button class='btn small ghost' type='button' id='sector-current-location'>◎ Utiliser ma position</button></div><div id='map-sector-picker' class='community-map-picker'></div></div>" +
      "<label class='field'>Latitude<input class='input' name='latitude' type='number' step='any' inputmode='decimal' value='" + val('latitude') + "'></label>" +
      "<label class='field'>Longitude<input class='input' name='longitude' type='number' step='any' inputmode='decimal' value='" + val('longitude') + "'></label>" +
      "<label class='field'>Type de secteur sur la carte<select class='select' name='map_category'>" + categoryOptions + "</select></label>" +
      "<label class='field'>Orientation<input class='input' name='orientation' value='" + val('orientation') + "' placeholder='N, NE, E, SE, S, SW, W, NW'></label>" +
      "<label class='field'>Temps d’approche (min)<input class='input' name='approach_minutes' type='number' min='0' max='1440' value='" + val('approach_minutes') + "'></label>" +
      "<label class='field'>Ensoleillement en été<input class='input' name='sun_hours_summer' value='" + val('sun_hours_summer') + "' placeholder='Ex. soleil dès 10 h · estimation'></label>" +
      "<label class='field'>Ensoleillement en hiver<input class='input' name='sun_hours_winter' value='" + val('sun_hours_winter') + "' placeholder='Ex. ombre jusqu’à 12 h · estimation'></label>" +
      "<label class='field'>Altitude (m)<input class='input' name='altitude_m' type='number' min='-500' max='9000' value='" + val('altitude_m') + "'></label>" +
      "<label class='field'>Nature du rocher<input class='input' name='rock_type' value='" + val('rock_type') + "'></label>" +
      "<label class='field wide'>Approche, accès et remarques<textarea class='textarea' name='access_notes'>" + val('access_notes') + "</textarea></label>" +
      "<label class='field wide'>Restrictions<textarea class='textarea' name='access_restrictions'>" + val('access_restrictions') + "</textarea></label>" +
      "<label class='field wide'>Recommandations<textarea class='textarea' name='recommendations'>" + val('recommendations') + "</textarea></label>" +
      "<label class='field wide'>Nom de la source<input class='input' name='source_name' placeholder='Ex. topo officiel, CAS, association…'></label>" +
      "<label class='field wide'>Lien vers la source<input class='input' name='source_url' type='url' placeholder='https://…'></label>" +
      "</div><div class='notice'>Ne renseignez un horaire de soleil que s’il est sourcé ou clairement présenté comme une estimation.</div><div class='form-actions'><button class='btn ghost' type='button' data-map-close>Annuler</button><button class='btn lime' type='submit'>Enregistrer le secteur</button></div></form>";
    const wrap = openForm(item ? (proposal?'Proposer une modification du secteur':'Modifier le secteur') : 'Ajouter un secteur',body,'sector',item,{site,proposal});
    openPicker(wrap,'map-sector-picker','latitude','longitude');
    wireCurrentLocation(wrap,'sector-current-location','latitude','longitude','map-sector-picker');
  };
  const routeForm = (sector,item = null,proposal = false) => {
    const r=item||{},val=key=>key==='route_notes' && isGpsCentreApproxNote(r[key]) ? esc(window.VH_I18N?.translate(gpsCentreApproxNote.fr) || gpsCentreApproxNote.fr) : esc(r[key]??'');
    const disciplineOptions = [
      ['sport','Couenne / sportive'],['multipitch','Grande voie'],['trad','Traditionnelle'],['boulder','Bloc'],['other','Autre / non précisé']
    ].map(([value,label]) => "<option value='" + value + "'" + ((r.discipline || 'sport') === value ? ' selected' : '') + ">" + label + "</option>").join('');
    const body = "<form><div class='form-grid'>" +
      "<div class='notice wide'>Secteur : <strong data-no-translate>" + esc(sector.sector_name) + "</strong></div>" +
      "<label class='field wide'>Nom de la voie *<input class='input' name='route_name' required maxlength='150' value='" + val('route_name') + "'></label>" +
      "<label class='field'>Cotation<input class='input' name='grade' value='" + val('grade') + "' placeholder='Ex. 6b+, 5c&gt;5a'></label>" +
      "<label class='field'>Discipline<select class='select' name='discipline'>" + disciplineOptions + "</select></label>" +
      "<label class='field'>Longueur totale (m)<input class='input' name='length_m' type='number' min='1' max='3000' value='" + val('length_m') + "'></label>" +
      "<label class='field'>Nombre de longueurs<input class='input' name='pitches' type='number' min='1' max='100' value='" + val('pitches') + "'></label>" +
      "<label class='field'>Nombre de points d’équipement<input class='input' name='bolts_count' type='number' min='0' max='500' value='" + val('bolts_count') + "'></label>" +
      "<label class='field'>Type de relais<input class='input' name='anchor_type' value='" + val('anchor_type') + "' placeholder='Chaîne, deux points, moulinette…'></label>" +
      "<label class='field'>Équipé par<input class='input' name='equipped_by' value='" + val('equipped_by') + "'></label>" +
      "<label class='field'>Année d’ouverture<input class='input' name='opened_year' type='number' min='1800' max='2100' value='" + val('opened_year') + "'></label>" +
      "<label class='field'>Année du rééquipement<input class='input' name='rebolted_year' type='number' min='1800' max='2100' value='" + val('rebolted_year') + "'></label>" +
      "<label class='field'>Rééquipement par<input class='input' name='rebolted_by' value='" + val('rebolted_by') + "'></label>" +
      "<label class='field wide'>Détails du rééquipement<textarea class='textarea' name='rebolting_notes'>" + val('rebolting_notes') + "</textarea></label>" +
      "<label class='field wide'>Description et remarques<textarea class='textarea' name='route_notes'>" + val('route_notes') + "</textarea></label>" +
      "<label class='field wide'>Nom de la source<input class='input' name='source_name' placeholder='Ex. topo officiel, CAS, association…'></label>" +
      "<label class='field wide'>Lien vers la source<input class='input' name='source_url' type='url' value='" + val('source_url') + "' placeholder='https://…'></label>" +
      "</div><div class='notice'>Laissez vides les points, le type de relais, l’équipeur ou les dates lorsqu’ils ne sont pas confirmés par une source fiable.</div><div class='form-actions'><button class='btn ghost' type='button' data-map-close>Annuler</button><button class='btn lime' type='submit'>Enregistrer la voie</button></div></form>";
    openForm(item ? (proposal?'Proposer une modification de la voie':'Modifier la voie') : 'Ajouter une voie',body,'route',item,{sector,site:siteById(sector.site_id),proposal});
  };
  const commentForm = (type,id) => {
    const body = "<form><p>Votre commentaire est partagé avec la communauté par défaut. Vous pouvez choisir de le garder privé.</p><label class='field wide'>Commentaire<textarea class='textarea' name='content' required maxlength='1200' rows='4' placeholder='Conditions récentes, précision sur le parking, remarque sur l’équipement…'></textarea></label><label class='field wide'>Visibilité<select class='select' name='visibility'><option value='community' selected>Partager avec la communauté bêta</option><option value='private'>Privé · moi seul</option></select></label><div class='form-actions'><button class='btn ghost' type='button' data-map-close>Annuler</button><button class='btn lime' type='submit'>Enregistrer le commentaire</button></div></form>";
    const wrap = openForm('Ajouter un commentaire',body,'comment',null,{type,id});
    wrap.querySelector('form').addEventListener('submit',async event => {
      event.preventDefault();
      const form=event.currentTarget,button=form.querySelector('[type="submit"]'),fd=new FormData(form);
      button.disabled=true;
      try {
        const {error}=await supabase.from('climb_map_comments').insert({user_id:userId,target_type:type,target_id:id,content:String(fd.get('content')||'').trim(),visibility:fd.get('visibility')});
        if(error)throw error;
        closeModal(wrap);await refresh(true);tell('Commentaire enregistré.');
      } catch(error){tell(error?.message||'Impossible d’enregistrer le commentaire.',true);button.disabled=false;}
    });
  };
  const toggleVote = async (type,id,key,vote) => {
    try {
      const existing = feedbackFor(type,id,key).find(row => row.user_id === userId);
      let result;
      if (existing?.vote === vote) result = await supabase.from('climb_map_feedback').delete().eq('id',existing.id);
      else result = await supabase.from('climb_map_feedback').upsert({user_id:userId,target_type:type,target_id:id,field_key:key,vote},{onConflict:'user_id,target_type,target_id,field_key'});
      if (result.error) throw result.error;
      await refresh(true);
      tell(existing?.vote === vote ? 'Votre avis a été retiré.' : 'Votre avis a été enregistré.');
    } catch(error) { tell(error?.message||'Impossible d’enregistrer votre avis.',true); }
  };
  root.addEventListener('click',event => {
    const popupButton = event.target.closest('[data-map-popup-select]');
    if (popupButton) {
      const type=popupButton.dataset.mapPopupSelect,id=popupButton.dataset.id;
      if (type === 'site') selectSite(id);
      else if (type === 'sector') {
        const sector=sectorById(id);
        if (sector) { selectSite(sector.site_id,false); setTimeout(()=>root.querySelector('#community-map-sector-'+id)?.scrollIntoView({behavior:'smooth',block:'start'}),80); }
      } else if (type === 'route') {
        const route=routeById(id),sector=route&&sectorById(route.sector_id);
        if (route&&sector) { selectSite(sector.site_id,false); setTimeout(()=>root.querySelector('#community-map-route-'+id)?.scrollIntoView({behavior:'smooth',block:'start'}),80); }
      } else if (type === 'contribution') {
        const row=contributionById(id);
        if (row?.site_id) selectSite(row.site_id);
      }
      return;
    }
    const decisionButton=event.target.closest('[data-map-proposal-decision]');
    if(decisionButton){
      const action=decisionButton.dataset.mapProposalDecision,id=decisionButton.dataset.id;decisionButton.disabled=true;
      supabase.rpc('review_climb_map_edit_proposal',{p_proposal_id:id,p_action:action,p_review_note:null})
        .then(async({error})=>{if(error)throw error;await refresh(true);tell(action==='approve'?'Proposition approuvée. La fiche a été mise à jour.':'Proposition refusée.');})
        .catch(error=>{decisionButton.disabled=false;tell(error?.message||'Impossible de traiter cette proposition.',true);});
      return;
    }
    const reviewButton=event.target.closest('[data-map-proposal-review]');
    if(reviewButton){const proposal=data.proposals.find(row=>row.id===reviewButton.dataset.mapProposalReview);if(proposal){const target=proposal.target_type==='site'?siteById(proposal.target_id):proposal.target_type==='sector'?sectorById(proposal.target_id):routeById(proposal.target_id);if(proposal.target_type==='site'&&target)siteForm(target);else if(proposal.target_type==='sector'&&target)sectorForm(siteById(target.site_id),target);else if(proposal.target_type==='route'&&target)routeForm(sectorById(target.sector_id),target);}return;}
    const button = event.target.closest('[data-map-action]');
    if (!button) return;
    const action = button.dataset.mapAction;
    if (action === 'refresh') { refresh(true); return; }
    if (action === 'select-site') { selectSite(button.dataset.id); return; }
    if (action === 'add-site') { siteForm(); return; }
    if (action === 'add-contribution') { contributionForm(button.dataset.siteId || null); return; }
    if (action === 'edit-site') { const item=siteById(button.dataset.id);if(item)siteForm(item);return; }
    if (action === 'add-sector') { const site=siteById(button.dataset.siteId);if(site)sectorForm(site);return; }
    if (action === 'edit-sector') { const item=sectorById(button.dataset.id),site=item&&siteById(item.site_id);if(item&&site)sectorForm(site,item);return; }
    if (action === 'add-route') { const sector=sectorById(button.dataset.sectorId);if(sector)routeForm(sector);return; }
    if (action === 'edit-route') { const item=routeById(button.dataset.id),sector=item&&sectorById(item.sector_id);if(item&&sector)routeForm(sector,item);return; }
    if (action === 'propose-site') { const item=siteById(button.dataset.id);if(item)siteForm(item,true);return; }
    if (action === 'propose-sector') { const item=sectorById(button.dataset.id),site=item&&siteById(item.site_id);if(item&&site)sectorForm(site,item,true);return; }
    if (action === 'propose-route') { const item=routeById(button.dataset.id),sector=item&&sectorById(item.sector_id);if(item&&sector)routeForm(sector,item,true);return; }
    if (action === 'comment') { commentForm(button.dataset.targetType,button.dataset.targetId);return; }
    if (action === 'vote') { toggleVote(button.dataset.targetType,button.dataset.targetId,button.dataset.fieldKey,button.dataset.vote);return; }
  });
  root.querySelector('#community-map-search')?.addEventListener('input',render);
  if (window.L) {
    const node=root.querySelector('#community-map-leaflet');
    if (node) {
      leafletMap=window.L.map(node).setView([46.32,7.04],9);
      window.L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© OpenStreetMap contributors'}).addTo(leafletMap);
      markerLayer=window.L.layerGroup().addTo(leafletMap);
      leafletMap.on('zoomend',syncSectorLabelVisibility);
      syncSectorLabelVisibility();
      setTimeout(()=>leafletMap?.invalidateSize(),120);
    }
  }
  refresh(false).then(()=>{
    const params=new URLSearchParams(location.search),sectorId=params.get('sector_id');
    if(params.get('new_route')==='1'&&sectorId){const button=root.querySelector('[data-map-action="add-route"][data-sector-id="'+CSS.escape(sectorId)+'"]');if(button)button.click();}
  }).catch(error=>tell(error?.message||'Impossible de charger la cartographie.',true));
  return () => {
    destroyed = true;
    if (leafletMap) { leafletMap.remove();leafletMap=null; }
  };
}
