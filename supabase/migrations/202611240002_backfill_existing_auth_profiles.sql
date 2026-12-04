-- Create the minimum profile row for Auth users that predate My Progress tables.
-- Existing profile rows and legal acceptance records are intentionally untouched.
insert into public.profiles (id)
select u.id
from auth.users as u
on conflict (id) do nothing;
