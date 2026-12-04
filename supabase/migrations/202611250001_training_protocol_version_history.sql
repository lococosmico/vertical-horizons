-- Immutable snapshots of protocol content. The initial snapshot is the catalog
-- state present when this migration is installed; no older content is inferred.
create table public.training_test_protocol_versions (
  test_id text not null references public.training_test_catalog(id) on delete restrict,
  protocol_version text not null check (char_length(protocol_version) between 1 and 80),
  category text not null check (category in ('doigts','haut','mobilite','bas','endurance')),
  name text not null check (char_length(name) between 1 and 160),
  capacity text not null check (char_length(capacity) between 1 and 160),
  unit text not null check (char_length(unit) between 1 and 40),
  status text not null check (char_length(status) between 1 and 200),
  evidence_level text not null check (char_length(evidence_level) between 1 and 160),
  source_url text check (char_length(source_url) <= 500),
  equipment text not null check (char_length(equipment) between 1 and 1000),
  protocol_steps jsonb not null check (jsonb_typeof(protocol_steps) = 'array'),
  precautions text not null check (char_length(precautions) between 1 and 2000),
  is_current boolean not null default false,
  captured_at timestamptz not null default now(),
  primary key (test_id, protocol_version)
);

insert into public.training_test_protocol_versions
  (test_id,protocol_version,category,name,capacity,unit,status,evidence_level,source_url,equipment,protocol_steps,precautions,is_current)
select id,protocol_version,category,name,capacity,unit,status,evidence_level,source_url,equipment,protocol_steps,precautions,published
from public.training_test_catalog
on conflict (test_id,protocol_version) do nothing;

create unique index training_test_protocol_one_current_idx
  on public.training_test_protocol_versions(test_id) where is_current;

alter table public.training_test_protocol_versions enable row level security;
create policy "authenticated users read current training protocols with legal acceptance"
  on public.training_test_protocol_versions for select to authenticated
  using (public.has_current_legal_acceptance((select auth.uid())));
revoke all on public.training_test_protocol_versions from public, anon, authenticated;
grant select on public.training_test_protocol_versions to authenticated;

-- Future catalog releases append a new row, then change is_current in a
-- separately reviewed privileged migration. Existing snapshots stay intact.
