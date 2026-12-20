create or replace function public.admin_storage_usage_data()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  with active_objects as (
    select
      o.bucket_id,
      coalesce(o.owner_id, o.owner::text, 'unknown') as owner_id,
      greatest(coalesce(nullif(o.metadata->>'size','')::bigint,0),0) as bytes
    from storage.objects o
    where coalesce(o.is_delete_marker,false)=false
  ),
  bucket_usage as (
    select bucket_id, count(*)::bigint as objects, coalesce(sum(bytes),0)::bigint as bytes
    from active_objects group by bucket_id
  ),
  user_usage as (
    select owner_id, count(*)::bigint as objects, coalesce(sum(bytes),0)::bigint as bytes
    from active_objects group by owner_id
  )
  select jsonb_build_object(
    'total_bytes', coalesce((select sum(bytes) from active_objects),0),
    'object_count', (select count(*) from active_objects),
    'buckets', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', b.id, 'name', b.name, 'is_public', b.public,
        'file_size_limit', b.file_size_limit,
        'allowed_mime_types', b.allowed_mime_types,
        'objects', coalesce(u.objects,0), 'bytes', coalesce(u.bytes,0)
      ) order by coalesce(u.bytes,0) desc)
      from storage.buckets b left join bucket_usage u on u.bucket_id=b.id
    ), '[]'::jsonb),
    'users', coalesce((
      select jsonb_agg(jsonb_build_object(
        'user_id', u.owner_id,
        'display_name', coalesce(nullif(p.preferred_name,''),nullif(p.display_name,''),'Usuario'),
        'objects', u.objects, 'bytes', u.bytes
      ) order by u.bytes desc)
      from user_usage u left join public.profiles p on p.id::text=u.owner_id
    ), '[]'::jsonb)
  );
$$;
revoke all on function public.admin_storage_usage_data() from public, anon, authenticated;
grant execute on function public.admin_storage_usage_data() to service_role;
