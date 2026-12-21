-- Individual capacity targets for the My Progress climber capability map.
-- Extends the existing owner-protected goals table; no new user-facing data store.
alter table public.goals
  add column if not exists capacity_key text,
  add column if not exists target_value numeric(12,3),
  add column if not exists target_level smallint;

alter table public.goals
  drop constraint if exists goals_capacity_target_consistency,
  drop constraint if exists goals_capacity_key_allowed;

alter table public.goals
  add constraint goals_capacity_key_allowed check (
    capacity_key is null or capacity_key in (
      'finger-max',
      'finger-endurance',
      'pulling-endurance',
      'upper-power',
      'climbing-endurance',
      'climbing-flexibility',
      'technique-support-base',
      'technique-transitions',
      'technique-coordination',
      'technique-movement-solutions',
      'technique-tactics',
      'mental-confidence',
      'mental-focus',
      'mental-apprehension',
      'mental-pressure',
      'mental-recovery'
    )
  ),
  add constraint goals_capacity_target_consistency check (
    (capacity_key is null and target_value is null and target_level is null)
    or
    (capacity_key in (
      'finger-max','finger-endurance','pulling-endurance',
      'upper-power','climbing-endurance','climbing-flexibility'
    ) and target_value is not null and target_value > 0 and target_level is null)
    or
    (capacity_key in (
      'technique-support-base','technique-transitions','technique-coordination',
      'technique-movement-solutions','technique-tactics',
      'mental-confidence','mental-focus','mental-apprehension',
      'mental-pressure','mental-recovery'
    ) and target_value is null and target_level between 1 and 5)
  );

create index if not exists goals_user_capacity_active_idx
  on public.goals(user_id, capacity_key)
  where capacity_key is not null and status in ('not_started','in_progress');

comment on column public.goals.capacity_key is
  'Optional link to one of the 16 axes of the My Progress climber capability map.';
comment on column public.goals.target_value is
  'Personal numeric target for physical capacity axes; never a population norm.';
comment on column public.goals.target_level is
  'Personal 1-5 target for technical or mental self-assessment axes; not a validated performance threshold.';
