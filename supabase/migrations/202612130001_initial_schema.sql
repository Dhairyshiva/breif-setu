-- BriefSetu (BuildDocDX) Initial Schema, Triggers, Indexes, RLS, and Storage
create schema if not exists private;
revoke all on schema private from public;

create or replace function public.handle_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table if not exists public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  full_name text not null default '',
  avatar_url text,
  role text not null check (role in ('freelancer', 'agency')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.freelancer_profiles (
  user_id uuid primary key references public.users(id) on delete cascade,
  headline text not null default '',
  bio text not null default '',
  skills text[] not null default '{}',
  hourly_rate numeric(10, 2),
  experience_years integer not null default 0 check (experience_years >= 0),
  portfolio_url text,
  availability_status text not null default 'available' check (availability_status in ('available', 'busy', 'unavailable')),
  verified_skills jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.agency_profiles (
  user_id uuid primary key references public.users(id) on delete cascade,
  company_name text not null default '',
  tagline text not null default '',
  description text not null default '',
  website_url text,
  industry text,
  team_size text,
  location text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.communities (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  description text not null default '',
  category text not null default 'general',
  is_public boolean not null default true,
  created_by uuid not null references public.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.community_memberships (
  id uuid primary key default gen_random_uuid(),
  community_id uuid not null references public.communities(id) on delete cascade,
  user_id uuid not null references public.users(id) on delete cascade,
  member_role text not null default 'member' check (member_role in ('member', 'moderator', 'owner')),
  joined_at timestamptz not null default now(),
  unique (community_id, user_id)
);

create table if not exists public.assessments (
  id uuid primary key default gen_random_uuid(),
  community_id uuid references public.communities(id) on delete set null,
  title text not null,
  description text not null default '',
  skill_tags text[] not null default '{}',
  difficulty text not null default 'intermediate' check (difficulty in ('beginner', 'intermediate', 'advanced')),
  time_limit_minutes integer check (time_limit_minutes is null or time_limit_minutes > 0),
  passing_score integer not null default 70 check (passing_score >= 0 and passing_score <= 100),
  questions jsonb not null default '[]'::jsonb,
  created_by uuid not null references public.users(id) on delete cascade,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.test_submissions (
  id uuid primary key default gen_random_uuid(),
  assessment_id uuid not null references public.assessments(id) on delete cascade,
  freelancer_id uuid not null references public.users(id) on delete cascade,
  answers jsonb not null default '{}'::jsonb,
  status text not null default 'submitted' check (status in ('submitted', 'graded')),
  submitted_at timestamptz not null default now()
);

create table if not exists public.assessment_results (
  id uuid primary key default gen_random_uuid(),
  submission_id uuid not null unique references public.test_submissions(id) on delete cascade,
  assessment_id uuid not null references public.assessments(id) on delete cascade,
  freelancer_id uuid not null references public.users(id) on delete cascade,
  score numeric(5, 2) not null check (score >= 0),
  max_score numeric(5, 2) not null check (max_score > 0),
  passed boolean not null,
  feedback jsonb not null default '{}'::jsonb,
  evaluated_at timestamptz not null default now()
);

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  agency_id uuid not null references public.users(id) on delete cascade,
  freelancer_id uuid references public.users(id) on delete set null,
  title text not null,
  status text not null default 'draft' check (status in ('draft', 'open', 'in_progress', 'in_review', 'completed', 'cancelled')),
  budget_min numeric(12, 2),
  budget_max numeric(12, 2),
  currency text not null default 'USD',
  deadline timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.project_briefs (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null unique references public.projects(id) on delete cascade,
  version integer not null default 1 check (version >= 1),
  raw_prompt text not null default '',
  structured_data jsonb not null default '{}'::jsonb,
  ai_model text,
  approved_by_agency boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  title text not null,
  description text not null default '',
  status text not null default 'todo' check (status in ('todo', 'in_progress', 'review', 'done')),
  priority text not null default 'medium' check (priority in ('low', 'medium', 'high', 'urgent')),
  assignee_id uuid references public.users(id) on delete set null,
  due_date timestamptz,
  position integer not null default 0,
  created_by uuid not null references public.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  project_id uuid references public.projects(id) on delete cascade,
  community_id uuid references public.communities(id) on delete cascade,
  sender_id uuid not null references public.users(id) on delete cascade,
  content text not null,
  attachments jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  constraint messages_single_channel_chk check (
    (project_id is not null and community_id is null) or
    (project_id is null and community_id is not null)
  )
);
