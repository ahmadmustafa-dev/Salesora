create table public.workspaces (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) between 1 and 120),
  created_by uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table public.workspace_members (
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('owner', 'admin', 'member')),
  created_at timestamptz not null default now(),
  primary key (workspace_id, user_id)
);

create index workspace_members_user_id_idx on public.workspace_members (user_id);

create function public.is_workspace_member(target_workspace_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.workspace_members as membership
    where membership.workspace_id = target_workspace_id
      and membership.user_id = (select auth.uid())
  );
$$;

create function public.has_workspace_admin_role(target_workspace_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.workspace_members as membership
    where membership.workspace_id = target_workspace_id
      and membership.user_id = (select auth.uid())
      and membership.role in ('owner', 'admin')
  );
$$;

create function public.add_workspace_creator_as_owner()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.workspace_members (workspace_id, user_id, role)
  values (new.id, new.created_by, 'owner');
  return new;
end;
$$;

create trigger workspaces_add_creator_as_owner
after insert on public.workspaces
for each row execute function public.add_workspace_creator_as_owner();

alter table public.workspaces enable row level security;
alter table public.workspace_members enable row level security;

revoke all on public.workspaces from anon, authenticated;
revoke all on public.workspace_members from anon, authenticated;
grant select, delete on public.workspaces to authenticated;
grant insert (name, created_by), update (name) on public.workspaces to authenticated;
grant select, delete on public.workspace_members to authenticated;
grant insert (workspace_id, user_id, role), update (role) on public.workspace_members to authenticated;
revoke all on function public.is_workspace_member(uuid) from public;
revoke all on function public.has_workspace_admin_role(uuid) from public;
revoke all on function public.add_workspace_creator_as_owner() from public, anon, authenticated;
grant execute on function public.is_workspace_member(uuid) to authenticated;
grant execute on function public.has_workspace_admin_role(uuid) to authenticated;

create policy workspaces_select_member
on public.workspaces for select to authenticated
using (public.is_workspace_member(id));

create policy workspaces_insert_self
on public.workspaces for insert to authenticated
with check (created_by = (select auth.uid()));

create policy workspaces_update_admin
on public.workspaces for update to authenticated
using (public.has_workspace_admin_role(id))
with check (public.has_workspace_admin_role(id));

create policy workspaces_delete_admin
on public.workspaces for delete to authenticated
using (public.has_workspace_admin_role(id));

create policy workspace_members_select_member
on public.workspace_members for select to authenticated
using (public.is_workspace_member(workspace_id));

create policy workspace_members_insert_admin
on public.workspace_members for insert to authenticated
with check (public.has_workspace_admin_role(workspace_id));

create policy workspace_members_update_admin
on public.workspace_members for update to authenticated
using (public.has_workspace_admin_role(workspace_id))
with check (public.has_workspace_admin_role(workspace_id));

create policy workspace_members_delete_admin
on public.workspace_members for delete to authenticated
using (public.has_workspace_admin_role(workspace_id));
