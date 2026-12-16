import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.119.2';

const projectUrl = 'https://khrzxyvkxhqagwxqxnqp.supabase.co';
const publishableKey = 'sb_publishable_LJdpUITzP7K7uU6iX6KdEw_QaTzCs8c';
const authStorageKey = `sb-${new URL(projectUrl).hostname.split('.')[0]}-auth-token`;
const supabase = createClient(projectUrl, publishableKey, {
  auth: { storageKey: authStorageKey, autoRefreshToken: true, persistSession: true, detectSessionInUrl: true, flowType: 'pkce' }
});
const root = document.querySelector('#storage-dashboard');
const fmt = (bytes) => {
  const n = Number(bytes) || 0;
  if (n < 1024) return `${n.toFixed(0)} B`;
  if (n < 1024 ** 2) return `${(n / 1024).toFixed(1)} KB`;
  if (n < 1024 ** 3) return `${(n / 1024 ** 2).toFixed(2)} MB`;
  return `${(n / 1024 ** 3).toFixed(2)} GB`;
};
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function showError(message) {
  root.innerHTML = `<section class="panel"><h1>Stockage · Administration</h1><p class="storage-error">${esc(message)}</p><a class="button button-outline" href="app.html">Retour à My Progress</a></section>`;
}
async function load() {
  root.innerHTML = '<section class="panel"><p>Actualisation des données…</p></section>';
  const { data: { session }, error: sessionError } = await supabase.auth.getSession();
  if (sessionError || !session) { location.replace('login.html'); return; }
  const { data: isCoach, error: coachError } = await supabase.rpc('is_coach');
  if (coachError || !isCoach) { showError('Accès réservé à l’administration.'); return; }
  const { data, error } = await supabase.functions.invoke('storage-usage-admin', { body: {} });
  if (error || !data || data.error) { showError(data?.error || error?.message || 'Impossible de récupérer les données.'); return; }
  const quota = Number(data.quotaBytes) || 1024 ** 3;
  const used = Number(data.totalBytes) || 0;
  const percent = Math.min(100, used / quota * 100);
  const users = (data.users || []).map(u => `<tr><td>${esc(u.displayName)}</td><td>${Number(u.objects)||0}</td><td>${fmt(u.bytes)}</td></tr>`).join('') || '<tr><td colspan="3" class="storage-muted">Aucun fichier stocké.</td></tr>';
  const buckets = (data.buckets || []).map(b => `<tr><td>${esc(b.name)}</td><td>${b.isPublic ? 'Public' : 'Privé'}</td><td>${Number(b.objects)||0}</td><td>${fmt(b.bytes)}</td><td>${b.fileSizeLimit ? fmt(b.fileSizeLimit) : '—'}</td></tr>`).join('') || '<tr><td colspan="5">Aucun bucket.</td></tr>';
  root.innerHTML = `
    <div class="page-heading storage-hero"><div><p class="eyebrow">VERTICAL HORIZONS · MY PROGRESS</p><h1>Administration du stockage</h1><p class="view-intro">Suivi des fichiers, des espaces et de leur répartition.</p></div><button id="storage-refresh" class="button button-outline storage-refresh">Actualiser</button></div>
    <section class="panel"><div class="storage-kpis">
      <div class="storage-kpi"><span class="storage-muted">Stockage utilisé · Production</span><strong>${fmt(used)}</strong><small>${Number(data.objectCount)||0} fichiers actifs</small></div>
      <div class="storage-kpi"><span class="storage-muted">Référence de quota Free</span><strong>1 GB</strong><small>Quota de l’organisation</small></div>
      <div class="storage-kpi"><span class="storage-muted">Part de la référence</span><strong>${percent.toFixed(2)} %</strong><small>Calculée sur Production uniquement</small></div>
      <div class="storage-kpi"><span class="storage-muted">Buckets</span><strong>${Number(data.bucketCount)||0}</strong><small>Espaces de fichiers configurés</small></div>
    </div><div class="storage-progress" role="progressbar" aria-label="Part du quota de référence utilisée par Production" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${percent.toFixed(2)}"><span style="width:${percent.toFixed(2)}%"></span></div>
    <p class="storage-note">${esc(data.notice || '')}</p><p class="storage-muted">Dernière mesure : ${new Date(data.measuredAt).toLocaleString('fr-CH')}</p></section>
    <section class="panel"><h2>Consommation par bucket</h2><div class="storage-table-wrap"><table class="storage-table"><thead><tr><th>Bucket</th><th>Accès</th><th>Fichiers</th><th>Volume</th><th>Limite / fichier</th></tr></thead><tbody>${buckets}</tbody></table></div></section>
    <section class="panel"><h2>Consommation par utilisateur</h2><div class="storage-table-wrap"><table class="storage-table"><thead><tr><th>Utilisateur</th><th>Fichiers</th><th>Volume</th></tr></thead><tbody>${users}</tbody></table></div><p class="storage-muted">Les utilisateurs sans fichier n’apparaissent pas dans cette liste. Les identifiants personnels ne sont pas affichés.</p></section>
    <p><a href="https://supabase.com/dashboard/org/jwbmemspmodcwgptucvk/usage" target="_blank" rel="noopener">Abrir el consumo oficial de la organización en Supabase ↗</a></p>
  `;
  document.querySelector('#storage-refresh')?.addEventListener('click', load);
}
load().catch(error => showError(error?.message || 'Erreur inattendue.'));
