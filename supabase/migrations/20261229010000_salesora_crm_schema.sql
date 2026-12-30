-- Salesora full tenant-isolated CRM schema & RLS hardening
-- Apply after 20261229000000_workspace_tenant_rls.sql

create or replace function public.is_workspace_owner(target_workspace_id uuid)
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
      and membership.role = 'owner'
  );
$$;

revoke all on function public.is_workspace_owner(uuid) from public;
grant execute on function public.is_workspace_owner(uuid) to authenticated;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- Tighten workspace_members RLS so non-owner admins cannot escalate to or modify owners.
drop policy if exists workspace_members_insert_admin on public.workspace_members;
drop policy if exists workspace_members_update_admin on public.workspace_members;
drop policy if exists workspace_members_delete_admin on public.workspace_members;

create policy workspace_members_insert_admin
on public.workspace_members for insert to authenticated
with check (
  public.is_workspace_owner(workspace_id)
  or (
    public.has_workspace_admin_role(workspace_id)
    and role in ('member', 'admin')
  )
);

create policy workspace_members_update_admin
on public.workspace_members for update to authenticated
using (
  public.is_workspace_owner(workspace_id)
  or (
    public.has_workspace_admin_role(workspace_id)
    and role <> 'owner'
  )
)
with check (
  public.is_workspace_owner(workspace_id)
  or (
    public.has_workspace_admin_role(workspace_id)
    and role in ('member', 'admin')
  )
);

create policy workspace_members_delete_admin
on public.workspace_members for delete to authenticated
using (
  public.is_workspace_owner(workspace_id)
  or (
    public.has_workspace_admin_role(workspace_id)
    and role <> 'owner'
  )
  or user_id = (select auth.uid())
);

