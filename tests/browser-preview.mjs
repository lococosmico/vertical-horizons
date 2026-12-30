import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const testRef = 'vh-test-preview';
const testOrigin = `https://${testRef}.invalid`;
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
  training_test_results: [
    { id:'seed-physical', user_id:userId, test_id:'half-crimp-20mm', result_value:44, result_unit:'kg', assessed_on:'2026-12-20', side:'Gauche', bodyweight_kg:70, conditions:'Réglette 20 mm · half-crimp · unilatéral · maintien 5 s', equipment:'Poutre calibrée' }
  ],
  training_self_assessments: [
    { id:'seed-mental', user_id:userId, questionnaire_version:'vh-mental-checkin-1.0', assessed_on:'2026-12-20', scores:{'mental-confidence':3,'mental-focus':4,'mental-apprehension':2,'mental-pressure':3,'mental-recovery':4} },
    { id:'seed-technique', user_id:userId, questionnaire_version:'vh-technique-self-assessment-1.0', assessed_on:'2026-12-20', scores:{'technique-support-base':4,'technique-transitions':3,'technique-coordination':4,'technique-movement-solutions':2,'technique-tactics':3} },
    { id:'seed-safety', user_id:userId, questionnaire_version:'vh-safety-self-assessment-1.0', assessed_on:'2026-12-20', scores:{'safety-indoor-second':3,'safety-indoor-belay-second':2} }
  ],
  goals: [
    { id:'goal-finger', user_id:userId, title:'Force maximale des doigts', status:'in_progress', capacity_key:'finger-max', target_value:70, created_at:isoNow },
    { id:'goal-confidence', user_id:userId, title:'Confiance en tête', status:'in_progress', capacity_key:'mental-confidence', target_level:4, created_at:isoNow }
  ],
  training_coach_observations: [],
  training_data_consents: [],
  app_access_requests: [{
    id:'qa-request-row',display_name:'QA Invitation',email_normalized:'qa-invitation@example.invalid',
    purpose:'training',details:'Request created by isolated browser QA.',status:'pending',created_at:isoNow
  }],
};
const writes = [];
let adminMode = false;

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
  if (pathname.endsWith('/rpc/is_coach')) return jsonResponse(route, false);
  if (pathname.endsWith('/rpc/is_climbing_beta_member')) return jsonResponse(route, true);
  if (pathname.endsWith('/rpc/is_climbing_beta_admin')) return jsonResponse(route, adminMode);
  if (pathname.endsWith('/rpc/create_climbing_beta_invite')) return jsonResponse(route, 'b'.repeat(64));
  if (pathname.endsWith('/rpc/my_progress_summary')) return jsonResponse(route, [{}]);
  if (pathname === '/auth/v1/user') return jsonResponse(route, fakeUser);
  if (pathname.endsWith('/functions/v1/request-app-access')) {
    const body=request.postDataJSON();
    writes.push({table:'app_access_requests',method:'POST',body});
    return jsonResponse(route,{received:true,emailSent:false,emailStatus:'not_configured',requestId:'qa-request'},202);
  }

  const table = pathname.split('/').at(-1);
  if (!Object.hasOwn(database, table)) {
    if (method === 'GET') {
      if (table === 'profiles') return jsonResponse(route, { display_name:'QA Browser' });
      return jsonResponse(route, []);
    }
    return jsonResponse(route, { message:'Unexpected request in isolated browser test.' }, 400);
  }

  if (method === 'GET') return jsonResponse(route, database[table]);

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

  if (method === 'PATCH' && table === 'app_access_requests') {
    const idFilter=url.searchParams.get('id')||'';
    const id=idFilter.startsWith('eq.')?idFilter.slice(3):'';
    const existing=database[table].find(item=>item.id===id);
    const body=request.postDataJSON();
    writes.push({table,method,body});
    if(existing)Object.assign(existing,body);
    return jsonResponse(route,existing?[existing]:[]);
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
  const page = await browser.newPage({ viewport:{ width:1440, height:1100 } });
  const pageErrors = [];
  page.on('pageerror', error => pageErrors.push(error.message));
  await page.route(`${testOrigin}/**`, handleSupabase);
  await page.addInitScript(({ key, session }) => {
    localStorage.setItem(key, JSON.stringify(session));
  }, { key:authStorageKey, session:fakeSession });

  await page.goto(`${origin}/my-progress/app.html?vh-env=test`, { waitUntil:'networkidle' });
  await page.locator('.home-activity-chart').waitFor({ state:'visible' });
  const capabilityMap = page.locator('#climber-capability-map');
  await capabilityMap.waitFor({ state:'visible' });
  assert.match(await capabilityMap.innerText(), /La carte de mes capacités/);
  assert.match(await capabilityMap.innerText(), /Objectifs personnels/);
  assert.ok(await capabilityMap.locator('svg polyline').count() >= 1,
    'Radar should render the dated observation history.');
  assert.ok(await capabilityMap.locator('svg circle').count() >= 10,
    'Radar should plot the seeded physical, technical and mental observations.');
  assert.ok(await capabilityMap.locator('.capability-dot.capability-targetValue').count() >= 2,
    'Radar should plot current personal goals in the second colour.');
  await page.locator('#app [data-view="training"]').click();
  await page.locator('.tr-hero h1').waitFor({ state:'visible' });
  assert.match(await page.locator('.tr-hero h1').innerText(), /Comprendre sa progression/);

  // PHYSICAL: create a result with the actual hardware recorded separately.
  await page.locator('[data-tr-view="training-tests"]').click();
  await page.locator('.tr-test-card').first().waitFor();
  assert.equal(await page.locator('.tr-test-card').count(), 15);
  await page.locator('[data-tr-action="test-detail"]').first().click();
  await page.locator('#tr-detail [data-tr-action="record"]').click();
  await page.locator('#tr-result-form [name="value"]').fill('42');
  await page.locator('#tr-result-form [name="date"]').fill('2026-12-06');
  await page.locator('#tr-result-form [name="side"]').selectOption('Gauche');
  await page.locator('#tr-result-form [name="bodyweight"]').fill('70');
  await page.locator('#tr-result-form [name="conditions"]').selectOption('Réglette 20 mm · ouverte · unilatéral · maintien 5 s');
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

  // TECHNIQUE: the original VH movement self-assessment is separate from objective tests.
  await page.locator('[data-tr-view="training-technique"]').click();
  const techniqueValues = {
    'technique-support-base':4,
    'technique-transitions':3,
    'technique-coordination':4,
    'technique-movement-solutions':2,
    'technique-tactics':3,
  };
  for (const [key,value] of Object.entries(techniqueValues)) {
    await page.locator(`#tr-technique-form input[name="${key}"][value="${value}"]`).check();
  }
  await page.locator('#tr-technique-form button[type="submit"]').click();
  await page.getByText('Repères du mouvement').waitFor();
  const techniqueWrite = writes.find(item => item.table === 'training_self_assessments' && item.body.questionnaire_version === 'vh-technique-self-assessment-1.0');
  assert.ok(techniqueWrite, 'Technique self-assessment should be persisted separately from safety.');
  assert.deepEqual(techniqueWrite.body.scores, techniqueValues);

  // SAFETY: self-positioning stays separate from the technique movement dimensions.
  await page.locator('[data-tr-view="training-safety"]').click();
  await page.locator('#tr-safety-form select[name="safety-indoor-second"]').selectOption('3');
  await page.locator('.tr-safety-group').nth(1).locator('summary').click();
  await page.locator('#tr-safety-form select[name="safety-outdoor-lead"]').selectOption('2');
  await page.locator('#tr-safety-form button[type="submit"]').click();
  await page.getByText('Compétences de sécurité et autonomie').waitFor();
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

  // Check the key layout does not overflow on a narrow viewport.
  await page.setViewportSize({ width:390, height:844 });
  await page.locator('.private-sidebar [data-view="home"]').click();
  await capabilityMap.waitFor({ state:'visible' });
  const mapDimensions = await capabilityMap.evaluate(node => ({ clientWidth:node.clientWidth, scrollWidth:node.scrollWidth }));
  assert.ok(mapDimensions.scrollWidth <= mapDimensions.clientWidth + 2,
    `Capability map overflows on mobile: ${JSON.stringify(mapDimensions)}`);
  await page.locator('#app [data-view="training"]').click();
  await page.locator('[data-tr-view="training-safety"]').click();
  const dimensions = await page.locator('.tr-content').evaluate(node => ({
    clientWidth:node.clientWidth, scrollWidth:node.scrollWidth,
  }));
  assert.ok(dimensions.scrollWidth <= dimensions.clientWidth + 2,
    `Training content overflows on mobile: ${JSON.stringify(dimensions)}`);

  // ADMIN: only an invited Beta administrator can review requests and issue a shared app invite.
  adminMode=true;
  await page.setViewportSize({width:1440,height:1100});
  await page.reload({waitUntil:'networkidle'});
  await page.locator('#access-nav').waitFor({state:'visible'});
  await page.locator('#access-nav').click();
  await page.getByRole('heading',{name:/Demandes reçues/}).waitFor();
  const requestCard=page.locator('[data-access-request="qa-request-row"]');
  await requestCard.getByRole('button',{name:'Préparer une invitation'}).click();
  await page.locator('#invite-result').waitFor({state:'visible'});
  assert.match(await page.locator('#invite-result').innerText(),/register\.html\?invite=/);
  assert.equal(database.app_access_requests[0].status,'invited');

  // PUBLIC INVITATION REQUEST: the dialog stores a request but never signs up a user.
  const landingPage=await browser.newPage({viewport:{width:1280,height:900}});
  landingPage.on('pageerror',error=>pageErrors.push(error.message));
  await landingPage.route(`${testOrigin}/**`,handleSupabase);
  await landingPage.addInitScript(()=>sessionStorage.setItem('vh-env','test'));
  await landingPage.goto(`${origin}/my-progress/index.html`,{waitUntil:'networkidle'});
  const frenchLanding=await landingPage.locator('body').innerText();
  assert.ok(frenchLanding.includes('Physique')&&frenchLanding.includes('Technique & sécurité'));
  assert.ok(!frenchLanding.includes('Physical')&&!frenchLanding.includes('Technical & Safety'));
  const requestDialog=landingPage.locator('#request-access-dialog');
  await landingPage.locator('[data-open-invite-request]').first().click();
  await requestDialog.waitFor({state:'visible'});
  assert.equal(await requestDialog.locator('h2').innerText(),'Demander une invitation');
  const frenchDialogText=await requestDialog.innerText();
  assert.ok(frenchDialogText.includes('ACCÈS SUR INVITATION')&&frenchDialogText.includes('Plusieurs réponses possibles'));
  assert.equal(await requestDialog.locator('[name=\"purpose\"][type=\"checkbox\"]').count(),6);
  assert.ok(frenchDialogText.includes('Adresse e-mail')&&frenchDialogText.includes('Précisions (facultatif)')&&frenchDialogText.includes('Envoyer ma demande')&&frenchDialogText.includes('Fermer'));
  assert.ok((await requestDialog.locator('textarea[name="details"]').getAttribute('placeholder')).includes('Votre expérience'));
  await requestDialog.locator('[data-close-invite-request]').click();
  await landingPage.locator('.language-switch [data-lang="es"]').click();
  const spanishLanding=await landingPage.locator('body').innerText();
  assert.ok(spanishLanding.includes('Físico')&&spanishLanding.includes('Técnica y seguridad'));
  await landingPage.locator('[data-open-invite-request]').first().click();
  assert.equal(await requestDialog.locator('h2').innerText(),'Solicitar una invitación');
  const spanishDialogText=await requestDialog.innerText();
  assert.ok(spanishDialogText.includes('ACCESO POR INVITACIÓN')&&spanishDialogText.includes('Indica cómo quieres utilizar My Progress.'));
  assert.ok(spanishDialogText.includes('Dirección de correo electrónico')&&spanishDialogText.includes('Detalles (opcional)')&&spanishDialogText.includes('Enviar mi solicitud')&&spanishDialogText.includes('Cerrar'));
  assert.ok((await requestDialog.locator('textarea[name="details"]').getAttribute('placeholder')).includes('Tu experiencia'));
  await requestDialog.locator('[data-close-invite-request]').click();
  await landingPage.locator('.language-switch [data-lang="en"]').click();
  const englishLanding=await landingPage.locator('body').innerText();
  assert.ok(englishLanding.includes('Physical')&&englishLanding.includes('Technical & Safety'));
  await landingPage.locator('[data-open-invite-request]').first().click();
  assert.equal(await requestDialog.locator('h2').innerText(),'Request an invitation');
  const englishDialogText=await requestDialog.innerText();
  assert.ok(englishDialogText.includes('INVITATION-ONLY ACCESS')&&englishDialogText.includes('Tell us how you intend to use My Progress.'));
  assert.ok(englishDialogText.includes('Email address')&&englishDialogText.includes('Additional details (optional)')&&englishDialogText.includes('Send my request')&&englishDialogText.includes('Close'));
  assert.ok((await requestDialog.locator('textarea[name="details"]').getAttribute('placeholder')).includes('Your experience'));
  assert.ok(englishDialogText.includes('Plan and track my training'));
  await requestDialog.locator('[name="display_name"]').fill('QA Invitation');
  await requestDialog.locator('[name="email"]').fill('qa-invitation@example.invalid');
  await requestDialog.locator('[name="purpose"][value="training"]').check();
  await requestDialog.locator('[name="purpose"][value="community"]').check();
  await requestDialog.locator('[name="details"]').fill('Fictional request to verify the flow.');
  await requestDialog.locator('button[type="submit"]').click();
  await requestDialog.locator('.form-message').waitFor({state:'visible'});
  assert.match(await requestDialog.locator('.form-message').innerText(),/Your request is recorded/);
  const requestWrite=writes.find(item=>item.table==='app_access_requests'&&item.method==='POST');
  assert.ok(requestWrite,'The public dialog should call the access-request function.');
  assert.deepEqual(requestWrite.body.purpose,['training','community']);
  assert.equal(requestWrite.body.email,'qa-invitation@example.invalid');


  // Account creation stays hidden without a valid invitation token.
  const registerPage=await browser.newPage({viewport:{width:1280,height:900}});
  registerPage.on('pageerror',error=>pageErrors.push(error.message));
  await registerPage.addInitScript(()=>sessionStorage.setItem('vh-env','test'));
  await registerPage.goto(`${origin}/my-progress/register.html`,{waitUntil:'networkidle'});
  await registerPage.locator('#invite-required').waitFor({state:'visible'});
  assert.equal(await registerPage.locator('#register-form').isHidden(),true);
  const inviteToken='a'.repeat(64);
  await registerPage.goto(`${origin}/my-progress/register.html?invite=${inviteToken}`,{waitUntil:'networkidle'});
  assert.equal(await registerPage.locator('#register-form').isVisible(),true);
  assert.ok((await registerPage.locator('#existing-account-link').getAttribute('href')).includes('app.html'));
  assert.deepEqual(pageErrors, [], `Browser errors: ${pageErrors.join('; ')}`);

  console.log('Browser preview checks passed: 15-test catalogue, 16-axis capability map, physical/technical/mental/safety saves, independent sharing, mobile layout, multilingual invitation request and invite-only signup.');
} finally {
  await browser.close();
  await new Promise(resolvePromise => server.close(resolvePromise));
}
