import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const testRef = 'rstclmqbwvyezlmyhqxb';
const testOrigin = `https://${testRef}.supabase.co`;
const userId = '10000000-0000-4000-8000-000000000091';
const now = Math.floor(Date.now() / 1000);
const isoNow = new Date().toISOString();

const catalog = [
  {
    test_id:'doigts-isometriques', category:'doigts', name:'Force isométrique des doigts',
    capacity:'Force maximale', unit:'kg', status:'Recherche disponible · protocole à standardiser',
    evidence_level:'Usage de suivi documenté', source_url:'https://pubmed.ncbi.nlm.nih.gov/32149883/',
    equipment:'Réglette standardisée, capteur de force ou système de poulie sécurisé, chronomètre.',
    protocol_steps:['Évaluation sans douleur ni blessure récente.','Consigner la prise, le côté et la position.'],
    protocol_version:'VH exploratoire 1.0',
    precautions:'Fiche de suivi exploratoire ; faire valider le protocole avant toute comparaison.', is_current:true,
  },
  {
    test_id:'tractions-strictes', category:'haut', name:'Tractions strictes',
    capacity:'Force de tirage', unit:'répétitions', status:'Évaluation de terrain · à valider',
    evidence_level:'Exploratoire', source_url:null, equipment:'Barre fixe adaptée.',
    protocol_steps:['Noter la prise et les critères de répétition.'],
    protocol_version:'VH exploratoire 1.0', precautions:'Vertical Horizons n’a pas établi de normes.', is_current:true,
  },
  {
    test_id:'fente-cheville', category:'mobilite', name:'Fente genou-au-mur',
    capacity:'Dorsiflexion de cheville en charge', unit:'cm',
    status:'Protocole de mobilité général · usage escalade indirect',
    evidence_level:'Fiabilité étudiée, transfert limité',
    source_url:'https://pubmed.ncbi.nlm.nih.gov/23997389/',
    equipment:'Mur, mètre ruban ou repère au sol.',
    protocol_steps:['Garder le talon au sol et le pied orienté vers le mur.'],
    protocol_version:'VH exploratoire 1.0',
    precautions:'Ne diagnostique rien et ne prédit pas la performance en escalade.', is_current:true,
  },
];

const database = {
  training_test_protocol_versions: catalog,
  training_test_results: [],
  training_self_assessments: [],
  training_coach_observations: [],
  training_data_consents: [],
  coach_access: [],
};
let fakeIsCoach = false;
const writes = [];

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PATCH, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'apikey, authorization, content-type, x-client-info, prefer, accept-profile, content-profile, range, x-supabase-api-version',
  'Access-Control-Expose-Headers': 'content-range, content-location, preference-applied',
  'Content-Type': 'application/json',
};

function jsonResponse(route, payload, status = 200) {
  return route.fulfill({ status, headers:corsHeaders, body:JSON.stringify(payload) });
}

function tokenPart(value) {
  return Buffer.from(JSON.stringify(value)).toString('base64url');
}
const accessToken = [
  tokenPart({ alg:'HS256', typ:'JWT' }),
  tokenPart({
    aud:'authenticated', role:'authenticated', sub:userId,
    email:'my-progress-browser-test@example.invalid',
    iat:now, exp:now+7200, iss:`${testOrigin}/auth/v1`,
    app_metadata:{ provider:'email', providers:['email'] },
    user_metadata:{ display_name:'QA Browser' },
  }),
  'browser-preview-signature',
].join('.');

const fakeUser = {
  id:userId, aud:'authenticated', role:'authenticated',
  email:'my-progress-browser-test@example.invalid',
  email_confirmed_at:isoNow,
  app_metadata:{ provider:'email', providers:['email'] },
  user_metadata:{ display_name:'QA Browser' },
  created_at:isoNow, updated_at:isoNow, last_sign_in_at:isoNow,
};
const authStorageKey = `sb-${testRef}-auth-token`;
const fakeSession = {
  access_token:accessToken, token_type:'bearer',
  expires_in:7200, expires_at:now+7200,
  refresh_token:'browser-test-refresh-token', user:fakeUser,
};

