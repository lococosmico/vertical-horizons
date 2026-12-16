const esc = (value = '') => String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const fmt = value => value === null || value === undefined || value === '' ? 'Non renseigné' : String(value);
const numeric = (value, digits = 0) => value === null || value === undefined || value === '' ? 'Non renseigné' : Number(value).toFixed(digits);
const validCoord = (lat,lng) => lat !== null && lat !== undefined && String(lat).trim() !== '' && lng !== null && lng !== undefined && String(lng).trim() !== '' && Number.isFinite(Number(lat)) && Number.isFinite(Number(lng)) && Math.abs(Number(lat)) <= 90 && Math.abs(Number(lng)) <= 180;
const sourceType = url => {
  if (!url) return null;
  if (!(url.startsWith('https://') || url.startsWith('http://'))) throw new Error('Le lien source doit commencer par https:// ou http://.');
  return 'climbing_guide';
};
const fieldLabels = {
  parking_description:'Parking', access_description:'Accès', access_restrictions:'Restrictions',
  recommendations:'Conseils', orientation:'Orientation', sun_hours_summer:'Heures de soleil en été',
  sun_hours_winter:'Heures de soleil en hiver', bolts_count:'Nombre de points', anchor_type:'Type de relais',
  equipped_by:'Équipeur', opened_year:'Année d’ouverture', rebolted_year:'Année du rééquipement',
  rebolted_by:'Rééquipement par', grade:'Cotation', approach_minutes:'Temps d’approche',
  altitude_m:'Altitude', rock_type:'Type de rocher', access_notes:'Accès et approche'
};

export function communityMappingView() {
  return "<div class='page-title'><div><div class='eyebrow'>CARTE COMMUNAUTAIRE · VERTICAL HORIZONS</div><h1>Cartographie commune</h1><p>Chaque repère ouvre le parking, les secteurs et les voies associés. Les membres beta peuvent compléter les coordonnées, les accès, l’orientation et les détails des voies.</p><p class='meta'>Les fiches de départ sont compilées à partir des sources indiquées ; elles ne prétendent pas être des comptes rendus de visites personnelles.</p></div><button class='btn lime' type='button' data-map-action='add-site'>＋ Ajouter un site</button></div>" +
    "<section class='panel community-map-intro'><div class='row'><div><strong>Base de données collaborative</strong><p class='meta'>Un site contient ses secteurs; chaque secteur regroupe ses voies. Les informations sans source ou sans confirmation restent signalées comme telles.</p></div><span class='pill lime'>Réservé aux membres beta</span></div><div class='form-grid community-map-filters'><label class='field wide'>Rechercher un site, un secteur ou une voie<input class='input' id='community-map-search' type='search' placeholder='Ex. Dorénaz, Miéville, une cotation…'></label></div></section>" +
    "<div class='community-map-grid'><section class='community-map-left'><div class='panel'><div class='row'><div><h2>Parkings et zones d’escalade</h2><p class='meta'>Les épingles indiquent le parking lorsqu’il est connu. Le clic affiche les secteurs et les voies déjà documentés.</p></div><span class='pill' id='community-map-point-count'>Chargement…</span></div><div id='community-map-leaflet' class='community-map-leaflet' aria-label='Carte interactive des sites d’escalade'></div></div><div class='panel'><div class='row'><h2>Sites référencés</h2><button class='btn small ghost' type='button' data-map-action='refresh'>↻ Actualiser</button></div><div id='community-map-site-list' class='list'><div class='empty'>Chargement de la base communautaire…</div></div></div></section>" +
    "<aside class='panel community-map-detail' id='community-map-detail'><div class='empty'>Choisissez un site sur la carte ou dans la liste pour afficher sa fiche, ses secteurs et ses voies.</div></aside></div>" +
    "<p class='notice' style='margin-top:16px'>Les cotations, équipements, accès et horaires de soleil peuvent évoluer. Vérifiez toujours les restrictions locales, l’état du matériel et les informations récentes avant de grimper.</p>";
}

