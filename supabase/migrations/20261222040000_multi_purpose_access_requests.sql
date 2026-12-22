alter table public.app_access_requests
  drop constraint if exists app_access_requests_purpose_check;

alter table public.app_access_requests
  add constraint app_access_requests_purpose_check
  check (
    purpose ~ '^(personal_tracking|training|coaching|community|guide|other)(,(personal_tracking|training|coaching|community|guide|other))*$'
  );

comment on constraint app_access_requests_purpose_check on public.app_access_requests
  is 'Allows one or more comma-separated, validated invitation request purposes.';