async function handleSupabase(route) {
  const request = route.request();
  const url = new URL(request.url());
  const method = request.method().toUpperCase();
  const pathname = url.pathname;
  if (method === 'OPTIONS') return route.fulfill({ status:204, headers:corsHeaders, body:'' });

  if (pathname.endsWith('/rpc/get_pending_legal_documents')) return jsonResponse(route, []);
  if (pathname.endsWith('/rpc/is_coach')) return jsonResponse(route, fakeIsCoach);
  if (pathname.endsWith('/rpc/my_progress_summary')) return jsonResponse(route, [{}]);
  if (pathname.endsWith('/rpc/request_coach_access')) {
    if(!database.coach_access.some(item=>item.student_id===userId)){
      database.coach_access.push({student_id:userId,coach_id:'30000000-0000-4000-8000-000000000093',status:'requested',share_data:false,requested_at:isoNow});
    }
    return jsonResponse(route, true);
  }
  if (pathname.endsWith('/rpc/decide_coach_access')) {
    const body=request.postDataJSON();
    const relation=database.coach_access.find(item=>item.student_id===body.student);
    if(relation){
      relation.status=body.approved?'active':'revoked';
      relation.decided_at=isoNow;
    }
    return jsonResponse(route, true);
  }
  if (pathname === '/auth/v1/user') return jsonResponse(route, fakeUser);

  const table = pathname.split('/').at(-1);
  if (!Object.hasOwn(database, table)) {
    if (method === 'GET') {
      if (table === 'profiles') return jsonResponse(route, { display_name:'QA Browser' });
      return jsonResponse(route, []);
    }
    return jsonResponse(route, { message:'Unexpected request in isolated browser test.' }, 400);
  }

  if (method === 'GET') {
    if(table==='training_data_consents'){
      const filter=url.searchParams.get('user_id')||'';
      const owner=filter.startsWith('eq.')?filter.slice(3):'';
      return jsonResponse(route,owner?database[table].filter(item=>item.user_id===owner):database[table]);
    }
    if(table==='coach_access'){
      const filter=url.searchParams.get('student_id')||'';
      const owner=filter.startsWith('eq.')?filter.slice(3):'';
      return jsonResponse(route,owner?database[table].filter(item=>item.student_id===owner):database[table]);
    }
    return jsonResponse(route, database[table]);
  }

  if (method === 'POST') {
    const body = request.postDataJSON();
    writes.push({ table, method, body });
    if (table === 'training_test_results') {
      const row = { id:`result-${database[table].length+1}`, ...body, created_at:isoNow };
      database[table].push(row);
      return jsonResponse(route, row, 201);
    }
    if (table === 'training_self_assessments') {
      const row = { id:`assessment-${database[table].length+1}`, ...body, created_at:isoNow };
      database[table].push(row);
      return jsonResponse(route, { id:row.id }, 201);
    }
    if (table === 'training_data_consents') {
      const existing = database[table].find(item => item.user_id === body.user_id);
      if (existing) Object.assign(existing, body);
      else database[table].push({
        user_id:body.user_id,
        share_test_results:false,
        share_self_assessments:false,
        allow_coach_observations:false,
        ...body,
      });
      return jsonResponse(route, database[table], 201);
    }
    return jsonResponse(route, { id:'test-row' }, 201);
  }

  if (method === 'PATCH' && table === 'training_data_consents') {
    const ownerFilter = url.searchParams.get('user_id') || '';
    const owner = ownerFilter.startsWith('eq.') ? ownerFilter.slice(3) : '';
    const existing = database[table].find(item => item.user_id === owner);
    const body = request.postDataJSON();
    writes.push({ table, method, body });
    if (existing) {
      Object.assign(existing, body);
      return jsonResponse(route, [{ user_id:owner }]);
    }
    return jsonResponse(route, []);
  }

  return jsonResponse(route, [], 200);
}

function serveStatic(req, res) {
  const requestPath = decodeURIComponent(new URL(req.url || '/', 'http://127.0.0.1').pathname);
  const requested = resolve(root, `.${requestPath}`);
  if (requested !== root && !requested.startsWith(root + sep)) {
    res.writeHead(403).end('Forbidden'); return;
  }
  stat(requested).then(info => {
    const file = info.isDirectory() ? resolve(requested, 'index.html') : requested;
    const types = {
      '.html':'text/html; charset=utf-8',
      '.js':'text/javascript; charset=utf-8',
      '.css':'text/css; charset=utf-8',
      '.json':'application/json; charset=utf-8',
      '.svg':'image/svg+xml',
      '.png':'image/png',
      '.jpg':'image/jpeg',
      '.jpeg':'image/jpeg',
      '.webp':'image/webp',
      '.woff2':'font/woff2',
    };
    res.writeHead(200, { 'Content-Type':types[extname(file).toLowerCase()] || 'application/octet-stream' });
    createReadStream(file).pipe(res);
  }).catch(() => res.writeHead(404).end('Not found'));
}

