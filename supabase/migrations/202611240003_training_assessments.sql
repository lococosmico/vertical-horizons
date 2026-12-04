-- Structured climbing assessments for My Progress.
-- Local migration artifact only: do not apply until reviewed and explicitly authorized.

create table public.training_test_catalog (
  id text primary key check (char_length(id) between 1 and 100),
  category text not null check (category in ('doigts','haut','mobilite','bas','endurance')),
  name text not null check (char_length(name) between 1 and 160),
  capacity text not null check (char_length(capacity) between 1 and 160),
  unit text not null check (char_length(unit) between 1 and 40),
  status text not null check (char_length(status) between 1 and 200),
  evidence_level text not null check (char_length(evidence_level) between 1 and 160),
  source_url text check (char_length(source_url) <= 500),
  equipment text not null check (char_length(equipment) between 1 and 1000),
  protocol_steps jsonb not null check (jsonb_typeof(protocol_steps) = 'array'),
  protocol_version text not null check (char_length(protocol_version) between 1 and 80),
  precautions text not null check (char_length(precautions) between 1 and 2000),
  published boolean not null default true,
  updated_at timestamptz not null default now()
);

insert into public.training_test_catalog
  (id,category,name,capacity,unit,status,evidence_level,source_url,equipment,protocol_steps,protocol_version,precautions)
values
  ('doigts-isometriques','doigts','Force isométrique des doigts','Force maximale','kg','Recherche disponible · protocole à standardiser','Usage de suivi documenté','https://pubmed.ncbi.nlm.nih.gov/32149883/','Réglette standardisée, capteur de force ou système de poulie sécurisé, chronomètre.',
   '["Évaluation réservée aux grimpeurs expérimentés, sans douleur ni blessure récente.","Consigner la profondeur et la forme de la prise, la préhension, l’angle du coude, le côté et la position.","Après un échauffement progressif adapté, réaliser jusqu’à 3 efforts courts et contrôlés, avec récupération suffisante; noter le protocole exact et la meilleure mesure.","Arrêter dès qu’une douleur apparaît. Ne pas effectuer de suspension maximale sur une réglette sans encadrement compétent."]'::jsonb,
   'VH exploratoire 1.0','Les procédures publiées varient. Cette fiche est un cadre de consignation, pas une prescription ni un barème. Faire valider le protocole par un professionnel avant de comparer les séances.'),
  ('tractions-strictes','haut','Tractions strictes','Force de tirage','répétitions','Évaluation de terrain · à valider','Exploratoire',null,'Barre fixe adaptée, chronomètre facultatif.',
   '["Noter la prise, l’écartement des mains et les règles de répétition utilisées.","Commencer bras tendus et réaliser uniquement des répétitions contrôlées, sans balancement; noter le nombre valide.","Interrompre en cas de douleur ou perte de contrôle. Consigner toute assistance."]'::jsonb,
   'VH exploratoire 1.0','La variante, l’amplitude et les critères changent le résultat. Vertical Horizons n’a pas validé ce protocole ni établi de normes.'),
  ('fente-cheville','mobilite','Fente genou-au-mur','Dorsiflexion de cheville en charge','cm','Protocole de mobilité général · usage escalade indirect','Fiabilité étudiée, transfert limité','https://pubmed.ncbi.nlm.nih.gov/23997389/','Mur, mètre ruban ou repère au sol.',
   '["Pied nu ou chaussé: garder le talon au sol et le pied orienté vers le mur. Noter la condition choisie.","Avancer le genou vers le mur dans l’axe du pied, sans douleur et sans décoller le talon.","Consigner la distance maximale entre gros orteil et mur, pour chaque côté, avec la même méthode lors des répétitions."]'::jsonb,
   'VH exploratoire 1.0','La fiabilité de mesures de dorsiflexion en charge a été étudiée, mais la mesure ne diagnostique rien et ne prédit pas la performance en escalade.');
alter table public.training_test_catalog enable row level security;
create policy "authenticated users read training catalog with current legal acceptance" on public.training_test_catalog
  for select to authenticated using (published and public.has_current_legal_acceptance((select auth.uid())));
revoke all on public.training_test_catalog from public, anon, authenticated;
grant select on public.training_test_catalog to authenticated;

create table public.training_data_consents (
  user_id uuid primary key references auth.users(id) on delete cascade,
  share_test_results boolean not null default false,
  share_self_assessments boolean not null default false,
  allow_coach_observations boolean not null default false,
  updated_at timestamptz not null default now()
);

create table public.training_test_results (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  test_id text not null check (char_length(test_id) between 1 and 100),
  protocol_version text not null check (char_length(protocol_version) between 1 and 80),
  result_value numeric not null check (result_value >= 0 and result_value < 1000000000),
  result_unit text not null check (char_length(result_unit) between 1 and 40),
  assessed_on date not null,
  side text check (side in ('left','right','bilateral','not_applicable')),
  attempt_number smallint not null default 1 check (attempt_number between 1 and 20),
  bodyweight_kg numeric check (bodyweight_kg between 20 and 300),
  conditions text not null check (char_length(conditions) between 1 and 2000),
  equipment text check (char_length(equipment) <= 1000),
  notes text check (char_length(notes) <= 2000),
  entered_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);
create index training_test_results_user_date_idx on public.training_test_results(user_id, assessed_on desc, test_id);

