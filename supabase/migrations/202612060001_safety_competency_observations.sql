-- Structured instructor observations for the Technical & Safety matrix.
-- Local migration artifact only. Review and apply to TEST only after explicit authorization.
-- These observations are append-only evidence records, not qualifications or certifications.

create table public.training_safety_competency_catalog (
  context_id text not null check (context_id in ('indoor','outdoor','multipitch','trad','boulder')),
  competency_id text not null check (char_length(competency_id) between 1 and 100),
  context_label text not null check (char_length(context_label) between 1 and 160),
  competency_label text not null check (char_length(competency_label) between 1 and 240),
  primary key (context_id, competency_id)
);

insert into public.training_safety_competency_catalog
  (context_id,competency_id,context_label,competency_label)
values
  ('indoor','indoor-second','Escalade en salle','Escalader en moulinette / de second'),
  ('indoor','indoor-belay-second','Escalade en salle','Assurer un grimpeur en moulinette'),
  ('indoor','indoor-lead','Escalade en salle','Escalader de premier'),
  ('indoor','indoor-belay-lead','Escalade en salle','Assurer un premier de cordée'),
  ('indoor','indoor-checks','Escalade en salle','Effectuer le contrôle mutuel et communiquer'),
  ('indoor','indoor-fall','Escalade en salle','Gérer l’assurage et les situations de chute dans un cadre adapté'),
  ('outdoor','outdoor-second','Escalade sportive extérieure','Escalader de second en falaise'),
  ('outdoor','outdoor-lead','Escalade sportive extérieure','Escalader de premier en falaise'),
  ('outdoor','outdoor-belay','Escalade sportive extérieure','Assurer un premier en falaise'),
  ('outdoor','outdoor-rope','Escalade sportive extérieure','Gérer le clippage et la corde selon la voie'),
  ('outdoor','outdoor-anchor','Escalade sportive extérieure','Effectuer les manœuvres de haut de voie adaptées au site'),
  ('outdoor','outdoor-risk','Escalade sportive extérieure','Évaluer l’équipement, l’environnement et les conditions'),
  ('multipitch','multi-rope','Voies longues / grandes voies','Organiser et gérer les cordes'),
  ('multipitch','multi-anchor','Voies longues / grandes voies','Construire et contrôler un relais adapté'),
  ('multipitch','multi-belay','Voies longues / grandes voies','Assurer depuis un relais'),
  ('multipitch','multi-changeover','Voies longues / grandes voies','Gérer les transitions entre longueurs'),
  ('multipitch','multi-rappel','Voies longues / grandes voies','Préparer et effectuer une descente en rappel'),
  ('multipitch','multi-retreat','Voies longues / grandes voies','Évaluer une retraite et gérer les imprévus'),
  ('trad','trad-equipment','Autoprotection / escalade traditionnelle','Identifier et choisir les protections adaptées'),
  ('trad','trad-placement','Autoprotection / escalade traditionnelle','Placer et évaluer des protections amovibles'),
  ('trad','trad-anchor','Autoprotection / escalade traditionnelle','Construire et contrôler un relais sur protections'),
  ('trad','trad-risk','Autoprotection / escalade traditionnelle','Évaluer la qualité du rocher et les conséquences d’une protection'),
  ('boulder','boulder-landing','Bloc','Identifier les zones de réception et les risques'),
  ('boulder','boulder-mats','Bloc','Placer et ajuster les tapis / crash pads'),
  ('boulder','boulder-spotting','Bloc','Assurer une parade adaptée lorsque nécessaire'),
  ('boulder','boulder-fall','Bloc','Adopter une réception et une conduite de chute adaptées au contexte');

create table public.training_safety_competency_permissions (
  user_id uuid not null references auth.users(id) on delete cascade,
  context_id text not null,
  competency_id text not null,
  allow_coach_observation boolean not null default false,
  expires_at timestamptz,
  updated_at timestamptz not null default now(),
  primary key (user_id, context_id, competency_id),
  foreign key (context_id, competency_id)
    references public.training_safety_competency_catalog(context_id, competency_id)
    on delete restrict
);
create index training_safety_competency_permissions_scope_idx
  on public.training_safety_competency_permissions(user_id, context_id, competency_id)
  where allow_coach_observation;

create table public.training_safety_competency_observations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  coach_id uuid not null references public.coach_admins(user_id) on delete restrict,
  context_id text not null,
  competency_id text not null,
  observed_on date not null,
  evidence_status text not null check (evidence_status in ('observed','insufficient_evidence')),
  observed_level smallint check (observed_level between 1 and 4),
  setting text check (char_length(setting) <= 500),
  observation text not null check (char_length(trim(observation)) between 1 and 3000),
  next_focus text check (char_length(next_focus) <= 1000),
  created_at timestamptz not null default now(),
  check (user_id <> coach_id),
  check (
    (evidence_status = 'observed' and observed_level is not null)
    or
    (evidence_status = 'insufficient_evidence' and observed_level is null)
  ),
  foreign key (context_id, competency_id)
    references public.training_safety_competency_catalog(context_id, competency_id)
    on delete restrict
);
create index training_safety_competency_observations_user_date_idx
  on public.training_safety_competency_observations(user_id, observed_on desc);
