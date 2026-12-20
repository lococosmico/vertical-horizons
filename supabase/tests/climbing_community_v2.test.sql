begin;
create extension if not exists pgtap with schema extensions;
select plan(20);

select has_table('public','climb_conversations','chat conversations table exists');
select has_table('public','climb_conversation_members','chat membership table exists');
select has_table('public','climb_messages','chat messages table exists');
select has_table('public','climb_notifications','in-app notifications table exists');
select has_table('public','climb_push_subscriptions','push subscriptions table exists');
select has_table('public','climb_guide_areas','OpenBeta area catalogue exists');
select has_table('public','climb_guide_routes','OpenBeta route catalogue exists');
select has_table('public','climb_offline_packs','offline pack metadata exists');
select ok((select relrowsecurity from pg_class where oid='public.climb_messages'::regclass),'chat messages enforce RLS');
select ok((select relrowsecurity from pg_class where oid='public.climb_push_subscriptions'::regclass),'push subscriptions enforce RLS');
select ok(not has_table_privilege('anon','public.climb_messages','SELECT'),'anonymous users cannot read chat messages');
select ok(not has_table_privilege('anon','public.climb_guide_routes','SELECT'),'anonymous users cannot query the guide');

insert into auth.users(id,instance_id,aud,role,email,encrypted_password,email_confirmed_at,raw_app_meta_data,raw_user_meta_data,created_at,updated_at)
values
 ('21000000-0000-4000-8000-000000000001','00000000-0000-0000-0000-000000000000','authenticated','authenticated','chat-a@example.invalid','',now(),'{}','{"legal_accepted":"true","display_name":"Chat A"}',now(),now()),
 ('21000000-0000-4000-8000-000000000002','00000000-0000-0000-0000-000000000000','authenticated','authenticated','chat-b@example.invalid','',now(),'{}','{"legal_accepted":"true","display_name":"Chat B"}',now(),now()),
 ('21000000-0000-4000-8000-000000000003','00000000-0000-0000-0000-000000000000','authenticated','authenticated','chat-c@example.invalid','',now(),'{}','{"legal_accepted":"true","display_name":"Chat C"}',now(),now());
insert into public.climb_beta_members(user_id,role) values
 ('21000000-0000-4000-8000-000000000001','member'),
 ('21000000-0000-4000-8000-000000000002','member'),
 ('21000000-0000-4000-8000-000000000003','member');
insert into public.climb_profiles(user_id,display_name,profile_visible) values
 ('21000000-0000-4000-8000-000000000001','Chat A',true),
 ('21000000-0000-4000-8000-000000000002','Chat B',true),
 ('21000000-0000-4000-8000-000000000003','Chat C',false);
insert into public.climb_meetups(id,user_id,title,zone,starts_at,ends_at,discipline)
values ('41000000-0000-4000-8000-000000000001','21000000-0000-4000-8000-000000000001','Chat test meetup','Vaud',now()+interval '1 day',now()+interval '1 day 3 hours','sport');
select is((select count(*) from public.climb_conversations where meetup_id='41000000-0000-4000-8000-000000000001'),1::bigint,'new meetup automatically creates a chat');
select is((select count(*) from public.climb_conversation_members cm join public.climb_conversations c on c.id=cm.conversation_id where c.meetup_id='41000000-0000-4000-8000-000000000001' and cm.user_id='21000000-0000-4000-8000-000000000001'),1::bigint,'meetup host is automatically added to chat');
insert into public.climb_meetup_attendees(meetup_id,user_id)
values ('41000000-0000-4000-8000-000000000001','21000000-0000-4000-8000-000000000002');
select is((select count(*) from public.climb_conversation_members cm join public.climb_conversations c on c.id=cm.conversation_id where c.meetup_id='41000000-0000-4000-8000-000000000001' and cm.user_id='21000000-0000-4000-8000-000000000002'),1::bigint,'joining a meetup adds the attendee to its chat');

set local role authenticated;
select set_config('request.jwt.claim.sub','21000000-0000-4000-8000-000000000001',true);
select ok(public.create_climbing_dm('21000000-0000-4000-8000-000000000002') is not null,'beta members can start a direct conversation');
select is((select count(*) from public.climb_conversation_members cm join public.climb_conversations c on c.id=cm.conversation_id where c.kind='direct' and cm.user_id in ('21000000-0000-4000-8000-000000000001','21000000-0000-4000-8000-000000000002')),2::bigint,'direct conversation contains only its two participants');
select throws_ok($fn$select public.create_climbing_dm('21000000-0000-4000-8000-000000000003')$fn$,'P0001',null,'hidden profiles cannot be contacted by direct message');
insert into public.climb_messages(conversation_id,sender_id,body)
select c.id,'21000000-0000-4000-8000-000000000001','See you at the crag!'
from public.climb_conversations c where c.meetup_id='41000000-0000-4000-8000-000000000001';
select is((select count(*) from public.climb_messages m join public.climb_conversations c on c.id=m.conversation_id where c.meetup_id='41000000-0000-4000-8000-000000000001'),1::bigint,'a chat member can send a message');
reset role;
select is((select count(*) from public.climb_notifications where user_id='21000000-0000-4000-8000-000000000002' and notification_type='message'),1::bigint,'message trigger creates an in-app notification for the other member');

select * from finish();
rollback;
