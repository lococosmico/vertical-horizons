-- Forward-only, additive migration for structured test assistance.
-- Existing rows remain NULL; no RLS policies or permissions are changed.
alter table public.training_test_results
  add column if not exists assistance text;

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conrelid = 'public.training_test_results'::regclass
      and conname = 'training_test_results_assistance_length_check'
  ) then
    alter table public.training_test_results
      add constraint training_test_results_assistance_length_check
      check (assistance is null or char_length(assistance) <= 200);
  end if;
end
$$;

comment on column public.training_test_results.assistance
  is 'Optional assistance or support used during the physical test.';
