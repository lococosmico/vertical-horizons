-- Restrict SECURITY DEFINER execution to the roles that actually need it.
-- Trigger functions are never public RPC endpoints.
revoke all on function public.decide_coach_access(uuid, boolean) from public, anon;
grant execute on function public.decide_coach_access(uuid, boolean) to authenticated;

revoke all on function public.handle_new_user() from public, anon, authenticated;

revoke all on function public.is_coach() from public, anon;
grant execute on function public.is_coach() to authenticated;

revoke all on function public.request_coach_access() from public, anon;
grant execute on function public.request_coach_access() to authenticated;

revoke all on function public.revoke_coach_access() from public, anon;
grant execute on function public.revoke_coach_access() to authenticated;

revoke all on function public.set_coach_data_sharing(boolean) from public, anon;
grant execute on function public.set_coach_data_sharing(boolean) to authenticated;

revoke all on function public.validate_activity_attachment() from public, anon, authenticated;
revoke all on function public.validate_activity_goal() from public, anon, authenticated;
revoke all on function public.validate_ascent_links() from public, anon, authenticated;
revoke all on function public.validate_project_goal() from public, anon, authenticated;
revoke all on function public.validate_training_activity() from public, anon, authenticated;