export function bindCommunityMapping(root, supabase, userId, notify = () => {}) {
  if (!root || !userId) return;
  let data = {sites:[],sectors:[],routes:[],sources:[],feedback:[],comments:[]};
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
    return "<div class='community-map-votes'><span class='meta'>" + yes + " confirmation(s) · " + no + " contestation(s)</span>" +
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
    const rows = feedbackFor(type,id,key);
    const own = rows.find(row => row.user_id === userId);
    return voteMarkup(type,id,key) + (key === '__record__' ? '' : '');
  };
  const sourceDateLabel = row => row.checked_at ? new Intl.DateTimeFormat(window.VH_I18N?.locale || 'fr-CH',{dateStyle:'medium'}).format(new Date(row.checked_at)) : '';
  const sectorMarkup = sector => {
    const routes = routesFor(sector.id);
    const sourceCount = sourcesFor('sector',sector.id).length;
    const isOwner = sector.created_by === userId;
    return "<section class='community-map-sector' id='community-map-sector-" + sector.id + "'><div class='row'><div><div class='eyebrow'>SECTEUR</div><h3 data-no-translate>" + esc(sector.sector_name) + "</h3></div><div class='row'>" + statusLabel({...sector,_type:'sector'}) + (isOwner ? "<button class='btn tiny ghost' type='button' data-map-action='edit-sector' data-id='" + sector.id + "'>Modifier</button>" : '') + "</div></div>" +
      (sector.description ? "<p data-no-translate>" + esc(sector.description) + "</p>" : '') +
      "<div class='community-map-field-grid'>" +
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
    return "<article class='community-map-route' id='community-map-route-" + route.id + "'><div class='row'><div><strong data-no-translate>" + esc(route.route_name) + "</strong><div class='meta'>" + esc(route.grade || 'Cotation à confirmer') + (route.discipline ? " · " + esc(disciplineLabels[route.discipline] || route.discipline) : '') + (route.length_m ? " · " + route.length_m + " m" : '') + (route.pitches ? " · " + route.pitches + " longueurs" : '') + "</div></div><div class='row'>" + statusLabel({...route,_type:'route'}) + (isOwner ? "<button class='btn tiny ghost' type='button' data-map-action='edit-route' data-id='" + route.id + "'>Modifier</button>" : '') + "</div></div>" +
      "<div class='community-map-field-grid route-fields'>" +
      fieldMarkup('route',route.id,'grade',route.grade) +
      fieldMarkup('route',route.id,'bolts_count',route.bolts_count,'points') +
      fieldMarkup('route',route.id,'anchor_type',route.anchor_type) +
      fieldMarkup('route',route.id,'equipped_by',route.equipped_by) +
      fieldMarkup('route',route.id,'opened_year',route.opened_year) +
      fieldMarkup('route',route.id,'rebolted_year',route.rebolted_year) +
      fieldMarkup('route',route.id,'rebolted_by',route.rebolted_by) +
      "</div>" + (notes ? "<p class='meta' data-no-translate>" + esc(notes) + "</p>" : '') +
      sourceLink('route',route.id) + commentsMarkup('route',route.id) + recordVote('route',route.id,'__record__') + "</article>";
  };
  const detailMarkup = site => {
    if (!site) return "<div class='empty'>Choisissez un site sur la carte ou dans la liste pour afficher sa fiche.</div>";
    const sectors = sectorsFor(site.id);
    const isOwner = site.created_by === userId;
    const location = coordinates(site);
    return "<div class='community-map-detail-head'><div class='eyebrow'>FICHE DU SITE</div><div class='row'><h2 data-no-translate>" + esc(site.site_name) + "</h2>" + statusLabel({...site,_type:'site'}) + "</div><p class='meta' data-no-translate>" + esc([site.municipality,site.region,site.canton,site.country].filter(Boolean).join(' · ')) + "</p><div class='card-actions'>" +
      (isOwner ? "<button class='btn small ghost' type='button' data-map-action='edit-site' data-id='" + site.id + "'>Modifier la fiche</button>" : '') +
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
      commentsMarkup('site',site.id) + recordVote('site',site.id,'__record__');
  };
  const filteredSites = () => {
    const term = String(root.querySelector('#community-map-search')?.value || '').trim().toLocaleLowerCase('fr');
    if (!term) return data.sites;
    const sectorIds = new Set(data.sectors.filter(s => String(s.sector_name + ' ' + (s.description || '')).toLocaleLowerCase('fr').includes(term)).map(s => s.site_id));
    const routeSectorIds = new Set(data.routes.filter(r => String(r.route_name + ' ' + (r.grade || '')).toLocaleLowerCase('fr').includes(term)).map(r => r.sector_id));
    const routeSiteIds = new Set(data.sectors.filter(s => routeSectorIds.has(s.id)).map(s => s.site_id));
    return data.sites.filter(site =>
      String([site.site_name,site.region,site.municipality].join(' ')).toLocaleLowerCase('fr').includes(term) ||
      sectorIds.has(site.id) || routeSiteIds.has(site.id)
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
  const render = () => {
    if (destroyed) return;
    const list = root.querySelector('#community-map-site-list');
    const detail = root.querySelector('#community-map-detail');
    const count = root.querySelector('#community-map-point-count');
    const filtered = filteredSites();
    if (list) list.innerHTML = filtered.length ? filtered.map(siteCard).join('') : "<p class='empty'>Aucun site ne correspond à cette recherche.</p>";
    if (detail) detail.innerHTML = detailMarkup(siteById(selectedSiteId));
    if (count) count.textContent = data.sites.length + " site(s) · " + data.sectors.length + " secteur(s) · " + data.routes.length + " voie(s)";
    root.querySelectorAll('[data-map-action]').forEach(button => {
      if (button.dataset.bound === '1') return;
      button.dataset.bound = '1';
    });
    renderMarkers();
  };
  const sitePopup = site => {
    const hasParking = validCoord(site.parking_latitude,site.parking_longitude);
    const positionLabel = hasParking ? 'Point de parking renseigné' : validCoord(site.latitude,site.longitude) ? 'Point du site · parking non confirmé' : 'Position GPS à compléter';
    const sectorBlocks = sectorsFor(site.id).map(sector => {
      const routes = routesFor(sector.id);
      const routeItems = routes.length
        ? "<ul class='map-popup-routes'>" + routes.map(route =>
            "<li><button type='button' data-map-popup-select='route' data-id='" + route.id + "'>" + esc(route.route_name) + " · " + esc(route.grade || 'cotation à confirmer') + "</button></li>"
          ).join('') + "</ul>"
        : "<p class='meta'>Aucune voie enregistrée pour ce secteur.</p>";
      return "<div class='map-popup-sector'><div class='map-popup-sector-head'><strong data-no-translate>" + esc(sector.sector_name) + "</strong><span class='meta'>" + routes.length + " voie(s)</span></div><button type='button' data-map-popup-select='sector' data-id='" + sector.id + "'>Voir le secteur</button>" + routeItems + "</div>";
    }).join('');
    return "<div class='map-popup-item'><strong data-no-translate>" + esc(site.site_name) + "</strong><span class='pill'>" + positionLabel + "</span>" +
      (site.parking_description ? "<p class='meta' data-no-translate>" + esc(site.parking_description) + "</p>" : '') +
      "<button type='button' data-map-popup-select='site' data-id='" + site.id + "'>Ouvrir la fiche complète</button>" +
      "<div class='map-popup-sector-list'><strong>Secteurs et voies liés à ce repère</strong>" + (sectorBlocks || "<p class='meta'>Aucun secteur enregistré.</p>") + "</div></div>";
  };
  const renderMarkers = () => {
    if (!leafletMap || !markerLayer) return;
    markerLayer.clearLayers();
    const visibleSites = filteredSites();
    const points = [];
    for (const site of visibleSites) {
      const point = coordinates(site);
      if (point) points.push({type:'site',id:site.id,name:site.site_name,lat:point[0],lng:point[1]});
    }
    for (const sector of data.sectors) {
      if (!visibleSites.some(site => site.id === sector.site_id)) continue;
      if (validCoord(sector.latitude,sector.longitude)) {
        const site = siteById(sector.site_id);
        points.push({type:'sector',id:sector.id,name:sector.sector_name,lat:Number(sector.latitude),lng:Number(sector.longitude),siteName:site?.site_name});
      }
    }
    const groups = new Map();
    for (const point of points) {
      const key = point.lat.toFixed(5) + ',' + point.lng.toFixed(5);
      const list = groups.get(key) || [];
      list.push(point);groups.set(key,list);
    }
    const bounds = [];
    for (const group of groups.values()) {
      const first = group[0], latlng = [first.lat,first.lng];
      bounds.push(latlng);
      // Circle markers have no external image asset dependency, so pins remain visible even if Leaflet's default icon URLs fail.
      const marker = window.L.circleMarker(latlng,{radius:9,color:'#31472a',weight:2,fillColor:'#a7ca69',fillOpacity:1}).addTo(markerLayer);
      const popup = group.map(point => {
        if (point.type === 'site') {
          const site = siteById(point.id);
          return site ? sitePopup(site) : '';
        }
        const sector = sectorById(point.id);
        if (!sector) return '';
        const site = siteById(sector.site_id);
        const routes = routesFor(sector.id);
        return "<div class='map-popup-item'><strong data-no-translate>" + esc(sector.sector_name) + "</strong><span class='meta' data-no-translate>" + esc(site?.site_name || '') + "</span><button type='button' data-map-popup-select='sector' data-id='" + sector.id + "'>Voir le secteur</button>" +
          (routes.length ? "<ul class='map-popup-routes'>" + routes.map(route => "<li><button type='button' data-map-popup-select='route' data-id='" + route.id + "'>" + esc(route.route_name) + " · " + esc(route.grade || 'cotation à confirmer') + "</button></li>").join('') + "</ul>" : '') + "</div>";
      }).join('');
      marker.bindPopup(popup);
      const names = group.map(point => point.name).filter(Boolean);
      marker.bindTooltip(names.map(esc).join(' / '),{permanent:true,direction:'top',offset:[0,-9],opacity:.95,className:'community-map-marker-label'});
    }
    if (bounds.length > 1) leafletMap.fitBounds(bounds,{padding:[34,34],maxZoom:12});
    else if (bounds.length === 1) leafletMap.setView(bounds[0],12);
    else leafletMap.setView([46.32,7.04],9);
    setTimeout(() => leafletMap?.invalidateSize(),100);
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
        supabase.from('climb_map_comments').select('*').order('created_at',{ascending:false}).limit(3000)
      ]);
      const error = results.find(result => result.error)?.error;
      if (error) throw error;
      data = {sites:results[0].data||[],sectors:results[1].data||[],routes:results[2].data||[],sources:results[3].data||[],feedback:results[4].data||[],comments:results[5].data||[]};
      if (!keepSelection || !data.sites.some(site => site.id === selectedSiteId)) selectedSiteId = data.sites[0]?.id || null;
      render();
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
            route_notes:String(fd.get('route_notes')||'').trim() || null,
            source_url:String(fd.get('source_url')||'').trim() || null,
            verification_status:'needs_review'
          };
        }
        const isEdit = Boolean(item);
        let result;
        if (isEdit) result = await supabase.from(table).update(payload).eq('id',item.id).select().single();
        else result = await supabase.from(table).insert(payload).select().single();
        if (result.error) throw result.error;
        targetId = result.data.id;
        const sourceUrl = kind === 'route' ? payload.source_url : String(fd.get('source_url')||'').trim();
        const sourceName = String(fd.get('source_name')||'').trim();
        if (sourceUrl) await addSource(type,targetId,sourceUrl,'Source fournie avec la fiche; à consulter et confirmer.',sourceName);
        closeModal(wrap);
        if (kind === 'site') selectedSiteId = targetId;
        if (kind === 'sector') selectedSiteId = context.site.id;
        if (kind === 'route') selectedSiteId = context.site.id;
        await refresh(true);
        tell(isEdit ? 'Fiche mise à jour.' : 'Fiche ajoutée à la cartographie.');
      } catch (error) {
        tell(error?.message || 'Impossible d’enregistrer cette fiche.',true);
        button.disabled = false;
      }
    });
    return wrap;
  };
  const siteForm = (item = null) => {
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
      "<label class='field'>Approche à pied (min)<input class='input' name='approach_minutes' type='number' min='0' max='1440' value='" + val('approach_minutes') + "'></label>" +
      "<label class='field'>Altitude (m)<input class='input' name='altitude_m' type='number' min='-500' max='9000' value='" + val('altitude_m') + "'></label>" +
      "<label class='field'>Type de rocher<input class='input' name='rock_type' value='" + val('rock_type') + "'></label>" +
      "<label class='field wide'>Nom de la source<input class='input' name='source_name' value='" + val('source_name') + "' placeholder='Ex. topo officiel, CAS, association…'></label>" +
      "<label class='field wide'>Lien vers le topo ou la source<input class='input' name='source_url' type='url' value='" + val('topo_url') + "' placeholder='https://…'></label>" +
      "</div><div class='notice'>Une fiche est partagée avec les membres de la beta. Les coordonnées GPS restent dans cet espace privé, non indexé publiquement.</div><div class='form-actions'><button class='btn ghost' type='button' data-map-close>Annuler</button><button class='btn lime' type='submit'>Enregistrer le site</button></div></form>";
    const wrap = openForm(item ? 'Modifier le site' : 'Ajouter un site',body,'site',item);
    openPicker(wrap,'map-site-picker','latitude','longitude');
    wireCurrentLocation(wrap,'site-current-location','latitude','longitude','map-site-picker');
    openPicker(wrap,'map-parking-picker','parking_latitude','parking_longitude');
    wireCurrentLocation(wrap,'parking-current-location','parking_latitude','parking_longitude','map-parking-picker');
  };
  const sectorForm = (site,item = null) => {
    const r=item||{},val=key=>esc(r[key]??'');
    const body = "<form><div class='form-grid'>" +
      "<div class='notice wide'>Site : <strong data-no-translate>" + esc(site.site_name) + "</strong></div>" +
      "<label class='field wide'>Nom du secteur *<input class='input' name='sector_name' required maxlength='150' value='" + val('sector_name') + "'></label>" +
      "<label class='field wide'>Description<textarea class='textarea' name='description'>" + val('description') + "</textarea></label>" +
      "<div class='field wide'><strong>Position du secteur (facultatif)</strong><div class='map-tools'><button class='btn small ghost' type='button' id='sector-current-location'>◎ Utiliser ma position</button></div><div id='map-sector-picker' class='community-map-picker'></div></div>" +
      "<label class='field'>Latitude<input class='input' name='latitude' type='number' step='any' inputmode='decimal' value='" + val('latitude') + "'></label>" +
      "<label class='field'>Longitude<input class='input' name='longitude' type='number' step='any' inputmode='decimal' value='" + val('longitude') + "'></label>" +
      "<label class='field'>Orientation<input class='input' name='orientation' value='" + val('orientation') + "' placeholder='N, NE, E, SE, S, SW, W, NW'></label>" +
      "<label class='field'>Temps d’approche (min)<input class='input' name='approach_minutes' type='number' min='0' max='1440' value='" + val('approach_minutes') + "'></label>" +
      "<label class='field'>Ensoleillement été<input class='input' name='sun_hours_summer' value='" + val('sun_hours_summer') + "' placeholder='Ex. soleil dès 10 h · estimation'></label>" +
      "<label class='field'>Ensoleillement hiver<input class='input' name='sun_hours_winter' value='" + val('sun_hours_winter') + "' placeholder='Ex. ombre jusqu’à 12 h · estimation'></label>" +
      "<label class='field'>Altitude (m)<input class='input' name='altitude_m' type='number' min='-500' max='9000' value='" + val('altitude_m') + "'></label>" +
      "<label class='field'>Type de rocher<input class='input' name='rock_type' value='" + val('rock_type') + "'></label>" +
      "<label class='field wide'>Approche, accès et remarques<textarea class='textarea' name='access_notes'>" + val('access_notes') + "</textarea></label>" +
      "<label class='field wide'>Restrictions<textarea class='textarea' name='access_restrictions'>" + val('access_restrictions') + "</textarea></label>" +
      "<label class='field wide'>Recommandations<textarea class='textarea' name='recommendations'>" + val('recommendations') + "</textarea></label>" +
      "<label class='field wide'>Nom de la source<input class='input' name='source_name' placeholder='Ex. topo officiel, CAS, association…'></label>" +
      "<label class='field wide'>Lien vers la source<input class='input' name='source_url' type='url' placeholder='https://…'></label>" +
      "</div><div class='notice'>Ne renseignez un horaire de soleil que s’il est sourcé ou clairement présenté comme une estimation.</div><div class='form-actions'><button class='btn ghost' type='button' data-map-close>Annuler</button><button class='btn lime' type='submit'>Enregistrer le secteur</button></div></form>";
    const wrap = openForm(item ? 'Modifier le secteur' : 'Ajouter un secteur',body,'sector',item,{site});
    openPicker(wrap,'map-sector-picker','latitude','longitude');
    wireCurrentLocation(wrap,'sector-current-location','latitude','longitude','map-sector-picker');
  };
  const routeForm = (sector,item = null) => {
    const r=item||{},val=key=>esc(r[key]??'');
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
      "<label class='field'>Nombre de points<input class='input' name='bolts_count' type='number' min='0' max='500' value='" + val('bolts_count') + "'></label>" +
      "<label class='field'>Type de relais<input class='input' name='anchor_type' value='" + val('anchor_type') + "' placeholder='Chaîne, deux points, moulinette…'></label>" +
      "<label class='field'>Équipeur(s)<input class='input' name='equipped_by' value='" + val('equipped_by') + "'></label>" +
      "<label class='field'>Année d’ouverture<input class='input' name='opened_year' type='number' min='1800' max='2100' value='" + val('opened_year') + "'></label>" +
      "<label class='field'>Année du rééquipement<input class='input' name='rebolted_year' type='number' min='1800' max='2100' value='" + val('rebolted_year') + "'></label>" +
      "<label class='field'>Rééquipement par<input class='input' name='rebolted_by' value='" + val('rebolted_by') + "'></label>" +
      "<label class='field wide'>Détails du rééquipement<textarea class='textarea' name='rebolting_notes'>" + val('rebolting_notes') + "</textarea></label>" +
      "<label class='field wide'>Description et remarques<textarea class='textarea' name='route_notes'>" + val('route_notes') + "</textarea></label>" +
      "<label class='field wide'>Nom de la source<input class='input' name='source_name' placeholder='Ex. topo officiel, CAS, association…'></label>" +
      "<label class='field wide'>Lien vers la source<input class='input' name='source_url' type='url' value='" + val('source_url') + "' placeholder='https://…'></label>" +
      "</div><div class='notice'>Laissez vides les points, le type de relais, l’équipeur ou les dates lorsqu’ils ne sont pas confirmés par une source fiable.</div><div class='form-actions'><button class='btn ghost' type='button' data-map-close>Annuler</button><button class='btn lime' type='submit'>Enregistrer la voie</button></div></form>";
    openForm(item ? 'Modifier la voie' : 'Ajouter une voie',body,'route',item,{sector,site:siteById(sector.site_id)});
  };
  const commentForm = (type,id) => {
    const body = "<form><p>Votre observation peut rester privée ou être partagée avec les membres de la beta.</p><label class='field wide'>Commentaire<textarea class='textarea' name='content' required maxlength='1200' rows='4' placeholder='Conditions récentes, précision sur le parking, remarque sur l’équipement…'></textarea></label><label class='field wide'>Visibilité<select class='select' name='visibility'><option value='private'>Privé · moi seul</option><option value='community'>Partager avec la communauté beta</option></select></label><div class='form-actions'><button class='btn ghost' type='button' data-map-close>Annuler</button><button class='btn lime' type='submit'>Enregistrer le commentaire</button></div></form>";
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
      }
      return;
    }
    const button = event.target.closest('[data-map-action]');
    if (!button) return;
    const action = button.dataset.mapAction;
    if (action === 'refresh') { refresh(true); return; }
    if (action === 'select-site') { selectSite(button.dataset.id); return; }
    if (action === 'add-site') { siteForm(); return; }
    if (action === 'edit-site') { const item=siteById(button.dataset.id);if(item)siteForm(item);return; }
    if (action === 'add-sector') { const site=siteById(button.dataset.siteId);if(site)sectorForm(site);return; }
    if (action === 'edit-sector') { const item=sectorById(button.dataset.id),site=item&&siteById(item.site_id);if(item&&site)sectorForm(site,item);return; }
    if (action === 'add-route') { const sector=sectorById(button.dataset.sectorId);if(sector)routeForm(sector);return; }
    if (action === 'edit-route') { const item=routeById(button.dataset.id),sector=item&&sectorById(item.sector_id);if(item&&sector)routeForm(sector,item);return; }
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
      setTimeout(()=>leafletMap?.invalidateSize(),120);
    }
  }
  refresh(false);
  return () => {
    destroyed = true;
    if (leafletMap) { leafletMap.remove();leafletMap=null; }
  };
}