create index training_safety_competency_observations_coach_idx
  on public.training_safety_competency_observations(coach_id, user_id, observed_on desc);

comment on table public.training_safety_competency_observations is
  'Append-only instructor observations tied to one Safety competency and context. These records are not certifications or professional qualifications.';
comment on column public.training_safety_competency_observations.observed_level is
  'Contextual observed level (1-4), not a licence, certification, or global safety rating.';
comment on table public.training_safety_competency_permissions is
  'Per-user, per-context, per-competency permission for an active coach to add and read instructor observations. Missing rows deny access by default.';

alter table public.training_safety_competency_catalog enable row level security;
alter table public.training_safety_competency_permissions enable row level security;
alter table public.training_safety_competency_observations enable row level security;

create policy "authenticated users read safety competency catalog"
  on public.training_safety_competency_catalog
  for select to authenticated
  using (public.has_current_legal_acceptance((select auth.uid())));

create policy "owners manage own safety competency permissions"
  on public.training_safety_competency_permissions
  for all to authenticated
  using (
    user_id = (select auth.uid())
    and public.has_current_legal_acceptance(user_id)
  )
  with check (
    user_id = (select auth.uid())
    and public.has_current_legal_acceptance(user_id)
  );

create policy "active coach reads safety competency permissions"
  on public.training_safety_competency_permissions
  for select to authenticated
  using (
    public.is_coach()
    and public.has_current_legal_acceptance((select auth.uid()))
    and public.has_current_legal_acceptance(user_id)
    and exists (
      select 1
      from public.coach_access ca
      join public.training_data_consents c on c.user_id = ca.student_id
      where ca.student_id = training_safety_competency_permissions.user_id
        and ca.coach_id = (select auth.uid())
        and ca.status = 'active'
        and c.allow_coach_observations
        and training_safety_competency_permissions.allow_coach_observation
        and (
          training_safety_competency_permissions.expires_at is null
          or training_safety_competency_permissions.expires_at > now()
        )
    )
  );

create policy "owners read own safety competency observations"
  on public.training_safety_competency_observations
  for select to authenticated
  using (
    user_id = (select auth.uid())
    and public.has_current_legal_acceptance(user_id)
  );

create policy "permitted coach reads safety competency observations"
  on public.training_safety_competency_observations
  for select to authenticated
  using (
    coach_id = (select auth.uid())
    and public.is_coach()
    and public.has_current_legal_acceptance(coach_id)
    and public.has_current_legal_acceptance(user_id)
    and exists (
      select 1
      from public.coach_access ca
      join public.training_data_consents c on c.user_id = ca.student_id
      join public.training_safety_competency_permissions p
        on p.user_id = ca.student_id
       and p.context_id = training_safety_competency_observations.context_id
       and p.competency_id = training_safety_competency_observations.competency_id
      where ca.student_id = training_safety_competency_observations.user_id
        and ca.coach_id = (select auth.uid())
        and ca.status = 'active'
        and c.allow_coach_observations
        and p.allow_coach_observation
        and (p.expires_at is null or p.expires_at > now())
    )
  );

create policy "permitted coach inserts safety competency observations"
  on public.training_safety_competency_observations
  for insert to authenticated
  with check (
    coach_id = (select auth.uid())
    and public.is_coach()
    and public.has_current_legal_acceptance(coach_id)
    and public.has_current_legal_acceptance(user_id)
    and exists (
      select 1
      from public.coach_access ca
      join public.training_data_consents c on c.user_id = ca.student_id
      join public.training_safety_competency_permissions p
        on p.user_id = ca.student_id
       and p.context_id = training_safety_competency_observations.context_id
       and p.competency_id = training_safety_competency_observations.competency_id
      where ca.student_id = training_safety_competency_observations.user_id
        and ca.coach_id = (select auth.uid())
        and ca.status = 'active'
        and c.allow_coach_observations
        and p.allow_coach_observation
        and (p.expires_at is null or p.expires_at > now())
    )
  );

revoke all on public.training_safety_competency_catalog,
  public.training_safety_competency_permissions,
  public.training_safety_competency_observations from public, anon, authenticated;

grant select on public.training_safety_competency_catalog to authenticated;
grant select, insert, update, delete on public.training_safety_competency_permissions to authenticated;
-- Observations are append-only: authenticated users may read, coaches may insert
-- only through the RLS policy above. No update or delete grant is issued.
grant select, insert on public.training_safety_competency_observations to authenticated;