-- Leads
create table public.leads (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  name text not null check (char_length(trim(name)) between 1 and 120),
  title text not null default '' check (char_length(title) <= 120),
  company text not null check (char_length(trim(company)) between 1 and 160),
  industry text not null default 'B2B SaaS' check (char_length(industry) <= 100),
  location text not null default '' check (char_length(location) <= 120),
  employees text not null default '' check (char_length(employees) <= 40),
  revenue text not null default '' check (char_length(revenue) <= 40),
  email text not null check (char_length(trim(email)) between 3 and 254),
  signal_score integer not null default 50 check (signal_score between 0 and 100),
  enriched boolean not null default false,
  reviewed boolean not null default false,
  created_by uuid not null default auth.uid() references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index leads_workspace_id_idx on public.leads (workspace_id);

-- Deals
create table public.deals (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  lead_id uuid references public.leads(id) on delete set null,
  name text not null check (char_length(trim(name)) between 1 and 160),
  company text not null check (char_length(trim(company)) between 1 and 160),
  value numeric(14, 2) not null default 0 check (value >= 0),
  stage text not null default 'discovery' check (stage in ('discovery', 'qualification', 'proposal', 'negotiation', 'closed-won', 'closed-lost')),
  owner_name text not null default 'Owner' check (char_length(owner_name) <= 120),
  close_date date not null default (current_date + 45),
  next_steps jsonb not null default '[]'::jsonb check (jsonb_typeof(next_steps) = 'array'),
  created_by uuid not null default auth.uid() references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index deals_workspace_id_idx on public.deals (workspace_id);
create index deals_workspace_stage_idx on public.deals (workspace_id, stage);

-- Buying committee members
create table public.committee_members (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  deal_id uuid not null references public.deals(id) on delete cascade,
  name text not null check (char_length(trim(name)) between 1 and 120),
  title text not null default '' check (char_length(title) <= 120),
  role text not null default 'unknown' check (role in ('champion', 'economic-buyer', 'end-user', 'technical-evaluator', 'blocker', 'unknown')),
  engaged boolean not null default false,
  sentiment text not null default 'unknown' check (sentiment in ('positive', 'neutral', 'negative', 'unknown')),
  last_contact timestamptz,
  created_at timestamptz not null default now()
);

create index committee_members_workspace_id_idx on public.committee_members (workspace_id);
create index committee_members_deal_id_idx on public.committee_members (deal_id);

-- Meetings
create table public.meetings (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  deal_id uuid references public.deals(id) on delete set null,
  title text not null check (char_length(trim(title)) between 1 and 160),
  meeting_date timestamptz not null default now(),
  attendees text[] not null default '{}'::text[],
  transcript_excerpt text not null default '' check (char_length(transcript_excerpt) <= 8000),
  summary text not null default '' check (char_length(summary) <= 4000),
  sentiment text not null default 'neutral' check (sentiment in ('positive', 'neutral', 'negative')),
  created_by uuid not null default auth.uid() references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create index meetings_workspace_id_idx on public.meetings (workspace_id);
create index meetings_deal_id_idx on public.meetings (deal_id);

-- Voice-of-customer product insights
create table public.product_insights (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  deal_id uuid references public.deals(id) on delete cascade,
  meeting_id uuid references public.meetings(id) on delete set null,
  type text not null check (type in ('objection', 'pain-point', 'feature-request', 'competitor', 'buying-signal', 'praise')),
  theme text not null check (char_length(trim(theme)) between 1 and 160),
  detail text not null default '' check (char_length(detail) <= 2000),
  frequency integer not null default 1 check (frequency >= 1),
  product_area text not null default 'General' check (char_length(product_area) <= 100),
  first_seen timestamptz not null default now(),
  last_seen timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create index product_insights_workspace_id_idx on public.product_insights (workspace_id);
create index product_insights_deal_id_idx on public.product_insights (deal_id);

-- Outreach sequences & steps
create table public.sequences (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  lead_id uuid references public.leads(id) on delete set null,
  name text not null check (char_length(trim(name)) between 1 and 160),
  target_persona text not null check (char_length(trim(target_persona)) between 1 and 120),
  value_prop text not null default '' check (char_length(value_prop) <= 400),
  created_by uuid not null default auth.uid() references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index sequences_workspace_id_idx on public.sequences (workspace_id);

create table public.sequence_steps (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  sequence_id uuid not null references public.sequences(id) on delete cascade,
  step_order integer not null default 1 check (step_order >= 1),
  channel text not null check (channel in ('email', 'linkedin', 'phone', 'task')),
  day integer not null default 1 check (day between 1 and 365),
  subject text check (subject is null or char_length(subject) <= 240),
  body text not null check (char_length(body) <= 5000),
  status text not null default 'pending' check (status in ('pending', 'sent', 'replied', 'bounced')),
  created_at timestamptz not null default now()
);

create index sequence_steps_workspace_id_idx on public.sequence_steps (workspace_id);
create index sequence_steps_sequence_id_idx on public.sequence_steps (sequence_id);

-- Pending team invitations
create table public.workspace_invitations (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  email text not null check (char_length(trim(email)) between 3 and 254),
  role text not null default 'member' check (role in ('admin', 'member')),
  status text not null default 'pending' check (status in ('pending', 'accepted', 'revoked')),
  invited_by uuid not null default auth.uid() references auth.users(id) on delete set null,
  expires_at timestamptz not null default (now() + interval '14 days'),
  created_at timestamptz not null default now()
);

create index workspace_invitations_workspace_id_idx on public.workspace_invitations (workspace_id);

-- Subscription state (read-only to workspace members; updated only by trusted server webhook)
create table public.workspace_subscriptions (
  workspace_id uuid primary key references public.workspaces(id) on delete cascade,
  plan text not null default 'free' check (plan in ('free', 'starter', 'growth', 'scale')),
  status text not null default 'inactive' check (status in ('inactive', 'trialing', 'active', 'past_due', 'canceled')),
  current_period_end timestamptz,
  provider_customer_id text,
  provider_subscription_id text,
  updated_at timestamptz not null default now()
);

-- updated_at triggers
create trigger leads_set_updated_at before update on public.leads for each row execute function public.set_updated_at();
create trigger deals_set_updated_at before update on public.deals for each row execute function public.set_updated_at();
create trigger sequences_set_updated_at before update on public.sequences for each row execute function public.set_updated_at();

-- Enable RLS & least-privilege grants
alter table public.leads enable row level security;
alter table public.deals enable row level security;
alter table public.committee_members enable row level security;
alter table public.meetings enable row level security;
alter table public.product_insights enable row level security;
alter table public.sequences enable row level security;
alter table public.sequence_steps enable row level security;
alter table public.workspace_invitations enable row level security;
alter table public.workspace_subscriptions enable row level security;

revoke all on public.leads, public.deals, public.committee_members, public.meetings,
  public.product_insights, public.sequences, public.sequence_steps,
  public.workspace_invitations, public.workspace_subscriptions
  from anon, authenticated;

grant select, insert, update, delete on public.leads to authenticated;
grant select, insert, update, delete on public.deals to authenticated;
grant select, insert, update, delete on public.committee_members to authenticated;
grant select, insert, update, delete on public.meetings to authenticated;
grant select, insert, update, delete on public.product_insights to authenticated;
grant select, insert, update, delete on public.sequences to authenticated;
grant select, insert, update, delete on public.sequence_steps to authenticated;
grant select, insert, update, delete on public.workspace_invitations to authenticated;
grant select on public.workspace_subscriptions to authenticated;

-- Tenant-isolated RLS policies (leads)
create policy leads_select_member on public.leads for select to authenticated using (public.is_workspace_member(workspace_id));
create policy leads_insert_member on public.leads for insert to authenticated with check (public.is_workspace_member(workspace_id) and created_by = (select auth.uid()));
create policy leads_update_member on public.leads for update to authenticated using (public.is_workspace_member(workspace_id)) with check (public.is_workspace_member(workspace_id));
create policy leads_delete_member on public.leads for delete to authenticated using (public.is_workspace_member(workspace_id));

-- Tenant-isolated RLS policies (deals)
create policy deals_select_member on public.deals for select to authenticated using (public.is_workspace_member(workspace_id));
create policy deals_insert_member on public.deals for insert to authenticated with check (public.is_workspace_member(workspace_id) and created_by = (select auth.uid()));
create policy deals_update_member on public.deals for update to authenticated using (public.is_workspace_member(workspace_id)) with check (public.is_workspace_member(workspace_id));
create policy deals_delete_member on public.deals for delete to authenticated using (public.is_workspace_member(workspace_id));

-- Tenant-isolated RLS policies (committee_members)
create policy committee_select_member on public.committee_members for select to authenticated using (public.is_workspace_member(workspace_id));
create policy committee_insert_member on public.committee_members for insert to authenticated with check (public.is_workspace_member(workspace_id) and exists (select 1 from public.deals d where d.id = deal_id and d.workspace_id = committee_members.workspace_id));
create policy committee_update_member on public.committee_members for update to authenticated using (public.is_workspace_member(workspace_id)) with check (public.is_workspace_member(workspace_id));
create policy committee_delete_member on public.committee_members for delete to authenticated using (public.is_workspace_member(workspace_id));

-- Tenant-isolated RLS policies (meetings)
create policy meetings_select_member on public.meetings for select to authenticated using (public.is_workspace_member(workspace_id));
create policy meetings_insert_member on public.meetings for insert to authenticated with check (public.is_workspace_member(workspace_id) and created_by = (select auth.uid()) and (deal_id is null or exists (select 1 from public.deals d where d.id = deal_id and d.workspace_id = meetings.workspace_id)));
create policy meetings_update_member on public.meetings for update to authenticated using (public.is_workspace_member(workspace_id)) with check (public.is_workspace_member(workspace_id));
create policy meetings_delete_member on public.meetings for delete to authenticated using (public.is_workspace_member(workspace_id));

-- Tenant-isolated RLS policies (product_insights)
create policy insights_select_member on public.product_insights for select to authenticated using (public.is_workspace_member(workspace_id));
create policy insights_insert_member on public.product_insights for insert to authenticated with check (public.is_workspace_member(workspace_id) and (deal_id is null or exists (select 1 from public.deals d where d.id = deal_id and d.workspace_id = product_insights.workspace_id)));
create policy insights_update_member on public.product_insights for update to authenticated using (public.is_workspace_member(workspace_id)) with check (public.is_workspace_member(workspace_id));
create policy insights_delete_member on public.product_insights for delete to authenticated using (public.is_workspace_member(workspace_id));

-- Tenant-isolated RLS policies (sequences)
create policy sequences_select_member on public.sequences for select to authenticated using (public.is_workspace_member(workspace_id));
create policy sequences_insert_member on public.sequences for insert to authenticated with check (public.is_workspace_member(workspace_id) and created_by = (select auth.uid()));
create policy sequences_update_member on public.sequences for update to authenticated using (public.is_workspace_member(workspace_id)) with check (public.is_workspace_member(workspace_id));
create policy sequences_delete_member on public.sequences for delete to authenticated using (public.is_workspace_member(workspace_id));

-- Tenant-isolated RLS policies (sequence_steps)
create policy steps_select_member on public.sequence_steps for select to authenticated using (public.is_workspace_member(workspace_id));
create policy steps_insert_member on public.sequence_steps for insert to authenticated with check (public.is_workspace_member(workspace_id) and exists (select 1 from public.sequences s where s.id = sequence_id and s.workspace_id = sequence_steps.workspace_id));
create policy steps_update_member on public.sequence_steps for update to authenticated using (public.is_workspace_member(workspace_id)) with check (public.is_workspace_member(workspace_id));
create policy steps_delete_member on public.sequence_steps for delete to authenticated using (public.is_workspace_member(workspace_id));

-- Invitations (admins/owners manage; members can view)
create policy invitations_select_member on public.workspace_invitations for select to authenticated using (public.is_workspace_member(workspace_id));
create policy invitations_insert_admin on public.workspace_invitations for insert to authenticated with check (public.has_workspace_admin_role(workspace_id) and invited_by = (select auth.uid()));
create policy invitations_update_admin on public.workspace_invitations for update to authenticated using (public.has_workspace_admin_role(workspace_id)) with check (public.has_workspace_admin_role(workspace_id));
create policy invitations_delete_admin on public.workspace_invitations for delete to authenticated using (public.has_workspace_admin_role(workspace_id));

-- Subscriptions (read-only for workspace members)
create policy subscriptions_select_member on public.workspace_subscriptions for select to authenticated using (public.is_workspace_member(workspace_id));
