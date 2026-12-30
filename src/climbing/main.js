import { supabase } from '../my-progress/client.js';
import { bindCommunityGuide } from './guide-community.js';
import { communityMappingView, bindCommunityMapping } from './community-mapping.js';

const root=document.querySelector('#vh-climb-app');
const SUPPORTED_LANGUAGES=['fr','en','es'];
async function savePreferredLanguage(language){
 if(!user||!SUPPORTED_LANGUAGES.includes(language)||user.user_metadata?.preferred_language===language)return;
 const {data,error}=await supabase.auth.updateUser({data:{preferred_language:language}});
 if(error){console.warn('Could not sync the climbing language preference:',error);return;}
 if(data.user)user=data.user;
}
window.addEventListener('vh-language-change',event=>{void savePreferredLanguage(event.detail?.language);});
const esc=(v='')=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmtDate=v=>v?new Intl.DateTimeFormat(window.VH_I18N?.locale||'fr-CH',{dateStyle:'medium',timeZone:'Europe/Zurich'}).format(new Date(v)):'—';
const dateInput=()=>new Date().toLocaleDateString('en-CA',{timeZone:'Europe/Zurich'});
const qs=new URLSearchParams(location.search);
let user=null,isAdmin=false,demo=false,view='home',sessions=[],routes=[],locations=[],media=[],meetups=[],attendees=[],profile=null,profilesById={},worldMap=null,pickMap=null,pendingPoints=[],toastTimer=null,conversations=[],conversationMembers=[],notifications=[],guideResults=[],activeChatChannel=null,notificationChannel=null,offlinePacks=[];
const labels={home:['⌂','Accueil'],sessions:['↗','Salidas'],meetups:['＋','Quedadas'],messages:['✉','Chat'],mapping:['⌖','Cartografía'],guide:['⌖','Guía'],notifications:['♧','Avisos'],profile:['◉','Perfil']};
const disciplineLabel={sport:'Deportiva',boulder:'Bloque',trad:'Tradicional',multipitch:'Vía larga',indoor:'Sala',other:'Otra'};
const conditionLabel={sun:'Sol',shade:'Sombra',mixed:'Sol y sombra',cloudy:'Nublado',unknown:'Sin dato'};
const outcomeLabel={sent:'Encadenada',attempted:'Intentada',project:'Proyecto',repeated:'Repetida'};
const notify=(t,error=false)=>{document.querySelector('.toast')?.remove();const n=document.createElement('div');n.className='toast'+(error?' error':'');n.textContent=t;document.body.append(n);clearTimeout(toastTimer);toastTimer=setTimeout(()=>n.remove(),4200);};
const mapsLink=(lat,lng)=>'https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent(lat+','+lng);
const validCoord=(lat,lng)=>lat!==null&&lat!==undefined&&String(lat).trim()!==''&&lng!==null&&lng!==undefined&&String(lng).trim()!==''&&Number.isFinite(Number(lat))&&Number.isFinite(Number(lng))&&Math.abs(Number(lat))<=90&&Math.abs(Number(lng))<=180;
const rpc=async(name,args={})=>{const {data,error}=await supabase.rpc(name,args);if(error)throw error;return data;};
const getRows=async(table,select='*',order='created_at')=>{const {data,error}=await supabase.from(table).select(select).order(order,{ascending:false}).limit(250);if(error)throw error;return data||[];};
const demoOrLogin=token=>{if(token){const next='climbing/index.html?invite='+token;return '../login.html?next='+encodeURIComponent(next);}return '../login.html';};
function inviteGate(message='Cette communauté est en bêta privée. Une invitation personnelle est nécessaire pour y accéder.'){
 const invite=qs.get('invite')||'';
 const registerHref=invite?'../register.html?invite='+encodeURIComponent(invite):'../index.html#request-access-dialog';
 const registerLabel=invite?'Créer mon compte':'Demander une invitation';
 root.innerHTML=`<main class="main"><div class="invite-card"><div class="brand"><img src="../../img/logo.jpg" alt=""><div><strong>VERTICAL HORIZONS</strong><small>CLIMBING BETA</small></div></div><span class="pill lime">Accès sur invitation</span><h1 style="margin-top:22px">L’escalade se savoure encore mieux en bonne compagnie.</h1><p data-no-translate>${esc(message)}</p><p>My Progress et Beta Climbing utilisent le même accès. Si vous avez reçu une invitation, créez votre compte avec l’adresse e-mail destinataire ou connectez-vous à votre compte existant.</p><div class="card-actions"><a class="btn lime" href="${demoOrLogin(invite)}">Se connecter</a><a class="btn ghost" href="${registerHref}">${registerLabel}</a></div><div class="footer-note"><a href="../index.html">Retour à My Progress</a> · Le carnet et les coordonnées GPS restent privés par défaut.</div></div></main><button class="btn ghost" id="show-demo" style="margin:0 28px 28px">Voir une démo avec des données fictives</button>`;
 root.querySelector('#show-demo')?.addEventListener('click',()=>{demo=true;renderView();});
}
function showError(error){console.error(error);const msg=error?.message||'Impossible de charger les informations.';root.insertAdjacentHTML('afterbegin',`<div class="message error" role="alert">${esc(msg)}</div>`);}
async function loadData(){
 const [p,s,r,l,m,a,profiles,files]=await Promise.all([
  supabase.from('climb_profiles').select('*').eq('user_id',user.id).maybeSingle(),
  getRows('climb_sessions','*','session_date'),getRows('climb_routes'),
  getRows('climb_session_locations','*','created_at'),
  supabase.from('climb_meetups').select('*').eq('status','open').order('starts_at',{ascending:true}).limit(100),
  getRows('climb_meetup_attendees'),
  getRows('climb_profiles','user_id,display_name,home_area,experience_years,profile_visible','updated_at'),
  getRows('climb_media')
 ]);
 if(p.error)throw p.error;if(m.error)throw m.error;
 profile=p.data;
 if(!profile){const {data,error}=await supabase.from('climb_profiles').insert({user_id:user.id,display_name:user.user_metadata?.display_name||user.email?.split('@')[0]||'Climber'}).select().single();if(error)throw error;profile=data;}
 sessions=s;routes=r;locations=l;meetups=m.data||[];attendees=a;media=files;profilesById=Object.fromEntries(profiles.map(x=>[x.user_id,x]));
 const [cm,cmembers,ns]=await Promise.all([
  supabase.from('climb_conversation_members').select('conversation_id,last_read_at,muted,climb_conversations(id,kind,title,meetup_id,last_message_at)').eq('user_id',user.id).order('joined_at',{ascending:false}),
  supabase.from('climb_conversation_members').select('conversation_id,user_id').order('joined_at',{ascending:true}),
  getRows('climb_notifications','*','created_at')
 ]);
 if(cm.error)throw cm.error;if(cmembers.error)throw cmembers.error;if(ns.error)throw ns.error;
 conversations=cm.data||[];conversationMembers=cmembers.data||[];notifications=ns;
}
function stat(n,label){return `<div class="stat"><div class="num">${esc(n)}</div><div class="label">${esc(label)}</div></div>`;}
function sessionCard(s){
 const my=s.user_id===user?.id,rs=routes.filter(r=>r.session_id===s.id);
 return `<article class="session-card"><div class="row"><span class="pill ${s.visibility==='beta'?'lime':''}">${s.visibility==='beta'?'Partagée dans la beta':'Privada'}</span><span class="meta">${fmtDate(s.session_date)}</span></div><div><div class="session-title" data-no-translate>${esc(s.title)}</div><div class="meta"><span data-no-translate>${esc(s.area)}</span> · ${disciplineLabel[s.discipline]||s.discipline}</div></div><div class="tag-row">${conditionLabel[s.conditions]?'<span class="tag">'+conditionLabel[s.conditions]+'</span>':''}${rs.slice(0,4).map(r=>`<span class="tag">${esc(r.grade||'—')} · <span data-no-translate>${esc(r.route_name)}</span></span>`).join('')}${rs.length>4?'<span class="tag">+'+(rs.length-4)+'</span>':''}</div><div class="card-actions"><button class="btn small" data-open-session="${s.id}">Abrir diario</button>${my?'<button class="btn small ghost" data-delete-session="'+s.id+'">Eliminar</button>':''}</div></article>`;
}
function meetupCard(m){
 const people=attendees.filter(a=>a.meetup_id===m.id),joined=people.some(a=>a.user_id===user?.id),mine=m.user_id===user?.id;
 const host=profilesById[m.user_id],full=people.length+1>=m.max_participants;
 const time=new Date(m.starts_at).toLocaleTimeString(window.VH_I18N?.locale||'fr-CH',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Zurich'});
 return `<article class="meetup-card"><div class="row"><span class="pill lime">${m.aspect==='sun'?'☀ Sol':m.aspect==='shade'?'◐ Sombra':'◌ Indiferente'}</span><span class="meta">${fmtDate(m.starts_at)} · ${time}</span></div><div><div class="session-title" data-no-translate>${esc(m.title)}</div><div class="meta"><span data-no-translate>${esc(m.zone)}</span> · ${disciplineLabel[m.discipline]||m.discipline}</div></div><div class="tag-row"><span class="tag">${esc(m.grade_min||'—')} – ${esc(m.grade_max||'—')}</span><span class="tag">${({fun:'Disfrutar',volume:'Volumen',project:'Proyecto',technique:'Técnica',endurance:'Resistencia',strength:'Fuerza',learning:'Aprender'})[m.focus]||m.focus}</span><span class="tag">${m.belay_expectation==='lead_and_belay'?'Primero y asegurar':m.belay_expectation==='top_rope'?'Segundo / top-rope':m.belay_expectation==='experience_required'?'Experiencia exterior requerida':'Acordar en grupo'}</span></div><div class="meta">Organiza: <span data-no-translate>${esc((host?.profile_visible||m.user_id===user?.id)?host.display_name:'Miembro de la beta')}</span> · ${people.length+1}/${m.max_participants} plazas</div>${m.notes?'<p class="meta" data-no-translate>'+esc(m.notes)+'</p>':''}<div class="card-actions">${mine?'<span class="pill">Tu propuesta</span>':joined?'<button class="btn small ghost" data-leave-meetup="'+m.id+'">Retirarme</button>':`<button class="btn small" data-join-meetup="${m.id}" ${full?'disabled':''}>${full?'Completa':'Me apunto'}</button>`}</div></article>`;
}
function shell(content){
 const primaryViews=['home','sessions','guide','meetups'];
 const communityViews=['meetups','messages','guide','mapping','notifications'];
 const personalViews=['home','sessions','profile'];
 const unread=notifications.filter(n=>!n.read_at).length;
 const navButton=k=>{
  const [icon,name]=labels[k];
  return `<button class="nav-btn ${view===k?'active':''}" data-view="${k}"><span class="nav-icon">${icon}</span>${name}${k==='notifications'&&unread?'<span class="nav-count">'+unread+'</span>':''}</button>`;
 };
 const mobileButton=k=>{
  const [icon,name]=labels[k];
  return `<button class="${view===k?'active':''}" data-view="${k}"><span>${icon}</span>${name}</button>`;
 };
 const moreActive=!primaryViews.includes(view);
 root.innerHTML=`<div class="app-shell"><aside class="sidebar"><div class="brand"><img src="../../img/logo.jpg" alt=""><div><strong>VERTICAL HORIZONS</strong><small>CLIMBING BETA</small></div></div><a href="../app.html" class="nav-btn sidebar-my-progress"><span class="nav-icon">↗</span>My Progress</a><div class="nav-label">Mi escalada</div>${personalViews.map(navButton).join('')}<div class="nav-label">Comunidad</div>${communityViews.map(navButton).join('')}<div class="side-bottom"><div class="user-mini"><span class="avatar">${esc((profile?.display_name||user?.email||'V').slice(0,1).toUpperCase())}</span><div><strong data-no-translate>${esc(profile?.display_name||'Membre')}</strong><div class="muted-light">${isAdmin?'Administrateur de la bêta':'Bêta privée'}</div></div></div><button class="logout" id="logout">Fermer la session</button></div></aside><main class="main"><div class="topbar"><div><div class="eyebrow">VERTICAL HORIZONS · CLIMBING</div><div class="subtle" style="font-size:12px">Guide d’escalade, sorties et communauté.</div></div><div class="row"><div id="climb-language-switch" aria-label="Langue"></div><a class="btn small ghost" href="../app.html">My Progress ↗</a><button class="btn small ghost" data-view="notifications">♧ ${unread||''}</button><span class="pill lime">● Beta privée</span><button class="icon-btn" id="refresh" title="Actualiser">↻</button></div></div>${content}<p class="footer-note">Versión beta · Las competencias del perfil son autodeclaradas y no constituyen certificaciones de seguridad. © Vertical Horizons</p></main><nav class="bottom-nav" aria-label="Navegación principal">${primaryViews.map(mobileButton).join('')}<button type="button" class="mobile-more-toggle ${moreActive?'active':''}" data-more-toggle aria-controls="mobile-more-menu" aria-expanded="false"><span>⋯</span>Autres</button></nav><div class="mobile-more-menu" id="mobile-more-menu" hidden aria-label="Más secciones">${['mapping','messages','notifications','profile'].map(mobileButton).join('')}</div></div>`;
 root.querySelectorAll('[data-view]').forEach(b=>b.addEventListener('click',()=>{view=b.dataset.view;const menu=root.querySelector('#mobile-more-menu');if(menu)menu.hidden=true;root.querySelector('[data-more-toggle]')?.setAttribute('aria-expanded','false');renderView();}));
 root.querySelector('[data-more-toggle]')?.addEventListener('click',e=>{
  const menu=root.querySelector('#mobile-more-menu'),button=e.currentTarget;
  if(!menu)return;
  menu.hidden=!menu.hidden;
  button.setAttribute('aria-expanded',String(!menu.hidden));
 });
 root.querySelector('#logout')?.addEventListener('click',async()=>{await supabase.auth.signOut();location.replace('../login.html');});
 root.querySelector('#refresh')?.addEventListener('click',()=>loadData().then(renderView).catch(showError));
}
function adminInvitePanel(){return `<section class="panel soft" style="margin-top:24px"><div class="eyebrow">GESTIÓN DE LA BETA</div><h3>Invita a tus compañeros</h3><p class="meta">Cada invitación está ligada a un email, se puede usar una vez y caduca en 14 días.</p><form id="invite-form" class="row" style="align-items:end"><label class="field" style="flex:1">Email del invitado<input class="input" type="email" name="email" required maxlength="254" placeholder="amigo@email.com"></label><button class="btn lime" type="submit">Crear invitación</button></form><div id="invite-result"></div></section>`;}
function homeView(){
 const nowKey=dateInput(),since=new Date();
 since.setDate(since.getDate()-6);
 const sinceKey=since.toLocaleDateString('en-CA',{timeZone:'Europe/Zurich'});
 const personalSessions=sessions.filter(s=>s.user_id===user?.id);
 const recentSessions=personalSessions.filter(s=>s.session_date>=sinceKey&&s.session_date<=nowKey);
 const recentIds=new Set(recentSessions.map(s=>s.id));
 const recentRoutes=routes.filter(r=>recentIds.has(r.session_id)&&r.user_id===user?.id);
 const recentSends=recentRoutes.filter(r=>['sent','repeated'].includes(r.outcome)).length;
 const activeProjects=routes.filter(r=>r.user_id===user?.id&&r.outcome==='project').length;
 const sessionById=new Map(personalSessions.map(s=>[s.id,s]));
 const recentNotes=routes.filter(r=>r.user_id===user?.id&&String(r.comments||'').trim()).sort((a,b)=>{
  const ad=sessionById.get(a.session_id)?.session_date||a.created_at||'';
  const bd=sessionById.get(b.session_id)?.session_date||b.created_at||'';
  return String(bd).localeCompare(String(ad));
 }).slice(0,3);
 const upcoming=meetups.filter(m=>new Date(m.starts_at)>new Date()).slice(0,2);
 return `<section class="hero"><div class="hero-content"><span class="pill lime">La roca te espera</span><h1>Más roca.<br>Más historias.</h1><p>Tu guía de escalada, tus salidas y una comunidad para organizar la próxima jornada.</p><div class="home-hero-actions"><button class="btn lime" data-view="sessions">＋ Registrar una salida</button></div></div></section>
 <section class="home-week panel"><div class="home-week-heading"><div><div class="eyebrow">Tu actividad reciente</div><h2>Los últimos 7 días</h2><p class="subtle">Una referencia de actividad, no una puntuación.</p></div></div><div class="home-week-stats">${stat(recentSessions.length,'Salidas')}${stat(recentRoutes.length,'Vías registradas')}${stat(recentSends,'Encadenamientos')}${stat(activeProjects,'Proyectos activos')}</div></section>
 <div class="grid-2 home-content-grid"><section><div class="section-head"><div><h2>Últimas salidas</h2><p>Tu historial, a pie de roca.</p></div><button class="btn small ghost" data-view="sessions">Ver diario</button></div><div class="list">${sessions.slice(0,3).map(sessionCard).join('')||'<div class="empty">Tu próxima aventura empieza aquí.</div>'}</div><section class="panel home-notes"><div class="section-head"><div><h2>Notas de tus vías</h2><p>Recuerda los detalles que no quieres olvidar.</p></div><button class="btn small ghost" data-view="sessions">Abrir diario</button></div>${recentNotes.map(r=>{const s=sessionById.get(r.session_id);return `<article class="home-note"><div class="row"><strong data-no-translate>${esc(r.route_name)}</strong><span class="pill">${esc(r.grade||'—')}</span></div><p data-no-translate>${esc(r.comments)}</p><div class="meta"><span data-no-translate>${esc(s?.area||'Zone')}</span> · ${fmtDate(s?.session_date)}</div></article>`;}).join('')||'<div class="empty">Cuando añadas comentarios a tus vías, aparecerán aquí.</div>'}</section></section><section><div class="section-head"><div><h2>Próximas quedadas</h2><p>Encuentra gente con tus mismos planes.</p></div><button class="btn small ghost" data-view="meetups">Explorar</button></div><div class="list">${upcoming.map(meetupCard).join('')||'<div class="empty">Todavía no hay quedadas abiertas.</div>'}</div><div class="home-community-grid"><button class="home-feature-card" data-view="guide"><span class="home-feature-icon">⌖</span><strong>Guía comunitaria</strong><span>Consulta y enriquece zonas, sectores y vías.</span></button><button class="home-feature-card" data-view="mapping"><span class="home-feature-icon">◎</span><strong>Cartografía general</strong><span>Consulta y documenta los lugares, sectores y vías de la base común.</span></button></div></section></div>${isAdmin?adminInvitePanel():''}`;
}
function sessionsView(){return `<div class="page-title"><div><div class="eyebrow">DIARIO OUTDOOR</div><h1>Mis salidas</h1><p>Guarda el contexto, los lugares, las vías y los recuerdos de cada jornada.</p></div><button class="btn lime" id="new-session">＋ Nueva salida</button></div><div class="grid-2"><section class="list">${sessions.map(sessionCard).join('')||'<div class="empty">Aún no has guardado ninguna salida.</div>'}</section><aside class="panel soft"><div class="eyebrow">UN MISMO LUGAR</div><h2>Del parking a la última vía.</h2><p class="subtle">Cada salida puede guardar varios puntos GPS. Tu mapa personal reúne los puntos GPS que guardas en cada salida.</p><img src="../../img/aventures.jpg" alt="Foto de escalada" style="width:100%;height:190px;object-fit:cover;border-radius:15px"></aside></div>`;}
function mapView(){return `<div class="page-title"><div><div class="eyebrow">GEOGRAFÍA PERSONAL</div><h1>Mi mapa</h1><p>Esta es tu cartografía personal: muestra los puntos GPS guardados en tus salidas, no la base comunitaria.</p><p class="meta">Las ascensiones importadas en My Progress siguen en tu Carnet de escalada. No aparecen como marcadores porque la exportación de 8a.nu no incluye coordenadas GPS para cada vía.</p><a class="btn small ghost" href="../app.html?view=logbook">Abrir mi Carnet de escalada</a></div></div><div class="panel"><div class="row" style="margin-bottom:12px"><div><strong>${locations.length} puntos guardados</strong><div class="meta">Cada marcador abre tu salida y permite navegar al lugar.</div></div><span class="pill">GPS privado por defecto</span></div><div id="world-map"></div></div><div class="list" style="margin-top:15px">${locations.map(l=>{const s=sessions.find(x=>x.id===l.session_id);return `<div class="point-row"><div><strong data-no-translate>${esc(l.label)}</strong><div class="meta"><span data-no-translate>${esc(s?.area||'Zone')}</span> · ${esc(l.location_type)}</div></div><div class="card-actions"><a class="btn small ghost" target="_blank" rel="noopener" href="${mapsLink(l.latitude,l.longitude)}">Cómo llegar</a><button class="btn small" data-open-session="${l.session_id}">Ver salida</button></div></div>`;}).join('')||'<div class="empty">Tus próximos lugares aparecerán aquí.</div>'}</div>`;}
function filteredMeetups(){const zone=(root.querySelector('#meetup-zone')?.value||'').trim().toLocaleLowerCase(window.VH_I18N?.locale||'fr-CH'),day=root.querySelector('#meetup-day')?.value||'',kind=root.querySelector('#meetup-discipline')?.value||'';return meetups.filter(m=>(!zone||m.zone.toLocaleLowerCase(window.VH_I18N?.locale||'fr-CH').includes(zone))&&(!day||m.starts_at.slice(0,10)===day)&&(!kind||m.discipline===kind));}
function drawMeetupResults(){const n=root.querySelector('#meetup-results');if(n)n.innerHTML=filteredMeetups().map(meetupCard).join('')||'<div class="empty">No hay propuestas que coincidan con los filtros.</div>';bindMeetupButtons();}
function meetupsView(){return `<div class="page-title"><div><div class="eyebrow">ENCUENTRA TU CORDADA</div><h1>Quedadas</h1><p>Planes reales, con fecha, zona, grado y expectativas claras.</p></div><button class="btn lime" id="new-meetup">＋ Proponer salida</button></div><div class="notice warn" style="margin-bottom:17px">Las competencias de aseguramiento son autodeclaradas. Acordad y comprobad personalmente la compatibilidad y los sistemas de seguridad antes de escalar.</div><div class="grid-2"><section><div class="panel" style="margin-bottom:12px"><div class="form-grid"><label class="field">Zona<input class="input" id="meetup-zone" placeholder="Filtrar por zona"></label><label class="field">Fecha<input class="input" id="meetup-day" type="date"></label><label class="field">Tipo<select class="select" id="meetup-discipline"><option value="">Todos los tipos</option><option value="sport">Deportiva</option><option value="boulder">Bloque</option><option value="trad">Tradicional</option><option value="multipitch">Vía larga</option><option value="indoor">Sala</option></select></label></div></div><div class="list" id="meetup-results">${meetups.map(meetupCard).join('')||'<div class="empty">Todavía no hay propuestas. Publica la primera.</div>'}</div></section><aside class="panel"><div class="eyebrow">COMPATIBILIDAD</div><h2>Coincidir no es solo tener el mismo grado.</h2><p class="subtle">Ten en cuenta disciplina, horario, objetivos y experiencia real de cada persona.</p><div class="tag-row"><span class="tag">Zona y desplazamiento</span><span class="tag">Fecha y horario</span><span class="tag">Sol / sombra</span><span class="tag">Grados</span><span class="tag">Primero / segundo</span><span class="tag">Aseguramiento</span></div></aside></div>`;}
function profileView(){return `<div class="page-title"><div><div class="eyebrow">QUIÉN ERES EN LA ROCA</div><h1>Mi perfil</h1><p>Describe tu práctica para que otros escaladores sepan qué tipo de cordada buscas.</p></div></div><div class="profile-grid"><aside class="profile-cover"><div class="avatar">${esc((profile?.display_name||'C').slice(0,1).toUpperCase())}</div><h2 data-no-translate>${esc(profile?.display_name||'Membre')}</h2><p>${profile?.home_area ? '<span data-no-translate>'+esc(profile.home_area)+'</span>' : 'Zone habituelle non renseignée'}</p><div class="profile-badges"><span>${profile?.experience_years??'—'} años</span><span>${profile?.climbs_outdoor?'Exterior':'Sin exterior'}</span><span>${profile?.climbs_indoor?'En salle':'Sans pratique en salle'}</span></div></aside><section class="panel"><form id="profile-form"><div class="form-grid"><label class="field">Nombre visible<input class="input" name="display_name" required maxlength="80" value="${esc(profile?.display_name||'')}"></label><label class="field">Zona habitual<input class="input" name="home_area" maxlength="160" placeholder="Chablais, Valais, Lausanne…" value="${esc(profile?.home_area||'')}"></label><label class="field">Años de experiencia<input class="input" name="experience_years" type="number" min="0" max="100" value="${profile?.experience_years??''}"></label><label class="field">Grado máximo de primero<input class="input" name="max_lead_grade" maxlength="24" placeholder="7b+" value="${esc(profile?.max_lead_grade||'')}"></label><label class="field">Grado máximo de segundo / top-rope<input class="input" name="max_top_rope_grade" maxlength="24" placeholder="8a" value="${esc(profile?.max_top_rope_grade||'')}"></label><label class="field">Formación / titulaciones declaradas<input class="input" name="qualifications" maxlength="1200" placeholder="Entidad y año, si procede" value="${esc(profile?.qualifications||'')}"></label><label class="field wide">Experiencia de aseguramiento<textarea class="textarea" name="training_details" maxlength="1200" placeholder="Aseguramiento dinámico, exterior, reuniones, vías largas…">${esc(profile?.training_details||'')}</textarea></label><label class="field wide">Sobre mí<textarea class="textarea" name="bio" maxlength="800">${esc(profile?.bio||'')}</textarea></label></div><div class="form-section"><h3>Mi práctica</h3><div class="form-grid"><label class="checkline"><input type="checkbox" name="climbs_indoor" ${profile?.climbs_indoor?'checked':''}> Escalo en sala</label><label class="checkline"><input type="checkbox" name="climbs_outdoor" ${profile?.climbs_outdoor?'checked':''}> Escalo en exterior</label><label class="checkline"><input type="checkbox" name="climbs_lead" ${profile?.climbs_lead?'checked':''}> Escalo de primero</label><label class="checkline"><input type="checkbox" name="climbs_second" ${profile?.climbs_second?'checked':''}> Escalo de segundo</label><label class="checkline"><input type="checkbox" name="belays_top_rope" ${profile?.belays_top_rope?'checked':''}> Aseguro en top-rope / segundo</label><label class="checkline"><input type="checkbox" name="belays_lead" ${profile?.belays_lead?'checked':''}> Aseguro a un primero</label><label class="checkline"><input type="checkbox" name="dynamic_belay_training" ${profile?.dynamic_belay_training?'checked':''}> He recibido formación sobre aseguramiento dinámico</label><label class="checkline"><input type="checkbox" name="profile_visible" ${profile?.profile_visible?'checked':''}> Mostrar mi perfil a otros miembros</label></div></div><div class="notice warn" style="margin-top:18px">La formación y las competencias son autodeclaradas. La aplicación no las valida ni emite acreditaciones. El perfil permanece oculto a otros miembros hasta que actives su visibilidad.</div><div class="form-actions"><button class="btn lime" type="submit">Guardar mi perfil</button></div></form></section></div>`;}
function renderView(){
 if(demo){renderDemo();return;}
 if(view==='map')view='mapping';
 const content={home:homeView,sessions:sessionsView,mapping:communityMappingView,meetups:meetupsView,messages:messagesView,guide:guideView,notifications:notificationsView,profile:profileView}[view]();
 shell(content);bindShared();if(view==='mapping')bindCommunityMapping(root,supabase,user?.id,notify,isAdmin);if(view==='guide'){mountOfflinePackList();bindCommunityGuide(root,user?.id);}if(view==='notifications')bindNotificationButtons();
}
async function mountWorldMap(){
 if(!window.L){notify('El mapa no se ha cargado. Comprueba la conexión.',true);return;}
 const node=root.querySelector('#world-map');if(!node)return;if(worldMap){worldMap.remove();worldMap=null;}
 const valid=locations.filter(l=>validCoord(l.latitude,l.longitude)),center=valid.length?[Number(valid[0].latitude),Number(valid[0].longitude)]:[46.45,7.1];
 worldMap=L.map(node).setView(center,valid.length?10:7);
 L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap contributors</a>'}).addTo(worldMap);
 const bounds=[];for(const l of valid){const s=sessions.find(x=>x.id===l.session_id),pt=[Number(l.latitude),Number(l.longitude)];bounds.push(pt);const rs=routes.filter(r=>r.session_id===l.session_id).map(r=>esc(r.route_name)+' ('+esc(r.grade||'—')+')').join(', ');L.marker(pt).addTo(worldMap).bindPopup(`<strong>${esc(l.label)}</strong><br>${esc(s?.area||'Zona')}<br>Vías: ${rs||'Sin vías registradas'}<br><a href="${mapsLink(l.latitude,l.longitude)}" target="_blank" rel="noopener">Navegar con Google Maps</a>`);}
 if(bounds.length>1)worldMap.fitBounds(bounds,{padding:[25,25]});setTimeout(()=>worldMap?.invalidateSize(),150);
}
function bindShared(){
 root.querySelector('#new-session')?.addEventListener('click',openSessionForm);
 root.querySelector('#guide-search')?.addEventListener('submit',searchOpenBeta);
 root.querySelectorAll('[data-open-chat]').forEach(b=>b.addEventListener('click',()=>openChat(b.dataset.openChat)));
 root.querySelectorAll('[data-open-offline]').forEach(b=>b.addEventListener('click',()=>openOfflinePack(b.dataset.openOffline)));
 root.querySelectorAll('[data-bookmark-route]').forEach(b=>b.addEventListener('click',()=>bookmarkGuideRoute(b.dataset.bookmarkRoute)));
 root.querySelectorAll('[data-save-offline]').forEach(b=>b.addEventListener('click',()=>saveOfflineArea(b.dataset.saveOffline)));
 root.querySelector('#new-meetup')?.addEventListener('click',openMeetupForm);
 root.querySelectorAll('[data-open-session]').forEach(b=>b.addEventListener('click',()=>openSessionDetail(b.dataset.openSession)));
 root.querySelectorAll('[data-delete-session]').forEach(b=>b.addEventListener('click',()=>deleteSession(b.dataset.deleteSession)));
 bindMeetupButtons();
 root.querySelector('#profile-form')?.addEventListener('submit',saveProfile);
 root.querySelector('#invite-form')?.addEventListener('submit',createInvite);
 root.querySelector('#new-dm-form')?.addEventListener('submit',createDirectMessage);
 ['meetup-zone','meetup-day','meetup-discipline'].forEach(id=>root.querySelector('#'+id)?.addEventListener('input',drawMeetupResults));
}
function bindMeetupButtons(){
 root.querySelectorAll('[data-join-meetup]').forEach(b=>b.addEventListener('click',()=>joinMeetup(b.dataset.joinMeetup)));
 root.querySelectorAll('[data-leave-meetup]').forEach(b=>b.addEventListener('click',()=>leaveMeetup(b.dataset.leaveMeetup)));
}
function openModal(title,content){
 const wrap=document.createElement('div');wrap.className='modal-backdrop';wrap.innerHTML=`<section class="modal"><div class="modal-head"><div><div class="eyebrow">VERTICAL HORIZONS</div><h2>${esc(title)}</h2></div><button class="icon-btn" type="button" data-close>✕</button></div>${content}</section>`;document.body.append(wrap);
 wrap.addEventListener('click',e=>{if(e.target===wrap||e.target.closest('[data-close]'))wrap.remove();});return wrap;
}
function openSessionForm(){
 pendingPoints=[];
 const dialog=openModal('Registrar una salida',
  '<form id="session-form">' +
  '<div class="form-grid">' +
  '<label class="field">Nombre de la jornada<input class="input" name="title" required maxlength="140" placeholder="Un día en la roca"></label>' +
  '<label class="field">Zona / escuela<input class="input" name="area" required maxlength="180" placeholder="Saint-Loup, Gastlosen…"></label>' +
  '<label class="field">Fecha<input class="input" name="session_date" type="date" required value="'+dateInput()+'"></label>' +
  '<label class="field">Tipo<select class="select" name="discipline"><option value="sport">Deportiva</option><option value="boulder">Bloque</option><option value="trad">Tradicional</option><option value="multipitch">Vía larga</option><option value="indoor">Sala</option><option value="other">Otra</option></select></label>' +
  '<label class="field">Orientación / luz<select class="select" name="conditions"><option value="unknown">Sin dato</option><option value="sun">Sol</option><option value="shade">Sombra</option><option value="mixed">Sol y sombra</option><option value="cloudy">Nublado</option></select></label>' +
  '<label class="field">Estado de la roca<select class="select" name="rock_condition"><option value="unknown">Sin dato</option><option value="dry">Seca</option><option value="damp">Húmeda</option><option value="wet">Mojada</option></select></label>' +
  '<label class="field">Temperatura aproximada (°C)<input class="input" type="number" name="temperature_c" min="-40" max="60"></label>' +
  '<label class="field">Visibilidad de la salida<select class="select" name="visibility"><option value="private">Solo yo (privada)</option><option value="beta">Compartir con la beta</option></select></label>' +
  '<label class="field wide">Notas<textarea class="textarea" name="notes" maxlength="4000" placeholder="Compañeros, condiciones, sensaciones…"></textarea></label>' +
  '</div>' +
  '<div class="form-section gps-section">' +
  '<div class="row"><div><h3>Puntos GPS de esta salida</h3><p class="meta">Añade el parking, el acceso y el sector por separado. Puedes usar tu ubicación actual o tocar el mapa para colocar cada marcador.</p></div><span class="pill">Privados por defecto</span></div>' +
  '<div class="form-grid">' +
  '<label class="field">Tipo de punto<select class="select" id="point-type"><option value="parking">Parking</option><option value="access">Acceso</option><option value="sector">Sector</option><option value="other">Otro</option></select></label>' +
  '<label class="field">Nombre del punto<input class="input" id="point-label" maxlength="120" placeholder="Ej. Parking principal"></label>' +
  '</div>' +
  '<div class="map-tools"><button class="btn lime" type="button" id="use-gps">◎ Usar mi ubicación actual</button><label class="checkline"><input type="checkbox" id="point-share"> Compartir este punto con la beta</label></div>' +
  '<p class="meta gps-help" id="point-map-status" role="status">Toca el mapa para elegir una posición. La ubicación no se guarda hasta que pulses «Añadir este punto».</p>' +
  '<div id="session-map" aria-label="Mapa para elegir una posición GPS"></div>' +
  '<details class="gps-manual" id="point-manual"><summary>Introducir coordenadas manualmente</summary><div class="form-grid"><label class="field">Latitud<input class="input" id="point-lat" type="number" step="any" inputmode="decimal" placeholder="46.000000"></label><label class="field">Longitud<input class="input" id="point-lng" type="number" step="any" inputmode="decimal" placeholder="7.000000"></label></div></details>' +
  '<div class="gps-pending-head"><strong id="pending-count">Vous n’avez pas encore ajouté de point</strong><span class="meta">Puedes añadir varios</span></div>' +
  '<div id="pending-points" class="list"></div>' +
  '<button class="btn small ghost" type="button" id="add-point">＋ Añadir este punto</button>' +
  '</div>' +
  '<div class="form-actions"><button class="btn ghost" type="button" data-close>Cancelar</button><button class="btn lime" type="submit">Guardar salida</button></div>' +
  '</form>');

 const latInput=dialog.querySelector('#point-lat');
 const lngInput=dialog.querySelector('#point-lng');
 const labelInput=dialog.querySelector('#point-label');
 const status=dialog.querySelector('#point-map-status');
 const gpsButton=dialog.querySelector('#use-gps');
 const addButton=dialog.querySelector('#add-point');
 const list=dialog.querySelector('#pending-points');
 const pendingMarkers=[];
 let draftMarker=null;
 const typeLabels={parking:'Parking',access:'Acceso',sector:'Sector',other:'Otro'};
 const statusText=(message,error=false)=>{status.textContent=message;status.classList.toggle('error',error);};
 const putDraftOnMap=(lat,lng,message)=>{
  latInput.value=Number(lat).toFixed(6);lngInput.value=Number(lng).toFixed(6);
  if(pickMap){
   const point=[Number(lat),Number(lng)];
   if(draftMarker)draftMarker.setLatLng(point);else draftMarker=L.marker(point).addTo(pickMap);
   pickMap.setView(point,Math.max(14,pickMap.getZoom()));
  }
  statusText(message);
 };
 const renderPendingPoints=()=>{
  list.innerHTML=pendingPoints.map((point,index)=>'<div class="point-row"><div><strong>'+esc(point.label)+'</strong><div class="meta">'+esc(typeLabels[point.location_type])+' · '+point.latitude.toFixed(5)+', '+point.longitude.toFixed(5)+(point.share_with_beta?' · Compartido':' · Privado')+'</div></div><div class="card-actions"><button type="button" class="btn small ghost" data-focus-point="'+index+'">Ver</button><button type="button" class="btn small ghost" data-remove-point="'+index+'">Quitar</button></div></div>').join('');
  dialog.querySelector('#pending-count').textContent=pendingPoints.length?pendingPoints.length+' punto(s) preparado(s)':'Aún no has añadido puntos';
  list.querySelectorAll('[data-focus-point]').forEach(button=>button.addEventListener('click',()=>{
   const marker=pendingMarkers[Number(button.dataset.focusPoint)];
   if(marker&&pickMap){pickMap.setView(marker.getLatLng(),16);marker.openPopup();}
  }));
  list.querySelectorAll('[data-remove-point]').forEach(button=>button.addEventListener('click',()=>{
   const index=Number(button.dataset.removePoint),marker=pendingMarkers[index];
   if(marker&&pickMap)pickMap.removeLayer(marker);
   pendingPoints.splice(index,1);pendingMarkers.splice(index,1);renderPendingPoints();
  }));
  if(pickMap&&pendingMarkers.filter(Boolean).length>1){
   const bounds=L.latLngBounds(pendingMarkers.filter(Boolean).map(marker=>marker.getLatLng()));
   pickMap.fitBounds(bounds,{padding:[28,28],maxZoom:15});
  }
 };
 if(window.L){
  pickMap=L.map(dialog.querySelector('#session-map')).setView([46.45,7.1],8);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap contributors</a>'}).addTo(pickMap);
  pickMap.on('click',event=>putDraftOnMap(event.latlng.lat,event.latlng.lng,'Posición seleccionada en el mapa. Añádela a la salida cuando esté bien colocada.'));
  setTimeout(()=>pickMap?.invalidateSize(),180);
 }else{
  statusText('El mapa no se ha podido cargar. Puedes introducir las coordenadas manualmente.',true);
  dialog.querySelector('#point-manual').open=true;
 }
 latInput.addEventListener('input',()=>{
  if(validCoord(latInput.value,lngInput.value))putDraftOnMap(latInput.value,lngInput.value,'Coordenadas listas. Comprueba el marcador y añade el punto.');
 });
 lngInput.addEventListener('input',()=>{
  if(validCoord(latInput.value,lngInput.value))putDraftOnMap(latInput.value,lngInput.value,'Coordenadas listas. Comprueba el marcador y añade el punto.');
 });
 gpsButton.addEventListener('click',()=>{
  if(!navigator.geolocation){statusText('Este navegador no permite acceder al GPS. Puedes elegir el punto en el mapa.',true);return;}
  gpsButton.disabled=true;gpsButton.textContent='Obteniendo ubicación…';statusText('Buscando tu posición GPS…');
  navigator.geolocation.getCurrentPosition(position=>{
   const accuracy=Math.round(position.coords.accuracy||0);
   putDraftOnMap(position.coords.latitude,position.coords.longitude,'Ubicación detectada (precisión aproximada: ± '+accuracy+' m). Revisa el marcador antes de añadirlo.');
   gpsButton.disabled=false;gpsButton.textContent='◎ Usar mi ubicación actual';
  },error=>{
   const message=error.code===1?'Permite el acceso a la ubicación en los ajustes del navegador.':error.code===2?'No se ha podido determinar la posición GPS. Comprueba la señal o coloca el marcador en el mapa.':'La búsqueda GPS ha tardado demasiado. Inténtalo de nuevo o selecciona el punto en el mapa.';
   statusText(message,true);notify(message,true);gpsButton.disabled=false;gpsButton.textContent='◎ Usar mi ubicación actual';
  },{enableHighAccuracy:true,timeout:15000,maximumAge:15000});
 });
 addButton.addEventListener('click',()=>{
  const type=dialog.querySelector('#point-type').value;
  const lat=latInput.value.trim(),lng=lngInput.value.trim();
  if(!validCoord(lat,lng)){const message='Elige una posición en el mapa, usa el GPS o introduce dos coordenadas válidas.';statusText(message,true);notify(message,true);return;}
  const label=labelInput.value.trim()||typeLabels[type]||'Punto GPS';
  const point={location_type:type,label,latitude:Number(lat),longitude:Number(lng),share_with_beta:dialog.querySelector('#point-share').checked};
  pendingPoints.push(point);
  let marker=draftMarker;
  if(!marker&&pickMap)marker=L.marker([point.latitude,point.longitude]).addTo(pickMap);
  if(marker)marker.bindPopup('<strong>'+esc(label)+'</strong><br>'+esc(typeLabels[type])+'<br>'+point.latitude.toFixed(6)+', '+point.longitude.toFixed(6));
  pendingMarkers.push(marker||null);draftMarker=null;
  renderPendingPoints();
  labelInput.value='';latInput.value='';lngInput.value='';dialog.querySelector('#point-share').checked=false;
  statusText('Punto añadido. Puedes colocar otro marcador o guardar la salida.');
 });
 dialog.addEventListener('click',event=>{
  if(event.target===dialog||event.target.closest('[data-close]')){
   if(pickMap){pickMap.remove();pickMap=null;}
  }
 });
 dialog.querySelector('#session-form').addEventListener('submit',async event=>{
  event.preventDefault();const form=event.currentTarget,fd=new FormData(form),button=form.querySelector('[type=submit]');button.disabled=true;
  try{
   const payload={user_id:user.id,title:fd.get('title').trim(),area:fd.get('area').trim(),session_date:fd.get('session_date'),discipline:fd.get('discipline'),conditions:fd.get('conditions'),rock_condition:fd.get('rock_condition'),temperature_c:fd.get('temperature_c')===''?null:Number(fd.get('temperature_c')),visibility:fd.get('visibility'),notes:fd.get('notes').trim()};
   const {data,error}=await supabase.from('climb_sessions').insert(payload).select().single();if(error)throw error;
   if(pendingPoints.length){
    const {error:pointError}=await supabase.from('climb_session_locations').insert(pendingPoints.map(point=>({...point,session_id:data.id,user_id:user.id})));
    if(pointError){await supabase.from('climb_sessions').delete().eq('id',data.id);throw pointError;}
   }
   if(pickMap){pickMap.remove();pickMap=null;}
   dialog.remove();await loadData();view='sessions';renderView();openSessionDetail(data.id);notify('Salida guardada con '+pendingPoints.length+' punto(s) GPS.');
  }catch(error){notify(error.message||'No se pudo guardar la salida.',true);button.disabled=false;}
 });
}
async function signedMediaForSession(id){return Promise.all(media.filter(m=>m.session_id===id).map(async f=>{const {data,error}=await supabase.storage.from('climbing-beta-media').createSignedUrl(f.storage_path,600);return {...f,url:error?'':data?.signedUrl||''};}));}
async function openSessionDetail(id){
 const s=sessions.find(x=>x.id===id);if(!s)return;const own=s.user_id===user.id;
 const rs=routes.filter(x=>x.session_id===id),loc=locations.filter(x=>x.session_id===id),files=await signedMediaForSession(id);
 const publicSketches=files.filter(file=>file.url&&file.media_type==='topo'&&file.share_with_beta&&s.visibility==='beta');
 const sessionById=new Map(sessions.map(item=>[item.id,item]));
 const sketchEntries=publicSketches.map(file=>{const route=routes.find(item=>item.id===file.route_id);const routeName=String(route?.route_name||'').trim().toLocaleLowerCase('fr'),grade=String(route?.grade||'').trim().toLocaleLowerCase('fr'),area=String(s.area||'').trim().toLocaleLowerCase('fr');const repetitions=routeName?routes.filter(item=>{const session=sessionById.get(item.session_id);return session?.visibility==='beta'&&String(session.area||'').trim().toLocaleLowerCase('fr')===area&&String(item.route_name||'').trim().toLocaleLowerCase('fr')===routeName&&String(item.grade||'').trim().toLocaleLowerCase('fr')===grade&&['sent','repeated'].includes(item.outcome);}).length:0;return{file,route,grade:route?.grade||'Cotation non renseignée',repetitions};});
 const renderSketchMarkup=(order='grade')=>{
  if(order==='repetitions'){
   const groups=[...new Set(sketchEntries.map(item=>item.repetitions))].sort((a,b)=>b-a);
   return groups.map(count=>"<section class='public-sketch-grade'><h4>"+count+" répétition(s) enregistrée(s) · "+sketchEntries.filter(item=>item.repetitions===count).length+" croquis</h4><div class='photo-grid'>"+sketchEntries.filter(item=>item.repetitions===count).map(item=>"<figure><img src='"+esc(item.file.url)+"' alt='"+esc(item.file.caption||'Croquis public')+"'><figcaption class='meta'>"+esc(item.route?.route_name||item.file.caption||'Voie')+" · "+esc(item.grade)+"</figcaption></figure>").join('')+"</div></section>").join('');
  }
  const grades=[...new Set(sketchEntries.map(item=>item.grade))].sort((a,b)=>a.localeCompare(b,'fr',{numeric:true}));
  return grades.map(grade=>"<section class='public-sketch-grade'><h4>"+esc(grade)+" · "+sketchEntries.filter(item=>item.grade===grade).length+" croquis</h4><div class='photo-grid'>"+sketchEntries.filter(item=>item.grade===grade).sort((a,b)=>b.repetitions-a.repetitions).map(item=>"<figure><img src='"+esc(item.file.url)+"' alt='"+esc(item.file.caption||'Croquis public')+"'><figcaption class='meta'>"+esc(item.route?.route_name||item.file.caption||'Voie')+" · "+item.repetitions+" répétition(s) enregistrée(s)</figcaption></figure>").join('')+"</div></section>").join('');
 };
 const sketchMarkup=renderSketchMarkup();

 const modal=openModal(s.title,`<div class="row"><span class="pill ${s.visibility==='beta'?'lime':''}">${s.visibility==='beta'?'Compartida con la beta':'Privada'}</span><span class="meta">${fmtDate(s.session_date)}</span></div><p class="subtle"><span data-no-translate>${esc(s.area)}</span> · ${disciplineLabel[s.discipline]||s.discipline}</p><p>${s.notes?'<span data-no-translate>'+esc(s.notes)+'</span>':'Aucune note pour cette sortie.'}</p><div class="form-section"><div class="row"><h3>Vías registradas</h3><span class="meta">${rs.length} vías</span></div><div class="list">${rs.map(x=>`<div class="point-row"><div><strong data-no-translate>${esc(x.route_name)}</strong><div class="meta">${esc(x.grade||'—')} · ${outcomeLabel[x.outcome]||x.outcome} · ${x.attempts||'—'} intentos · ${esc(x.style||'')}</div><div class="meta" data-no-translate>${esc(x.comments||'')}</div></div></div>`).join('')||'<div class="empty">Todavía no hay vías registradas.</div>'}</div>${own?`<form id="route-form" style="margin-top:14px"><div class="form-grid"><label class="field">Nombre de la vía<input class="input" name="route_name" required maxlength="160"></label><label class="field">Grado<input class="input" name="grade" maxlength="24" placeholder="7a+"></label><label class="field">Resultado<select class="select" name="outcome"><option value="attempted">Intentada</option><option value="sent">Encadenada</option><option value="project">Proyecto</option><option value="repeated">Repetida</option></select></label><label class="field">Estilo<select class="select" name="style"><option value="lead">De primero</option><option value="top_rope">De segundo / top-rope</option><option value="onsight">A vista</option><option value="flash">Flash</option><option value="redpoint">Redpoint</option><option value="project">Proyecto</option><option value="other">Otro</option></select></label><label class="field">Intentos<input class="input" name="attempts" type="number" min="1" max="999" value="1"></label><label class="field">Notas<input class="input" name="comments" maxlength="1600"></label></div><div class="form-actions"><button class="btn lime" type="submit">Guardar vía</button></div></form>`:'<div class="notice">Esta salida pertenece a otro miembro. El diario compartido es de solo lectura.</div>'}</div><div class="form-section"><h3>Mapa de la jornada</h3><div class="list">${loc.map(l=>`<div class="point-row"><div><strong data-no-translate>${esc(l.label)}</strong><div class="meta">${l.share_with_beta?'Punto compartido':'Punto privado'} · ${Number(l.latitude).toFixed(5)}, ${Number(l.longitude).toFixed(5)}</div></div><a class="btn small ghost" target="_blank" rel="noopener" href="${mapsLink(l.latitude,l.longitude)}">Navegar</a></div>`).join('')||'<div class="empty">No hay puntos GPS guardados.</div>'}</div></div><div class="form-section"><h3>Fotos y croquis</h3><div class="photo-grid">${files.filter(f=>f.url&&f.media_type!=='topo').map(f=>`<figure><img src="${f.url}" alt="${esc(f.caption||'Photo de grimpe')}"><figcaption class="meta" data-no-translate>${esc(f.caption||'')}</figcaption></figure>`).join('')}</div>${s.visibility==='beta'?(sketchEntries.length?"<div class='row'><label class='field'>Organiser par <select id='public-sketch-order'><option value='grade'>Degré</option><option value='repetitions'>Nombre de répétitions</option></select></label></div><div id='public-sketch-groups'>"+sketchMarkup+"</div>":"<p class='meta'>Aucun croquis public partagé pour cette sortie.</p>"):""}${own?`<form id="media-form" style="margin-top:14px"><div class="form-grid"><label class="field">Foto o croquis<input class="input" type="file" name="file" accept="image/jpeg,image/png,image/webp" required></label><label class="field">Vincular a una vía<select class="select" name="route_id"><option value="">Sin asociar a una vía concreta</option>${rs.map(r=>`<option value="${r.id}" data-no-translate>${esc(r.route_name)} · ${esc(r.grade||"—")}</option>`).join("")}</select></label><label class="field">Tipo de imagen<select class="select" name="media_type"><option value="photo">Fotografía</option><option value="topo">Croquis / topo propio</option></select></label><label class="field">Descripción<input class="input" name="caption" maxlength="300"></label></div><label class="checkline" style="margin-top:10px"><input type="checkbox" name="share_with_beta"> Compartir esta imagen si la salida está compartida</label><div class="form-actions"><button class="btn ghost" type="submit">Subir imagen</button></div></form>`:'<p class="meta">Solo el propietario puede añadir imágenes a esta salida.</p>'}</div>`);
 modal.querySelector('.modal-head h2')?.setAttribute('data-no-translate','');
 modal.querySelector('#public-sketch-order')?.addEventListener('change',event=>{const target=modal.querySelector('#public-sketch-groups');if(target)target.innerHTML=renderSketchMarkup(event.currentTarget.value);});
 if(own)modal.querySelector('#route-form').addEventListener('submit',async e=>{e.preventDefault();const fd=new FormData(e.currentTarget),btn=e.currentTarget.querySelector('button');btn.disabled=true;try{const {error}=await supabase.from('climb_routes').insert({session_id:id,user_id:user.id,route_name:fd.get('route_name').trim(),grade:fd.get('grade').trim(),outcome:fd.get('outcome'),style:fd.get('style'),attempts:Number(fd.get('attempts')),comments:fd.get('comments').trim()});if(error)throw error;modal.remove();await loadData();openSessionDetail(id);notify('Vía registrada.');}catch(err){notify(err.message||'No se pudo guardar la vía.',true);btn.disabled=false;}});
 if(own)modal.querySelector('#media-form').addEventListener('submit',async e=>{e.preventDefault();const fd=new FormData(e.currentTarget),file=fd.get('file');if(!(file instanceof File)||!file.size){notify('Selecciona una imagen.',true);return;}if(file.size>8*1024*1024){notify('La imagen no puede superar 8 MB.',true);return;}const btn=e.currentTarget.querySelector('button');btn.disabled=true;let path='';try{const blob=await compressImage(file);path=user.id+'/'+id+'/'+crypto.randomUUID()+'.webp';const {error:up}=await supabase.storage.from('climbing-beta-media').upload(path,blob,{contentType:'image/webp',upsert:false});if(up)throw up;const {error:meta}=await supabase.from('climb_media').insert({session_id:id,user_id:user.id,storage_path:path,route_id:fd.get('route_id')||null,media_type:fd.get('media_type'),caption:fd.get('caption').trim(),share_with_beta:fd.get('share_with_beta')});if(meta){await supabase.storage.from('climbing-beta-media').remove([path]);throw meta;}modal.remove();await loadData();openSessionDetail(id);notify('Imagen añadida al diario.');}catch(err){notify(err.message||'No se pudo subir la imagen.',true);btn.disabled=false;}});
}
async function compressImage(file){const bmp=await createImageBitmap(file),scale=Math.min(1,1800/Math.max(bmp.width,bmp.height)),canvas=document.createElement('canvas');canvas.width=Math.round(bmp.width*scale);canvas.height=Math.round(bmp.height*scale);canvas.getContext('2d').drawImage(bmp,0,0,canvas.width,canvas.height);bmp.close();return new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(new Error('No se pudo procesar la imagen.')),'image/webp',.84));}
async function deleteSession(id){if(!confirm('¿Eliminar esta salida, sus vías, coordenadas y fotos?'))return;const owned=sessions.find(s=>s.id===id);if(!owned||owned.user_id!==user.id){notify('Solo puedes eliminar tus salidas.',true);return;}try{const paths=media.filter(m=>m.session_id===id).map(m=>m.storage_path);if(paths.length){const {error}=await supabase.storage.from('climbing-beta-media').remove(paths);if(error)throw error;}const {error}=await supabase.from('climb_sessions').delete().eq('id',id);if(error)throw error;await loadData();renderView();notify('Salida eliminada.');}catch(err){notify(err.message||'No se pudo eliminar.',true);}}
async function openMeetupForm(){
 const modal=openModal('Proponer una quedada',`<form id="meetup-form"><div class="form-grid"><label class="field">Título<input class="input" name="title" maxlength="140" required placeholder="Deportiva al sol"></label><label class="field">Zona aproximada<input class="input" name="zone" maxlength="160" required placeholder="Chablais / Valais"></label><label class="field">Inicio<input class="input" name="starts_at" type="datetime-local" required></label><label class="field">Fin<input class="input" name="ends_at" type="datetime-local" required></label><label class="field">Tipo<select class="select" name="discipline"><option value="sport">Deportiva</option><option value="boulder">Bloque</option><option value="trad">Tradicional</option><option value="multipitch">Vía larga</option><option value="indoor">Sala</option><option value="other">Otra</option></select></label><label class="field">Orientación<select class="select" name="aspect"><option value="either">Indiferente</option><option value="sun">Sol</option><option value="shade">Sombra</option></select></label><label class="field">Grado mínimo<input class="input" name="grade_min" maxlength="24" placeholder="6b"></label><label class="field">Grado máximo<input class="input" name="grade_max" maxlength="24" placeholder="7c"></label><label class="field">Objetivo<select class="select" name="focus"><option value="fun">Disfrutar</option><option value="volume">Volumen</option><option value="project">Proyecto</option><option value="technique">Técnica</option><option value="endurance">Resistencia</option><option value="strength">Fuerza</option><option value="learning">Aprender</option></select></label><label class="field">Expectativas de aseguramiento<select class="select" name="belay_expectation"><option value="agree_together">Acordar con el grupo</option><option value="top_rope">Escalar de segundo / top-rope</option><option value="lead">Escalar de primero</option><option value="lead_and_belay">Escalar y asegurar a primero</option><option value="experience_required">Experiencia exterior requerida</option></select></label><label class="field">Participantes (incluido tú)<input class="input" type="number" name="max_participants" min="2" max="10" value="3"></label><label class="field wide">Detalles<textarea class="textarea" name="notes" maxlength="1600" placeholder="Horario flexible, aproximación, material y objetivos…"></textarea></label></div><div class="notice warn" style="margin-top:15px">Publica una zona aproximada, no coordenadas de parking o domicilio. Acordad y comprobad personalmente la compatibilidad de aseguramiento.</div><div class="form-actions"><button class="btn lime" type="submit">Publicar quedada</button></div></form>`);
 modal.querySelector('#meetup-form').addEventListener('submit',async e=>{e.preventDefault();const fd=new FormData(e.currentTarget),start=new Date(fd.get('starts_at')),end=new Date(fd.get('ends_at'));if(!(start<end)){notify('La hora de fin debe ser posterior al inicio.',true);return;}const btn=e.currentTarget.querySelector('button');btn.disabled=true;try{const {error}=await supabase.from('climb_meetups').insert({user_id:user.id,title:fd.get('title').trim(),zone:fd.get('zone').trim(),starts_at:start.toISOString(),ends_at:end.toISOString(),discipline:fd.get('discipline'),aspect:fd.get('aspect'),grade_min:fd.get('grade_min').trim()||null,grade_max:fd.get('grade_max').trim()||null,focus:fd.get('focus'),belay_expectation:fd.get('belay_expectation'),max_participants:Number(fd.get('max_participants')),notes:fd.get('notes').trim()});if(error)throw error;modal.remove();await loadData();view='meetups';renderView();notify('Quedada publicada.');}catch(err){notify(err.message||'No se pudo publicar.',true);btn.disabled=false;}});
}
async function joinMeetup(id){try{await rpc('join_climbing_meetup',{p_meetup_id:id});supabase.functions.invoke('send-climbing-push',{body:{meetupId:id}}).catch(()=>{});await loadData();renderView();notify('Te has apuntado. Acordad los detalles y verificad las competencias antes de salir.');}catch(err){notify(err.message||'No se pudo apuntar.',true);}}
async function leaveMeetup(id){try{const {error}=await supabase.from('climb_meetup_attendees').delete().eq('meetup_id',id).eq('user_id',user.id);if(error)throw error;await loadData();renderView();notify('Has cancelado tu participación.');}catch(err){notify(err.message||'No se pudo cancelar.',true);}}
async function saveProfile(e){e.preventDefault();const fd=new FormData(e.currentTarget),payload={user_id:user.id,display_name:fd.get('display_name').trim(),home_area:fd.get('home_area').trim()||null,experience_years:fd.get('experience_years')===''?null:Number(fd.get('experience_years')),max_lead_grade:fd.get('max_lead_grade').trim()||null,max_top_rope_grade:fd.get('max_top_rope_grade').trim()||null,qualifications:fd.get('qualifications').trim()||null,training_details:fd.get('training_details').trim()||null,bio:fd.get('bio').trim()||null,climbs_indoor:fd.has('climbs_indoor'),climbs_outdoor:fd.has('climbs_outdoor'),climbs_lead:fd.has('climbs_lead'),climbs_second:fd.has('climbs_second'),belays_top_rope:fd.has('belays_top_rope'),belays_lead:fd.has('belays_lead'),dynamic_belay_training:fd.has('dynamic_belay_training'),profile_visible:fd.has('profile_visible')};try{const {error}=await supabase.from('climb_profiles').upsert(payload);if(error)throw error;await loadData();renderView();notify('Perfil actualizado.');}catch(err){notify(err.message||'No se pudo guardar el perfil.',true);}}
async function createInvite(e){e.preventDefault();const fd=new FormData(e.currentTarget),btn=e.currentTarget.querySelector('button');btn.disabled=true;try{const token=await rpc('create_climbing_beta_invite',{p_email:fd.get('email').trim()}),url=new URL('../register.html',location.href);url.searchParams.set('invite',token);const link=url.href;const out=root.querySelector('#invite-result');out.innerHTML=`<div class="token-box"><strong>Invitation créée · valable 14 jours</strong><br>${esc(link)}<br><button class="btn small lime" id="copy-invite" type="button" style="margin-top:10px">Copier le lien</button></div>`;out.querySelector('#copy-invite').addEventListener('click',()=>navigator.clipboard.writeText(link).then(()=>notify('Lien copié.')).catch(()=>notify('Copiez le lien manuellement.')));e.currentTarget.reset();notify('Invitation créée. Partagez-la uniquement avec cette personne.');}catch(err){notify(err.message||'Impossible de créer l’invitation.',true);}finally{btn.disabled=false;}}

