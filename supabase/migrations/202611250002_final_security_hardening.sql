-- Close two direct-API authorization gaps without rewriting earlier migrations.

drop policy "coach alone reads and manages private notes" on public.coach_notes;
create policy "coach manages private notes for active legal relationship" on public.coach_notes
  for all to authenticated
  using (
    coach_id=(select auth.uid())
    and public.is_coach()
    and public.has_current_legal_acceptance(coach_id)
    and public.has_current_legal_acceptance(student_id)
    and exists (
      select 1 from public.coach_access ca
      where ca.student_id=coach_notes.student_id
        and ca.coach_id=(select auth.uid())
        and ca.status='active'
    )
  )
  with check (
    coach_id=(select auth.uid())
    and public.is_coach()
    and public.has_current_legal_acceptance(coach_id)
    and public.has_current_legal_acceptance(student_id)
    and exists (
      select 1 from public.coach_access ca
      where ca.student_id=coach_notes.student_id
        and ca.coach_id=(select auth.uid())
        and ca.status='active'
    )
  );

-- A student keeps access to their own appointment history after revoking a
-- coach. The coach-side policy remains restricted to an active relationship.
drop policy "student reads own authorized coaching sessions" on public.coaching_sessions;
create policy "student reads own coaching sessions" on public.coaching_sessions
  for select to authenticated
  using (student_id=(select auth.uid()) and public.has_current_legal_acceptance(student_id));

drop policy "user uploads own progress photos" on storage.objects;
create policy "user uploads photos for own existing activities" on storage.objects
  for insert to authenticated
  with check (
    bucket_id='progress-photos'
    and (storage.foldername(name))[1]=(select auth.uid())::text
    and name ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}/[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}/[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\.webp$'
    and exists (
      select 1 from public.activities a
      where a.id::text=(storage.foldername(name))[2]
        and a.user_id=(select auth.uid())
    )
    and public.has_current_legal_acceptance((select auth.uid()))
  );

-- Do not rely on project-wide default ACLs for this read-only lookup table.
revoke all on public.legal_documents from public, anon, authenticated;
grant select on public.legal_documents to authenticated;