const server = createServer(serveStatic);
const browser = await chromium.launch({ headless:true });
let serverAddress;
try {
  await new Promise((resolvePromise, reject) => {
    server.once('error', reject);
    server.listen(8000, resolvePromise);
  });
  serverAddress = server.address();
  const origin = 'http://localhost:8000';

  // PUBLIC LANDING + AUTH ENTRY: ensure the live service is presented as open.
  const landingPage = await browser.newPage({ viewport:{ width:1440, height:1000 } });
  const landingErrors = [];
  landingPage.on('pageerror', error => landingErrors.push(error.message));
  await landingPage.route(`${testOrigin}/**`,handleSupabase);
  await landingPage.addInitScript(()=>sessionStorage.setItem('vh-env','test'));
  await landingPage.goto(`${origin}/my-progress/`, { waitUntil:'networkidle' });
  try { await landingPage.locator('.language-switch [data-lang="en"]').waitFor({state:'visible',timeout:10000}); }
  catch (error) {
    const details = await landingPage.evaluate(() => ({
      readyState:document.readyState,
      apiAvailable:!!window.VH_I18N,
      headerNav:!!document.querySelector('.site-header nav'),
      scripts:[...document.scripts].map(item=>item.src),
      bodyText:document.body.innerText.slice(0,500),
      navHtml:document.querySelector('.site-header nav')?.innerHTML
    }));
    throw new Error('i18n switch missing: '+JSON.stringify({details,errors:landingErrors,error:error.message}));
  }
  await landingPage.locator('.language-switch [data-lang="en"]').click();
  await landingPage.getByRole('heading',{name:'Your progress, at your own pace.'}).waitFor();
  assert.equal(await landingPage.locator('html').getAttribute('lang'),'en');
  await landingPage.locator('.language-switch [data-lang="es"]').click();
  await landingPage.getByRole('heading',{name:'Tu progreso, a tu ritmo.'}).waitFor();
  assert.equal(await landingPage.locator('html').getAttribute('lang'),'es');
  await landingPage.locator('.language-switch [data-lang="fr"]').click();
  await landingPage.getByRole('heading',{name:/Votre progression/}).waitFor();

  assert.match(await landingPage.locator('#hero-title').innerText(), /Votre progression/);
  const landingCopy = await landingPage.locator('body').innerText();
  assert.doesNotMatch(landingCopy,/comptes ne sont pas encore ouverts|service est en préparation|l’accès sera ouvert/i);
  assert.ok(await landingPage.locator('a[href="register.html"]').count() >= 1);
  assert.ok(await landingPage.locator('a[href="login.html"]').count() >= 1);
  assert.equal(await landingPage.locator('#service-status').count(),0);
  for (const width of [320,375,390,768,1024,1440]) {
    await landingPage.setViewportSize({ width, height:900 });
    const dimensions=await landingPage.evaluate(()=>({width:document.documentElement.clientWidth,scrollWidth:document.documentElement.scrollWidth}));
    assert.ok(dimensions.scrollWidth<=dimensions.width+2,`Public landing overflows at ${width}px: ${JSON.stringify(dimensions)}`);
  }
  await landingPage.locator('.hero .button-primary').click();
  await landingPage.waitForURL('**/register.html');
  await landingPage.locator('#register-form').waitFor({state:'visible'});
  assert.ok(await landingPage.locator('#register-form input[name="email"]').isVisible());
  await landingPage.locator('.language-switch [data-lang="en"]').click();
  await landingPage.waitForFunction(() => document.documentElement.lang==='en');
  await landingPage.getByRole('heading',{name:'Create an account'}).waitFor();
  await landingPage.locator('.form-links a[href="login.html"]').click();
  await landingPage.waitForURL('**/login.html');
  await landingPage.locator('#login-form').waitFor({state:'visible'});
  await landingPage.getByRole('heading',{name:'Log in'}).waitFor();
  await landingPage.locator('.language-switch [data-lang="es"]').click();
  await landingPage.getByRole('heading',{name:'Iniciar sesión'}).waitFor();
  await landingPage.locator('.language-switch [data-lang="fr"]').click();
  await landingPage.getByRole('heading',{name:'Connexion'}).waitFor();
  assert.ok(await landingPage.locator('#login-form button[type="submit"]').isVisible());
  assert.deepEqual(landingErrors,[],`Public/auth page errors: ${landingErrors.join('; ')}`);
  await landingPage.close();

  const page = await browser.newPage({ viewport:{ width:1440, height:1100 } });
  const pageErrors = [], consoleErrors = [], failedRequests = [];
  page.on('pageerror', error => pageErrors.push(error.message));
  page.on('console', message => { if(message.type()==='error') consoleErrors.push(message.text()); });
  page.on('requestfailed', request => failedRequests.push(`${request.method()} ${request.url()} · ${request.failure()?.errorText||'failed'}`));
  await page.route(`${testOrigin}/**`, handleSupabase);
  await page.addInitScript(({ key, session }) => {
    localStorage.setItem(key, JSON.stringify(session));
  }, { key:authStorageKey, session:fakeSession });

  await page.goto(`${origin}/my-progress/app.html?vh-env=test`, { waitUntil:'networkidle' });
  await page.waitForTimeout(800);
  const initialAppText=await page.locator('#app').innerText();
  if(!(await page.locator('.home-activity-chart').count())){
    throw new Error(`Initial dashboard did not render the activity chart. URL=${page.url()} · app=${initialAppText} · pageErrors=${pageErrors.join('; ')} · consoleErrors=${consoleErrors.join('; ')} · failedRequests=${failedRequests.join('; ')}`);
  }
  await page.locator('.home-activity-chart').waitFor({ state:'visible' });
  await page.locator('#app').evaluate(root=>{
    const node=document.createElement('p');
    node.dataset.noTranslate='';
    node.textContent='Projet';
    node.title='Projet';
    node.id='user-authored-translation-guard';
    root.append(node);
  });
  await page.locator('.language-switch [data-lang="en"]').click();
  await page.waitForFunction(() => document.querySelector('#app h1')?.innerText.startsWith('Hello'));
  assert.equal(await page.locator('#user-authored-translation-guard').innerText(),'Projet');
  assert.equal(await page.locator('#user-authored-translation-guard').getAttribute('title'),'Projet');
  await page.locator('#user-authored-translation-guard').evaluate(node=>node.remove());
  await page.locator('.language-switch [data-lang="fr"]').click();
  await page.waitForFunction(() => document.querySelector('#app h1')?.innerText.startsWith('Bonjour'));
  await page.locator('.language-switch [data-lang="en"]').click();
  await page.waitForFunction(() => document.querySelector('#app h1')?.innerText.startsWith('Hello'));
  assert.equal(await page.locator('html').getAttribute('lang'),'en');
  await page.locator('.language-switch [data-lang="es"]').click();
  await page.waitForFunction(() => document.querySelector('#app h1')?.innerText.startsWith('Hola'));
  assert.equal(await page.locator('html').getAttribute('lang'),'es');
  await page.locator('.language-switch [data-lang="fr"]').click();
  await page.waitForFunction(() => document.querySelector('#app h1')?.innerText.startsWith('Bonjour'));


  // The three most-used shortcuts should open concise, usable entry forms.
  await page.locator('[data-go="activity-new"]').click();
  await page.locator('#activity-form').waitFor({state:'visible'});
  assert.ok(await page.locator('#activity-form [name="title"]').isVisible());
  assert.ok(await page.locator('#activity-form button[type="submit"]').isEnabled());
  await page.locator('.private-sidebar [data-view="home"]').click();
  await page.locator('.home-activity-chart').waitFor({state:'visible'});

  await page.locator('[data-go="logbook-new"]').click();
  await page.locator('#ascent-form').waitFor({state:'visible'});
  assert.ok(await page.locator('#ascent-form [name="route_name"]').isVisible());
  await page.locator('.private-sidebar [data-view="home"]').click();
  await page.locator('.home-activity-chart').waitFor({state:'visible'});

  await page.locator('[data-go="goal-new"]').click();
  await page.locator('#goal-form').waitFor({state:'visible'});
  assert.ok(await page.locator('#goal-form [name="title"]').isVisible());
  await page.locator('.private-sidebar [data-view="home"]').click();
  await page.locator('.home-activity-chart').waitFor({state:'visible'});

  await page.locator('#app [data-view="training"]').click();
  await page.locator('.tr-hero h1').waitFor({ state:'visible' });
  assert.match(await page.locator('.tr-hero h1').innerText(), /Comprendre sa progression/);

  // PHYSICAL: create a result with the actual hardware recorded separately.
  await page.locator('[data-tr-view="training-tests"]').click();
  await page.locator('.tr-test-card').first().waitFor();
  assert.equal(await page.locator('.tr-test-card').count(), 8);
  await page.locator('[data-tr-action="test-detail"]').first().click();
  await page.locator('#tr-detail [data-tr-action="record"]').click();
  await page.locator('#tr-result-form [name="value"]').fill('42');
  await page.locator('#tr-result-form [name="date"]').fill('2026-12-06');
  await page.locator('#tr-result-form [name="side"]').selectOption('Gauche');
  await page.locator('#tr-result-form [name="bodyweight"]').fill('70');
  await page.locator('#tr-result-form [name="conditions"]').selectOption('Réglette 20 mm · demi-arquée · unilatéral · maintien 5 s');
  await page.locator('#tr-result-form [name="equipment"]').selectOption('Système de poulie et contrepoids étalonnés');
  await page.locator('#tr-result-form .tr-advanced-fields summary').click();
  await page.locator('#tr-result-form [name="notes"]').fill('Essai QA browser');
  await page.locator('#tr-result-form button[type="submit"]').click();
  await page.locator('.tr-progress-card').first().waitFor({ state:'visible' });
  await page.locator('.tr-progress-card').first().getByRole('heading', { name:'Force isométrique des doigts' }).waitFor();
  const physicalWrite = writes.find(item => item.table === 'training_test_results');
  assert.ok(physicalWrite, 'Physical result should be persisted through the TEST data adapter.');
  assert.equal(physicalWrite.body.equipment, 'Système de poulie et contrepoids étalonnés');
  assert.equal(physicalWrite.body.user_id, userId);

  // MENTAL: save five independent personal reflection markers.
  await page.locator('[data-tr-view="training-reflection"]').click();
  const mentalValues = { confidence:4, focus:3, apprehension:3, pressure:4, recovery:5 };
  for (const [id, value] of Object.entries(mentalValues)) {
    await page.locator(`#tr-mental-form input[name="mental-${id}"][value="${value}"]`).check();
  }
  await page.locator('#tr-mental-form .tr-advanced-fields summary').click();
  await page.locator('#tr-mental-form [name="strength"]').fill('Je retrouve mon attention après un essai.');
  await page.locator('#tr-mental-form [name="growth"]').fill('Travailler la confiance en tête.');
  await page.locator('#tr-mental-form [name="note"]').fill('QA automatisée sans données réelles.');
  await page.locator('#tr-mental-form button[type="submit"]').click();
  await page.getByText('Repères psychologiques personnels').waitFor();
  const mentalWrite = writes.find(item => item.table === 'training_self_assessments' && item.body.questionnaire_version === 'vh-mental-checkin-1.0');
  assert.ok(mentalWrite, 'Mental check-in should be persisted.');
  assert.deepEqual(mentalWrite.body.scores, Object.fromEntries(Object.entries(mentalValues).map(([key,value]) => [`mental-${key}`, value])));

  // TECHNICAL & SAFETY: the self-assessment is separate from instructor validation.
  await page.locator('[data-tr-view="training-safety"]').click();
  await page.locator('#tr-safety-form select[name="safety-indoor-second"]').selectOption('3');
  await page.locator('.tr-safety-group').nth(1).locator('summary').click();
  await page.locator('#tr-safety-form select[name="safety-outdoor-lead"]').selectOption('2');
  await page.locator('#tr-safety-form button[type="submit"]').click();
  await page.getByText('Compétences techniques').waitFor();
  const safetyWrite = writes.find(item => item.table === 'training_self_assessments' && item.body.questionnaire_version === 'vh-safety-self-assessment-1.0');
  assert.ok(safetyWrite, 'Technical & Safety self-assessment should be persisted.');
  assert.equal(safetyWrite.body.scores['safety-indoor-second'], 3);
  assert.equal(safetyWrite.body.scores['safety-outdoor-lead'], 2);
  assert.equal(safetyWrite.body.scores['safety-indoor-belay-second'], 'not_assessed');

  // Privacy: each permission is independent and disabled by default.
  await page.locator('[data-tr-view="training-privacy"]').click();
  const consentResponse = page.waitForResponse(response =>
    response.url().includes('/rest/v1/training_data_consents') &&
    response.request().method() === 'POST');
  await page.locator('[data-tr-share="results"]').check();
  await consentResponse;
  await page.locator('[data-tr-share="results"]').waitFor({ state:'visible' });
  const consent = database.training_data_consents.find(item => item.user_id === userId);
  assert.equal(consent.share_test_results, true);
  assert.equal(consent.share_self_assessments, false);
  assert.equal(consent.allow_coach_observations, false);

  // Check the training and complete private shell at phone, tablet and desktop widths.
  for (const width of [320,360,390,430,768,1024,1440]) {
    await page.setViewportSize({ width, height:900 });
    await page.locator('[data-tr-view="training-safety"]').click();
    const dimensions = await page.evaluate(() => ({
      width:document.documentElement.clientWidth,
      scrollWidth:document.documentElement.scrollWidth,
      moduleWidth:document.querySelector('.tr-content')?.clientWidth||0,
      moduleScrollWidth:document.querySelector('.tr-content')?.scrollWidth||0,
    }));
    assert.ok(dimensions.scrollWidth<=dimensions.width+2,
      `Private app shell overflows at ${width}px: ${JSON.stringify(dimensions)}`);
    assert.ok(dimensions.moduleScrollWidth<=dimensions.moduleWidth+2,
      `Training content overflows at ${width}px: ${JSON.stringify(dimensions)}`);
  }

  // Exercise all primary user sections; each navigation item must lead to a real view.
  await page.setViewportSize({ width:1280, height:900 });
  const userViews=[
    ['home','Bonjour'],
    ['activities','Activités'],
    ['logbook','Carnet d’escalade'],
    ['goals','Objectifs'],
    ['projects','Projets'],
    ['calendar','Calendrier'],
    ['profile','Profil & données'],
  ];
  for(const [view,heading] of userViews){
    await page.locator(`.private-sidebar button[data-view="${view}"]`).click();
    await page.waitForFunction((expected)=>document.querySelector('#app h1')?.textContent.includes(expected),heading,{timeout:10000});
    assert.ok((await page.locator('#app h1').first().innerText()).includes(heading));
    assert.equal(await page.locator(`.private-sidebar button[data-view="${view}"]`).getAttribute('aria-current'),'page');
    if(view==='projects'){
      await page.locator('#app [data-go="project-new"]').click();
      await page.locator('#project-form').waitFor({state:'visible'});
      assert.ok(await page.locator('#project-form [name="name"]').isVisible());
      await page.locator('.private-sidebar button[data-view="projects"]').click();
      await page.waitForFunction(()=>document.querySelector('#app h1')?.textContent.includes('Projets'),null,{timeout:10000});
    }
    if(view==='profile'){
      await page.locator('#request-coach').click();
      await page.getByText('Votre demande attend la réponse du professeur.').waitFor();
    }
  }

  // Coach workflow in an isolated fixture: approve one request, then confirm
  // that the student's identity stays hidden while carnet sharing is off.
  const studentId='20000000-0000-4000-8000-000000000092';
  database.coach_access.push({student_id:studentId,coach_id:userId,status:'requested',share_data:false,requested_at:isoNow});
  fakeIsCoach=true;
  await page.reload({waitUntil:'networkidle'});
  await page.locator('#coach-nav').waitFor({state:'visible'});
  await page.locator('#coach-nav').click();
  await page.locator(`[data-approve="${studentId}"][data-value="true"]`).click();
  await page.locator(`a[href="?student=${studentId}"]`).waitFor({state:'visible'});
  await page.locator(`a[href="?student=${studentId}"]`).click();
  await page.locator('.coach-identity-private').waitFor({state:'visible'});
  assert.match(await page.locator('.coach-identity-private').innerText(),/Identité non partagée/);
  assert.match(await page.locator('#app').innerText(),/n’a pas activé le partage de son carnet/);
  assert.deepEqual(pageErrors, [], `Browser errors: ${pageErrors.join('; ')}`);
  assert.deepEqual(consoleErrors, [], `Browser console errors: ${consoleErrors.join('; ')}`);
  assert.deepEqual(failedRequests, [], `Failed requests: ${failedRequests.join('; ')}`);

  console.log('Browser preview checks passed: public signup/login, seven user views, coach request/approval/privacy, Physical/Mental/Safety saves, independent consent and responsive layout.');
} finally {
  await browser.close();
  await new Promise(resolvePromise => server.close(resolvePromise));
}