function subscribeNotifications(){
 if(notificationChannel){supabase.removeChannel(notificationChannel);notificationChannel=null;}
 if(!user)return;
 notificationChannel=supabase.channel('climb-notifications-'+user.id)
  .on('postgres_changes',{event:'INSERT',schema:'public',table:'climb_notifications',filter:'user_id=eq.'+user.id},payload=>{
   notifications=[payload.new,...notifications.filter(n=>n.id!==payload.new.id)].slice(0,100);
   if(view==='notifications')renderView();else notify(payload.new.title||'Nueva actividad en Climbing.');
  }).subscribe();
}
function conversationTitle(row){
 const c=row.climb_conversations||row;
 if(c.kind==='meetup')return c.title||'Chat de quedada';
 const other=conversationMembers.find(m=>m.conversation_id===c.id&&m.user_id!==user?.id);
 return profilesById[other?.user_id]?.display_name||'Conversación privada';
}
function messagesView(){
 const unread=notifications.filter(n=>n.notification_type==='message'&&!n.read_at).length;
 const people=Object.entries(profilesById).filter(([id,p])=>id!==user?.id&&p.profile_visible);
 return `<div class="page-title"><div><div class="eyebrow">CORDADA CONECTADA</div><h1>Chat</h1><p>Mensajes privados y conversaciones de tus quedadas.</p></div><span class="pill lime">${unread} non lus</span></div>
 <section class="panel"><div class="panel-header"><div><h2>Tus conversaciones</h2><p class="meta">Solo participan los miembros añadidos a cada conversación.</p></div></div>
 <div class="list">${conversations.map(row=>{const c=row.climb_conversations;return c?`<article class="point-row"><div><strong data-no-translate>${esc(conversationTitle(row))}</strong><div class="meta">${c.kind==='meetup'?'Chat de quedada':'Mensaje privado'} · ${fmtDate(c.last_message_at)}</div></div><button class="btn small" data-open-chat="${c.id}">Abrir chat</button></article>`:''}).join('')||'<div class="empty">Aún no tienes conversaciones. Puedes iniciar una conversación con un miembro que haya hecho visible su perfil o apuntarte a una quedada.</div>'}</div></section>
 <section class="panel soft" style="margin-top:16px"><h3>Iniciar una conversación</h3><form id="new-dm-form" class="row"><label class="field" style="flex:1">Miembro<select class="select" name="other_user" required><option value="">Selecciona un miembro</option>${people.map(([id,p])=>`<option value="${id}" data-no-translate>${esc(p.display_name)} · ${esc(p.home_area||'Zone non renseignée')}</option>`).join('')}</select></label><button class="btn lime" type="submit" ${people.length?'':'disabled'}>Escribir</button></form><p class="meta">Solo aparecen los perfiles que han decidido ser visibles.</p></section>`;
}
async function openChat(id){
 const row=conversations.find(x=>x.climb_conversations?.id===id),title=row?conversationTitle(row):'Chat';
 const modal=openModal(title,`<div class="chat-messages" id="chat-messages"><div class="empty">Cargando mensajes…</div></div><form id="chat-form" class="chat-compose"><textarea class="textarea" name="body" maxlength="4000" rows="2" required placeholder="Escribe un mensaje…"></textarea><button class="btn lime" type="submit">Enviar</button></form><p class="meta">Mantén la conversación respetuosa. No compartas ubicaciones privadas sin permiso.</p>`);
 modal.querySelector('.modal-head h2')?.setAttribute('data-no-translate','');
 const box=modal.querySelector('#chat-messages');
 const render=async()=>{const {data,error}=await supabase.from('climb_messages').select('id,sender_id,body,created_at').eq('conversation_id',id).is('deleted_at',null).order('created_at',{ascending:true}).limit(150);if(error)throw error;box.innerHTML=(data||[]).map(m=>`<div class="chat-bubble ${m.sender_id===user.id?'mine':''}"><div data-no-translate>${esc(m.body)}</div><small>${m.sender_id===user.id?'Moi':'<span data-no-translate>'+esc(profilesById[m.sender_id]?.display_name||'Membre')+'</span>'} · ${new Date(m.created_at).toLocaleString(window.VH_I18N?.locale||'fr-CH',{dateStyle:'short',timeStyle:'short',timeZone:'Europe/Zurich'})}</small></div>`).join('')||'<div class="empty">Sé el primero en saludar.</div>';box.scrollTop=box.scrollHeight;};
 try{
  await render();
  await supabase.from('climb_conversation_members').update({last_read_at:new Date().toISOString()}).eq('conversation_id',id).eq('user_id',user.id);
  activeChatChannel=supabase.channel('climb-chat-'+id).on('postgres_changes',{event:'INSERT',schema:'public',table:'climb_messages',filter:'conversation_id=eq.'+id},()=>render().catch(showError)).subscribe();
  modal.addEventListener('click',e=>{if(e.target===modal||e.target.closest('[data-close]')){if(activeChatChannel){supabase.removeChannel(activeChatChannel);activeChatChannel=null;}}});
  modal.querySelector('#chat-form').addEventListener('submit',async e=>{e.preventDefault();const form=e.currentTarget,fd=new FormData(form),body=String(fd.get('body')||'').trim(),btn=form.querySelector('button');if(!body)return;btn.disabled=true;try{const {data,error}=await supabase.from('climb_messages').insert({conversation_id:id,sender_id:user.id,body}).select('id').single();if(error)throw error;form.reset();await render();supabase.functions.invoke('send-climbing-push',{body:{messageId:data.id}}).catch(()=>{});}catch(err){notify(err.message||'No se pudo enviar el mensaje.',true);}finally{btn.disabled=false;}});
 }catch(err){box.innerHTML=`<div class="message error">${esc(err.message||'No se pudieron cargar los mensajes.')}</div>`;}
}
async function createDirectMessage(e){
 e.preventDefault();const fd=new FormData(e.currentTarget),other=fd.get('other_user');if(!other)return;
 try{const id=await rpc('create_climbing_dm',{p_other_user:other});await loadData();view='messages';renderView();openChat(id);}catch(err){notify(err.message||'No se pudo iniciar la conversación.',true);}
}
function notificationTypeLabel(type){
 const labels={message:'Message',meetup_join:'Inscription à une sortie',meetup_update:'Mise à jour de sortie',invite:'Invitation',system:'Système'};
 const label=labels[type]||'Notification';return window.VH_I18N?.translate(label)||label;
}
function notificationsView(){
 const unread=notifications.filter(n=>!n.read_at);
 return `<div class="page-title"><div><div class="eyebrow">CENTRO DE ACTIVIDAD</div><h1>Avisos</h1><p>Mensajes, quedadas y actividad de tu comunidad.</p></div><span class="pill lime">${unread.length} sin leer</span></div>
 <section class="panel"><div class="row"><h2>Notificaciones</h2><button class="btn small ghost" id="mark-all-read" ${unread.length?'':'disabled'}>Marcar todas como leídas</button></div><div class="list" style="margin-top:14px">${notifications.map(n=>`<article class="point-row ${n.read_at?'':'notification-unread'}"><div><strong ${n.notification_type==='message'?'data-no-translate':''}>${esc(n.notification_type==='meetup_join'?(window.VH_I18N?.translate('Nouvelle inscription à votre sortie')||'Nouvelle inscription à votre sortie'):n.notification_type==='message'&&n.title==='Nuevo mensaje'?(window.VH_I18N?.translate('Nouveau message')||'Nouveau message'):n.title)}</strong><div data-no-translate>${esc(n.body||'')}</div><div class="meta">${fmtDate(n.created_at)} · ${notificationTypeLabel(n.notification_type)}</div></div><div class="card-actions">${!n.read_at?`<button class="btn small ghost" data-read-notification="${n.id}">Leída</button>`:''}${n.notification_type==='message'?`<button class="btn small" data-open-chat="${n.entity_id}">Abrir</button>`:''}</div></article>`).join('')||'<div class="empty">Todavía no tienes avisos.</div>'}</div></section>
 <section class="panel soft" style="margin-top:16px"><div class="eyebrow">NOTIFICACIONES PUSH</div><h2>Recibe avisos aunque no tengas la app abierta</h2><p class="subtle">Necesitas permitir las notificaciones en el navegador y tener activada la clave push del servidor. Puedes retirar el permiso cuando quieras.</p><div class="card-actions"><button class="btn lime" id="enable-push" ${typeof VAPID_PUBLIC_KEY!=='undefined'&&VAPID_PUBLIC_KEY?'':'disabled'}>Activar notificaciones</button><button class="btn ghost" id="disable-push">Desactivar en este dispositivo</button></div><p class="meta" id="push-status">${typeof VAPID_PUBLIC_KEY!=='undefined'&&VAPID_PUBLIC_KEY?'Configura este dispositivo para recibir notificaciones.':'Pendiente de configurar VAPID en el servidor y en el build público.'}</p></section>`;
}
function bindNotificationButtons(){
 root.querySelectorAll('[data-read-notification]').forEach(b=>b.addEventListener('click',async()=>{try{const {error}=await supabase.from('climb_notifications').update({read_at:new Date().toISOString()}).eq('id',b.dataset.readNotification);if(error)throw error;await loadData();renderView();}catch(e){notify(e.message,true);}}));
 root.querySelector('#mark-all-read')?.addEventListener('click',async()=>{try{const {error}=await supabase.from('climb_notifications').update({read_at:new Date().toISOString()}).is('read_at',null).eq('user_id',user.id);if(error)throw error;await loadData();renderView();}catch(e){notify(e.message,true);}});
 root.querySelector('#enable-push')?.addEventListener('click',enablePush);
 root.querySelector('#disable-push')?.addEventListener('click',disablePush);
 root.querySelector('#new-dm-form')?.addEventListener('submit',createDirectMessage);
}
function urlBase64ToUint8Array(value){const padding='='.repeat((4-value.length%4)%4),base64=(value+padding).replace(/-/g,'+').replace(/_/g,'/'),raw=atob(base64);return Uint8Array.from(raw,c=>c.charCodeAt(0));}
async function enablePush(){
 if(typeof VAPID_PUBLIC_KEY==='undefined'||!VAPID_PUBLIC_KEY){notify('El servidor todavía no tiene configurada la clave pública VAPID.',true);return;}
 if(!('serviceWorker'in navigator)||!('PushManager'in window)){notify('Este navegador no admite Web Push.',true);return;}
 try{
  const permission=await Notification.requestPermission();if(permission!=='granted')throw new Error('Permiso de notificaciones no concedido.');
  const reg=await navigator.serviceWorker.ready;
  const subscription=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:urlBase64ToUint8Array(VAPID_PUBLIC_KEY)});
  const json=subscription.toJSON(),{error}=await supabase.from('climb_push_subscriptions').upsert({user_id:user.id,endpoint:json.endpoint,p256dh:json.keys.p256dh,auth_secret:json.keys.auth,user_agent:navigator.userAgent,updated_at:new Date().toISOString()},{onConflict:'endpoint'});
  if(error)throw error;notify('Notificaciones activadas en este dispositivo.');
  const status=root.querySelector('#push-status');if(status)status.textContent='Este dispositivo está registrado para recibir avisos.';
 }catch(e){notify(e.message||'No se pudieron activar las notificaciones.',true);}
}
async function disablePush(){
 try{const reg=await navigator.serviceWorker.ready,sub=await reg.pushManager.getSubscription();if(sub){const endpoint=sub.endpoint;await supabase.from('climb_push_subscriptions').delete().eq('endpoint',endpoint).eq('user_id',user.id);await sub.unsubscribe();}notify('Notificaciones desactivadas en este dispositivo.');const status=root.querySelector('#push-status');if(status)status.textContent='Este dispositivo ya no está suscrito.';}catch(e){notify(e.message||'No se pudo desactivar.',true);}
}
function guideView(){
 return `<div class="page-title"><div><div class="eyebrow">CATALOGUE ET CARNET PERSONNEL</div><h1>Guide d’escalade</h1><p>Consultez le catalogue OpenBeta ou créez vos propres zones, secteurs et voies.</p></div><div class="card-actions"><span class="pill lime">Données CC0 · OpenBeta</span><button class="btn lime" type="button" data-new-community-area>＋ Ajouter manuellement</button></div></div>
 <section class="panel"><form id="guide-search" class="row"><label class="field" style="flex:1">Zone, secteur ou école<input class="input" name="search" maxlength="80" minlength="2" required placeholder="Ex. Saint-Loup, Gastlosen, Magic Wood…"></label><button class="btn lime" type="submit">Rechercher</button></form><p class="meta">Le catalogue est fourni par OpenBeta et dépend de sa disponibilité. La création manuelle reste toujours accessible ci-dessous, même en cas de panne du catalogue.</p></section>
 <div id="guide-results" class="list" style="margin-top:16px"><div class="empty">Recherchez une zone dans le catalogue ou ajoutez-la manuellement.</div></div>
 <section class="panel community-guide-panel" style="margin-top:18px"><div class="row"><div><div class="eyebrow">CARNET PERSONNEL & COMMUNAUTAIRE</div><h2>Mes zones, mes secteurs, mes voies</h2><p class="meta">Créez une zone, ajoutez-y des secteurs puis saisissez les voies et vos ascensions. Chaque fiche est privée par défaut ; le partage est facultatif.</p></div><div class="card-actions"><button class="btn small ghost" type="button" data-refresh-community-guide>↻ Actualiser</button><button class="btn lime" type="button" data-new-community-area>＋ Créer une zone</button></div></div><div class="notice" style="margin-top:12px">Pour commencer : <strong>Créer une zone → Ajouter un secteur → Ajouter une voie → Carnet / ascension.</strong> Les coordonnées GPS sont facultatives et restent privées sauf partage explicite.</div><div id="community-guide-map" class="community-guide-map"></div><div id="community-guide-list" class="list"><div class="empty">Chargement de votre carnet…</div></div><div class="form-section"><h3>Mon carnet d’ascensions</h3><p class="meta">Retrouvez vos essais et vos réalisations, et suivez les entrées partagées par vos amis sur les voies de la communauté.</p><div id="community-route-carnet" class="list"></div></div></section>
 <section class="panel soft" style="margin-top:16px"><div class="row"><div><h3>Mes zones hors connexion</h3><p class="meta">Paquets enregistrés sur cet appareil. Ils comprennent le guide et une cartographie vectorielle simplifiée OpenStreetMap.</p></div><span class="pill">Appareil uniquement</span></div><div id="offline-pack-list" class="list"></div></section>
 <p class="footer-note">OpenBeta publie les données d’escalade (hors photographies) sous CC0. OpenStreetMap © contributeurs, données sous ODbL. <a href="https://openbeta.io" target="_blank" rel="noopener">OpenBeta</a> · <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>.</p>`;
}
async function loadCachedGuide(term){
 const {data,error}=await supabase.from('climb_guide_areas')
  .select('source_uuid,area_name,path_tokens,total_climbs,latitude,longitude')
  .ilike('area_name','%'+term+'%').limit(8);
 if(error)throw error;
 const areas=data||[];
 if(!areas.length)return [];
 const {data:routeRows,error:routeError}=await supabase.from('climb_guide_routes')
  .select('source_uuid,area_uuid,route_name,grade_french,grade_font,grade_uiaa,discipline,length_m,bolts_count,safety,description,location_info,protection,latitude,longitude')
  .in('area_uuid',areas.map(a=>a.source_uuid)).limit(600);
 if(routeError)throw routeError;
 return areas.map(a=>({uuid:a.source_uuid,area_name:a.area_name,pathTokens:a.path_tokens||[],
  totalClimbs:a.total_climbs||0,metadata:{lat:a.latitude,lng:a.longitude},
  climbs:(routeRows||[]).filter(r=>r.area_uuid===a.source_uuid).map(r=>({
   uuid:r.source_uuid,name:r.route_name,grades:{french:r.grade_french,font:r.grade_font,uiaa:r.grade_uiaa},
   type:r.discipline||{},length:r.length_m,boltsCount:r.bolts_count,safety:r.safety,
   content:{description:r.description,location:r.location_info,protection:r.protection},
   metadata:{lat:r.latitude,lng:r.longitude}
  }))
 }));
}
async function searchOpenBeta(e){
 e.preventDefault();
 const form=e.currentTarget,term=String(new FormData(form).get('search')||'').trim();
 if(term.length<2)return;
 const out=root.querySelector('#guide-results'),button=form.querySelector('[type="submit"]');
 if(!out)return;
 guideResults=[];
 if(button)button.disabled=true;
 out.innerHTML='<div class="empty">Consultation du catalogue ouvert…</div>';
 let upstreamError=null,cacheError=null;
 try{
  const {data,error}=await supabase.functions.invoke('openbeta-catalog',{body:{search:term}});
  if(error)throw error;
  guideResults=Array.isArray(data?.areas)?data.areas:[];
 }catch(error){upstreamError=error?.message||'Service OpenBeta indisponible.';}
 try{
  if(!guideResults.length)guideResults=await loadCachedGuide(term);
 }catch(error){cacheError=error?.message||'Le catalogue local est indisponible.';}
 renderGuideResults(out);
 if(!guideResults.length){
  const detail=upstreamError?'<p class="meta">OpenBeta : '+esc(upstreamError)+'</p>':'';
  const local=cacheError?'<p class="meta">Catalogue local : '+esc(cacheError)+'</p>':'';
  out.insertAdjacentHTML('beforeend','<div class="notice"><strong>Aucune fiche trouvée pour « '+esc(term)+' ».</strong><p>Vous pouvez créer cette zone et ses fiches manuellement ; cette fonction ne dépend pas du catalogue externe.</p>'+detail+local+'<button class="btn lime" type="button" data-new-community-area>＋ Créer cette zone manuellement</button></div>');
 }
 if(button)button.disabled=false;
}
function renderGuideResults(out=root.querySelector('#guide-results')){
 if(!out)return;
 out.innerHTML=guideResults.map(a=>`<article class="panel"><div class="row"><div><div class="session-title" data-no-translate>${esc(a.area_name)}</div><div class="meta" data-no-translate>${esc((a.pathTokens||[]).join(' · '))}</div></div><span class="pill">${Number(a.totalClimbs||a.climbs?.length||0)} vías</span></div><p class="meta">${a.metadata?.lat&&a.metadata?.lng?'Coordenadas disponibles':'Sin coordenadas en la ficha'}</p><div class="guide-routes">${(a.climbs||[]).slice(0,12).map(r=>`<div class="point-row"><div><strong><span data-no-translate>${esc(r.name)}</span></strong><div class="meta">${esc(r.grades?.french||r.grades?.font||r.grades?.uiaa||'Grado no indicado')} · ${r.type?.sport?'Deportiva ':''}${r.type?.trad?'Trad ':''}${r.type?.bouldering?'Bloque ':''}${r.length>0?r.length+' m':''}</div>${r.safety?'<div class="meta">Protección: '+esc(r.safety)+'</div>':''}</div><button class="btn small ghost" data-bookmark-route="${esc(r.uuid)}">Enregistrer</button><button class="btn small" data-guide-openbeta-log data-uuid="${esc(r.uuid)}" data-name="${esc(r.name)}">＋ Carnet</button></div>`).join('')||'<div class="empty">No hay vías listadas directamente en este sector.</div>'}</div><div class="card-actions" style="margin-top:12px"><button class="btn small lime" data-save-offline="${esc(a.uuid)}">Guardar zona offline</button><a class="btn small ghost" href="https://openbeta.io" target="_blank" rel="noopener">Abrir OpenBeta ↗</a></div></article>`).join('')||'<div class="empty">No se han encontrado zonas. Prueba con otro nombre.</div>';
 out.querySelectorAll('[data-bookmark-route]').forEach(b=>b.addEventListener('click',()=>bookmarkGuideRoute(b.dataset.bookmarkRoute)));
 out.querySelectorAll('[data-save-offline]').forEach(b=>b.addEventListener('click',()=>saveOfflineArea(b.dataset.saveOffline)));
}
async function bookmarkGuideRoute(uuid){
 try{const {error}=await supabase.from('climb_guide_bookmarks').upsert({user_id:user.id,route_uuid:uuid});if(error)throw error;notify('Vía guardada en tus favoritos.');}catch(e){notify(e.message||'No se pudo guardar la vía.',true);}
}
function openOfflineDb(){
 return new Promise((resolve,reject)=>{const req=indexedDB.open('vh-climbing-offline',1);req.onupgradeneeded=()=>{if(!req.result.objectStoreNames.contains('packs'))req.result.createObjectStore('packs',{keyPath:'id'});};req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);});
}
async function offlineStore(mode,action,value){
 const db=await openOfflineDb();return new Promise((resolve,reject)=>{const tx=db.transaction('packs',mode),store=tx.objectStore('packs'),req=action==='all'?store.getAll():action==='get'?store.get(value):store.put(value);req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);tx.oncomplete=()=>db.close();tx.onerror=()=>reject(tx.error);});
}
async function mountOfflinePackList(){
 const node=root.querySelector('#offline-pack-list');if(!node)return;
 try{offlinePacks=await offlineStore('readonly','all');node.innerHTML=offlinePacks.map(p=>`<div class="point-row"><div><strong>${esc(p.title)}</strong><div class="meta">${p.routes.length} vías · ${p.geojson.features.length} elementos cartográficos · ${fmtDate(p.savedAt)}</div></div><div class="card-actions"><button class="btn small" data-open-offline="${p.id}">Abrir</button><button class="btn small ghost" data-delete-offline="${p.id}">Eliminar</button></div></div>`).join('')||'<div class="empty">Todavía no has guardado zonas en este dispositivo.</div>';node.querySelectorAll('[data-open-offline]').forEach(b=>b.addEventListener('click',()=>openOfflinePack(b.dataset.openOffline)));node.querySelectorAll('[data-delete-offline]').forEach(b=>b.addEventListener('click',async()=>{const db=await openOfflineDb();const tx=db.transaction('packs','readwrite');tx.objectStore('packs').delete(b.dataset.deleteOffline);tx.oncomplete=()=>{db.close();mountOfflinePackList();};}));}
 catch(e){node.innerHTML='<div class="message error">El almacenamiento offline no está disponible en este navegador.</div>';}
}
async function saveOfflineArea(uuid){
 const area=guideResults.find(a=>a.uuid===uuid);if(!area){notify('No se encuentra esa zona en los resultados.',true);return;}
 const lat=Number(area.metadata?.lat),lng=Number(area.metadata?.lng);if(!validCoord(lat,lng)){notify('OpenBeta no proporciona coordenadas para esta zona; no se puede crear el mapa offline.',true);return;}
 const btn=root.querySelector('[data-save-offline="'+CSS.escape(uuid)+'"]');if(btn)btn.disabled=true;
 try{
  const radius=0.025,south=lat-radius,north=lat+radius,west=lng-radius,east=lng+radius;
  const query=`[out:json][timeout:25];(way["highway"](${south},${west},${north},${east});way["natural"](${south},${west},${north},${east});way["waterway"](${south},${west},${north},${east});way["landuse"](${south},${west},${north},${east});node["natural"="peak"](${south},${west},${north},${east});node["climbing"="crag"](${south},${west},${north},${east});node["tourism"="alpine_hut"](${south},${west},${north},${east}););out geom;`;
  const response=await fetch('https://overpass-api.de/api/interpreter',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded;charset=UTF-8'},body:'data='+encodeURIComponent(query)});
  if(!response.ok)throw new Error('OpenStreetMap no ha podido preparar el mapa ('+response.status+').');
  const osm=await response.json();if((osm.elements||[]).length>12000)throw new Error('La zona es demasiado extensa para guardar offline.');
  const features=(osm.elements||[]).map(x=>{if(x.type==='way'&&x.geometry?.length>1)return {type:'Feature',properties:x.tags||{},geometry:{type:'LineString',coordinates:x.geometry.map(p=>[p.lon,p.lat])}};if(x.type==='node'&&validCoord(x.lat,x.lon))return {type:'Feature',properties:x.tags||{},geometry:{type:'Point',coordinates:[x.lon,x.lat]}};return null;}).filter(Boolean);
  const pack={id:uuid,title:area.area_name,centre:{lat,lng},radiusKm:2.8,routes:area.climbs||[],geojson:{type:'FeatureCollection',features},savedAt:new Date().toISOString()};
  await offlineStore('readwrite','put',pack);
  await supabase.from('climb_offline_packs').upsert({user_id:user.id,title:pack.title,centre_latitude:lat,centre_longitude:lng,radius_km:2.8,item_count:features.length},{onConflict:'user_id,title'});
  await mountOfflinePackList();notify('Zona guardada en este dispositivo para usar sin cobertura.');
 }catch(e){notify(e.message||'No se pudo guardar la zona offline.',true);}finally{if(btn)btn.disabled=false;}
}
async function openOfflinePack(id){
 try{const pack=await offlineStore('readonly','get',id);if(!pack)throw new Error('El paquete offline ya no está disponible.');const modal=openModal(pack.title,`<div class="notice">Mapa offline simplificado. Datos © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap contributors</a> (ODbL). Incluye caminos, agua, usos del suelo, cimas y sectores mapeados; no incluye imágenes aéreas ni teselas raster.</div><div id="offline-map" style="height:420px;border-radius:14px;margin-top:12px;background:#e7ecdf"></div><div class="meta" style="margin-top:10px">${pack.routes.length} vías del catálogo OpenBeta · ${pack.geojson.features.length} elementos cartográficos OSM · Guardado en este dispositivo.</div>`);
  modal.querySelector('.modal-head h2')?.setAttribute('data-no-translate','');
  if(!window.L)throw new Error('Leaflet no está disponible offline. Abre la app una vez con conexión y vuelve a intentarlo.');
  const map=L.map(modal.querySelector('#offline-map'),{zoomControl:true}).setView([pack.centre.lat,pack.centre.lng],13);
  const style=f=>{const t=f.properties||{};return {color:t.highway?'#6c7d68':t.waterway||t.natural==='water'?'#5a9fbd':t.natural==='wood'||t.landuse==='forest'?'#73916a':'#a1a99a',weight:t.highway?2:1,opacity:.85,dashArray:t.highway==='path'?'4 4':null};};
  const layer=L.geoJSON(pack.geojson,{style,pointToLayer:(feature,latlng)=>L.circleMarker(latlng,{radius:feature.properties?.climbing==='crag'?7:5,color:feature.properties?.climbing==='crag'?'#c65d3d':'#6c7d68',fillOpacity:.8})}).addTo(map);L.circleMarker([pack.centre.lat,pack.centre.lng],{radius:9,color:'#334d2d',fillOpacity:1}).addTo(map).bindPopup(esc(pack.title));for(const route of pack.routes){if(validCoord(route.metadata?.lat,route.metadata?.lng))L.circleMarker([route.metadata.lat,route.metadata.lng],{radius:5,color:'#b65b39',fillOpacity:.9}).addTo(map).bindPopup(esc(route.name)+' · '+esc(route.grades?.french||route.grades?.font||'—'));}
  const bounds=layer.getBounds();if(bounds.isValid())map.fitBounds(bounds.pad(.08));setTimeout(()=>map.invalidateSize(),160);
 }catch(e){notify(e.message||'No se pudo abrir el mapa offline.',true);}
}
function renderOfflineHome(){
 root.innerHTML=`<main class="main"><div class="topbar"><div class="eyebrow">VERTICAL HORIZONS · SIN CONEXIÓN</div><span class="pill">Modo offline</span></div><h1>Tus zonas guardadas</h1><p class="subtle">Puedes consultar las zonas y vías descargadas en este dispositivo. Los datos personales y el chat necesitan conexión.</p><div id="offline-only-list" class="list"></div></main>`;
 offlineStore('readonly','all').then(packs=>{const node=root.querySelector('#offline-only-list');if(!node)return;node.innerHTML=packs.map(p=>`<div class="point-row"><div><strong>${esc(p.title)}</strong><div class="meta">${p.routes.length} vías · ${p.geojson.features.length} elementos OSM</div></div><button class="btn small" data-open-offline="${p.id}">Abrir mapa</button></div>`).join('')||'<div class="empty">No hay zonas guardadas todavía. Conéctate y guarda una zona desde la Guía.</div>';node.querySelectorAll('[data-open-offline]').forEach(b=>b.addEventListener('click',()=>openOfflinePack(b.dataset.openOffline)));}).catch(()=>{});
}

function renderDemo(){
 root.innerHTML=`<main class="main"><div class="topbar"><div class="eyebrow">VERTICAL HORIZONS · PREVIEW</div><button class="btn small ghost" id="exit-demo">Salir de la demo</button></div><section class="hero"><div class="hero-content"><span class="pill lime">Vista de ejemplo</span><h1>Más roca.<br>Más historias.</h1><p>Vista de muestra con salidas, vías, mapas y quedadas. Estos datos son ficticios y no se guardan.</p><button class="btn lime" id="login-from-demo">Entrar en la beta</button></div></section><div class="stats">${stat(12,'Salidas registradas')}${stat(36,'Vías en el diario')}${stat(8,'Encadenamientos')}${stat(4,'Lugares guardados')}</div><div class="grid-2"><section><div class="section-head"><h2>Diario de ejemplo</h2></div><div class="list"><article class="session-card"><span class="pill lime">Compartida con amigos</span><strong class="session-title">Gastlosen · Día de placa</strong><span class="meta">Jaun · 14 diciembre 2026</span><div class="tag-row"><span class="tag">7a+ · Encadenada</span><span class="tag">7b · Proyecto</span><span class="tag">6c · A vista</span></div></article><article class="session-card"><span class="pill">Privada</span><strong class="session-title">Saint-Loup · Resistencia</strong><span class="meta">Vaud · 9 diciembre 2026</span></article></div></section><section class="panel"><h2>Quedadas de ejemplo</h2><div class="meetup-card"><span class="pill lime">☀ Sol</span><strong>Vías largas en el Valais</strong><p class="meta">Sábado · 08:30 · 6a–7b · Primero y asegurar</p><span class="tag">2 plazas libres</span></div></section></div></main>`;
 root.querySelector('#exit-demo').addEventListener('click',()=>{demo=false;start();});root.querySelector('#login-from-demo').addEventListener('click',()=>location.href='../login.html');
}
async function start(){
 try{
  const {data:{session},error}=await supabase.auth.getSession();if(error)throw error;user=session?.user||null;if(labels[qs.get('view')])view=qs.get('view');
  if(user){const savedLanguage=user.user_metadata?.preferred_language;if(SUPPORTED_LANGUAGES.includes(savedLanguage)){if(window.VH_I18N?.language!==savedLanguage)window.VH_I18N?.setLanguage(savedLanguage);}else if(window.VH_I18N?.language)await savePreferredLanguage(window.VH_I18N.language);}
  if(!navigator.onLine){renderOfflineHome();return;}
  if(!user){inviteGate();return;}
  const member=await rpc('is_climbing_beta_member');
  if(!member){const token=qs.get('invite');if(token){try{await rpc('redeem_climbing_beta_invite',{p_token:token});location.replace('index.html');return;}catch(err){inviteGate(err.message||'L’invitation n’a pas pu être validée.');return;}}inviteGate('Votre compte est connecté, mais ne fait pas encore partie de la bêta. Utilisez le lien d’invitation personnel de l’administrateur.');return;}
  isAdmin=Boolean(await rpc('is_climbing_beta_admin'));await loadData();renderView();subscribeNotifications();if(qs.get('chat'))openChat(qs.get('chat'));
 }catch(err){console.error(err);root.innerHTML=`<main class="main"><div class="invite-card"><h1>Impossible de démarrer la bêta</h1><p>${esc(err.message||'Vérifiez que la migration de la bêta est installée et que vous êtes connecté à My Progress.')}</p><a class="btn lime" href="../app.html">Ouvrir My Progress</a></div></main>`;}
}
supabase.auth.onAuthStateChange(event=>{if(event==='SIGNED_OUT')location.replace('../login.html');});
if('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js',{scope:'./'}).catch(error=>console.warn('Climbing Beta service worker unavailable',error));
window.addEventListener('online',()=>start());
start();
