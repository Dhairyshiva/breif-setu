alter table public.assessments add column if not exists invited_ids uuid[] not null default '{}';

create table public.workspace_events (
 id uuid primary key default gen_random_uuid(),
 recipient uuid not null references public.users on delete cascade,
 project_id uuid references public.projects on delete cascade,
 label text not null,
 href text not null,
 happened_at timestamptz not null default clock_timestamp(),
 seen boolean not null default false
);
create index workspace_inbox on public.workspace_events(recipient,happened_at desc);
alter table public.workspace_events enable row level security;
revoke all on public.workspace_events from public,anon,authenticated;
grant select,update(seen) on public.workspace_events to authenticated;
create policy own_events on public.workspace_events for select to authenticated using(recipient=auth.uid());
create policy own_reads on public.workspace_events for update to authenticated using(recipient=auth.uid()) with check(recipient=auth.uid());

create or replace function private.record_activity() returns trigger language plpgsql security definer set search_path='' as $$
declare
 pid uuid;
 p public.projects%rowtype;
 a public.assessments%rowtype;
 action text;
 previous_ids uuid[] := '{}';
begin
 if tg_table_name='assessments' then
   if not new.is_published then return new; end if;
   if tg_op='UPDATE' and old.is_published then previous_ids:=old.invited_ids; end if;
   insert into public.workspace_events(recipient,label,href)
   select distinct u.id,'Assessment invitation · '||new.title,'/freelancer/assessments/'||new.id
   from public.users u where u.role='freelancer' and
   ((u.id=any(new.invited_ids) and not u.id=any(previous_ids)) or
    (tg_op='INSERT' and exists(select 1 from public.community_memberships m where m.community_id=new.community_id and m.user_id=u.id)));
   return new;
 elsif tg_table_name in ('test_submissions','assessment_results') then
   select * into a from public.assessments where id=new.assessment_id;
   if tg_table_name='test_submissions' then
     insert into public.workspace_events(recipient,label,href) values(a.created_by,'Submission received · '||a.title,'/agency/assessments?tab=review');
   else
     insert into public.workspace_events(recipient,label,href) values(new.freelancer_id,'Review available · '||a.title,'/freelancer/assessments/'||a.id||'/results');
   end if;
   return new;
 elsif tg_table_name='community_memberships' then
   insert into public.workspace_events(recipient,label,href)
   select created_by,'New member · '||name,'/agency/communities?id='||id from public.communities where id=new.community_id and created_by<>new.user_id;
   return new;
 elsif tg_table_name='projects' then
   pid:=new.id;
   action:=case when tg_op='INSERT' then 'Project created'
     when new.freelancer_id is distinct from old.freelancer_id then 'Assignment updated'
     when new.status is distinct from old.status then 'Project '||replace(new.status,'_',' ') else 'Project updated' end;
 elsif tg_table_name='messages' then
   if new.community_id is not null then
     insert into public.workspace_events(recipient,label,href)
     select distinct u.id,'New message · '||c.name,case when u.role='agency' then '/agency/communities?id=' else '/freelancer/communities/' end||c.id
     from public.communities c join public.users u on u.id=c.created_by or exists(select 1 from public.community_memberships m where m.user_id=u.id and m.community_id=c.id)
     where c.id=new.community_id and u.id<>new.sender_id;
     return new;
   end if;
   pid:=new.project_id;
   action:='Project message';
 elsif tg_table_name='tasks' then
   pid:=new.project_id;
   action:=new.title||' · '||replace(new.status,'_',' ');
 else
   pid:=new.project_id;
   action:=case when tg_op='UPDATE' and new.approved_by_agency and not old.approved_by_agency then 'Brief approved'
     when tg_op='UPDATE' and new.structured_data->'attachments' is distinct from old.structured_data->'attachments' then 'Files updated'
     else 'Brief updated' end;
 end if;
 select * into p from public.projects where id=pid;
 insert into public.workspace_events(recipient,project_id,label,href,seen)
 select u.id,pid,action||' · '||p.title,'/'||u.role||'/projects/'||pid,coalesce(auth.uid()=u.id,false)
 from public.users u where u.id in (p.agency_id,p.freelancer_id);
 return new;
end $$;
create trigger log_activity after insert or update on public.projects for each row execute function private.record_activity();
create trigger log_activity after insert or update on public.project_briefs for each row execute function private.record_activity();
create trigger log_activity after insert or update on public.tasks for each row execute function private.record_activity();
create trigger log_activity after insert on public.messages for each row execute function private.record_activity();
create trigger log_activity after insert on public.community_memberships for each row execute function private.record_activity();
create trigger log_activity after insert or update on public.assessments for each row execute function private.record_activity();
create trigger log_activity after insert on public.test_submissions for each row execute function private.record_activity();
create trigger log_activity after insert or update on public.assessment_results for each row execute function private.record_activity();

-- Store pending invitations separately from accepted assignments and memberships.
create table public.workspace_invites(
 id uuid primary key default gen_random_uuid(),
 sender uuid not null references public.users on delete cascade,
 recipient uuid not null references public.users on delete cascade,
 project_id uuid references public.projects on delete cascade,
 community_id uuid references public.communities on delete cascade,
 created_at timestamptz not null default now(),
 check(num_nonnulls(project_id,community_id)=1),
 unique(project_id,recipient), unique(community_id,recipient)
);
alter table public.workspace_invites enable row level security;
revoke all on public.workspace_invites from public,anon,authenticated;
grant select,insert on public.workspace_invites to authenticated;
create policy involved on public.workspace_invites for select to authenticated using(auth.uid() in(sender,recipient));
create policy send_owned on public.workspace_invites for insert to authenticated with check(
 sender=auth.uid() and exists(select 1 from public.users where id=recipient and role='freelancer') and
 (exists(select 1 from public.projects where id=project_id and agency_id=auth.uid() and freelancer_id is null)
 or exists(select 1 from public.communities where id=community_id and created_by=auth.uid())));
create function private.notify_invite() returns trigger language plpgsql security definer set search_path='' as $$
begin
 insert into public.workspace_events(recipient,label,href) values(new.recipient,
 coalesce((select 'Project invitation · '||title from public.projects where id=new.project_id),
 (select 'Community invitation · '||name from public.communities where id=new.community_id)),
 '/freelancer/dashboard#notifications');
 return new;
end $$;
create trigger send_invite after insert on public.workspace_invites for each row execute function private.notify_invite();
create function public.respond_workspace_invite(invite uuid,accept_invite boolean) returns void
language plpgsql security definer set search_path='' as $$
declare item public.workspace_invites%rowtype;
begin
 delete from public.workspace_invites where id=invite and recipient=auth.uid() returning * into item;
 if not found then raise exception 'Invitation unavailable'; end if;
 if accept_invite and item.project_id is not null then
  update public.projects set freelancer_id=item.recipient,status='in_progress'
  where id=item.project_id and agency_id=item.sender and freelancer_id is null;
  if not found then raise exception 'Project unavailable'; end if;
  delete from public.workspace_invites where project_id=item.project_id;
 elsif accept_invite then
  insert into public.community_memberships(community_id,user_id) values(item.community_id,item.recipient) on conflict do nothing;
 end if;
 insert into public.workspace_events(recipient,label,href) values(item.sender,
 case when accept_invite then 'Invitation accepted' else 'Invitation declined' end,
 coalesce('/agency/projects/'||item.project_id,'/agency/communities?id='||item.community_id));
end $$;
revoke all on function public.respond_workspace_invite(uuid,boolean) from public,anon;
grant execute on function public.respond_workspace_invite(uuid,boolean) to authenticated;