create table public.training_self_assessments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  assessed_on date not null,
  questionnaire_version text not null check (char_length(questionnaire_version) between 1 and 80),
  scores jsonb not null check (jsonb_typeof(scores) = 'object'),
  strength_note text check (char_length(strength_note) <= 1000),
  growth_note text check (char_length(growth_note) <= 1000),
  personal_note text check (char_length(personal_note) <= 1500),
  entered_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);
create index training_self_assessments_user_date_idx on public.training_self_assessments(user_id, assessed_on desc);

create table public.training_coach_observations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  coach_id uuid not null references public.coach_admins(user_id) on delete cascade,
  observed_on date not null,
  domain text not null check (domain in ('physical','mental','motivation','technique','tactics','autonomy')),
  observation text not null check (char_length(observation) between 1 and 3000),
  next_focus text check (char_length(next_focus) <= 1000),
  created_at timestamptz not null default now(),
  check (user_id <> coach_id)
);
create index training_coach_observations_user_date_idx on public.training_coach_observations(user_id, observed_on desc);

alter table public.training_data_consents enable row level security;
alter table public.training_test_results enable row level security;
alter table public.training_self_assessments enable row level security;
alter table public.training_coach_observations enable row level security;

create policy "owner manages training sharing choices" on public.training_data_consents
  for all to authenticated using (user_id = (select auth.uid()) and public.has_current_legal_acceptance(user_id))
  with check (user_id = (select auth.uid()) and public.has_current_legal_acceptance(user_id));
create policy "active coach reads training sharing choices" on public.training_data_consents
  for select to authenticated using (
    public.is_coach() and public.has_current_legal_acceptance((select auth.uid()))
    and public.has_current_legal_acceptance(user_id)
    and exists (select 1 from public.coach_access ca where ca.student_id = training_data_consents.user_id
      and ca.coach_id = (select auth.uid()) and ca.status = 'active')
  );
create policy "owner manages own test results" on public.training_test_results
  for all to authenticated using (user_id = (select auth.uid()) and public.has_current_legal_acceptance(user_id))
  with check (user_id = (select auth.uid()) and entered_by = (select auth.uid()) and public.has_current_legal_acceptance(user_id));
create policy "coach reads explicitly shared test results" on public.training_test_results
  for select to authenticated using (
    public.is_coach() and public.has_current_legal_acceptance((select auth.uid())) and public.has_current_legal_acceptance(user_id) and exists (
      select 1 from public.coach_access ca
      join public.training_data_consents c on c.user_id = ca.student_id
      where ca.student_id = training_test_results.user_id and ca.coach_id = (select auth.uid())
        and ca.status = 'active' and c.share_test_results
    )
  );
create policy "coach records test results with separate permission" on public.training_test_results
  for insert to authenticated with check (
    entered_by = (select auth.uid()) and public.is_coach() and public.has_current_legal_acceptance((select auth.uid())) and public.has_current_legal_acceptance(user_id) and exists (
      select 1 from public.coach_access ca
      join public.training_data_consents c on c.user_id = ca.student_id
      where ca.student_id = training_test_results.user_id and ca.coach_id = (select auth.uid())
        and ca.status = 'active' and c.share_test_results
    )
  );
create policy "owner manages own self assessments" on public.training_self_assessments
  for all to authenticated using (user_id = (select auth.uid()) and public.has_current_legal_acceptance(user_id))
  with check (user_id = (select auth.uid()) and entered_by = (select auth.uid()) and public.has_current_legal_acceptance(user_id));
create policy "coach reads explicitly shared self assessments" on public.training_self_assessments
  for select to authenticated using (
    public.is_coach() and public.has_current_legal_acceptance((select auth.uid())) and public.has_current_legal_acceptance(user_id) and exists (
      select 1 from public.coach_access ca
      join public.training_data_consents c on c.user_id = ca.student_id
      where ca.student_id = training_self_assessments.user_id and ca.coach_id = (select auth.uid())
        and ca.status = 'active' and c.share_self_assessments
    )
  );
create policy "owner reads coach observations" on public.training_coach_observations
  for select to authenticated using (user_id = (select auth.uid()) and public.has_current_legal_acceptance(user_id));
create policy "authorized coach reads own observations" on public.training_coach_observations
  for select to authenticated using (
    coach_id = (select auth.uid()) and public.is_coach() and public.has_current_legal_acceptance(coach_id) and public.has_current_legal_acceptance(user_id) and exists (
      select 1 from public.coach_access ca
      join public.training_data_consents c on c.user_id = ca.student_id
      where ca.student_id = training_coach_observations.user_id and ca.coach_id = (select auth.uid())
        and ca.status = 'active' and c.allow_coach_observations
    )
  );
create policy "coach writes observations with separate permission" on public.training_coach_observations
  for insert to authenticated with check (
    coach_id = (select auth.uid()) and public.is_coach() and public.has_current_legal_acceptance(coach_id) and public.has_current_legal_acceptance(user_id) and exists (
      select 1 from public.coach_access ca
      join public.training_data_consents c on c.user_id = ca.student_id
      where ca.student_id = training_coach_observations.user_id and ca.coach_id = (select auth.uid())
        and ca.status = 'active' and c.allow_coach_observations
    )
  );

revoke all on public.training_data_consents, public.training_test_results,
  public.training_self_assessments, public.training_coach_observations from public, anon;
grant select, insert, update, delete on public.training_data_consents,
  public.training_test_results, public.training_self_assessments to authenticated;
grant select, insert on public.training_coach_observations to authenticated;
