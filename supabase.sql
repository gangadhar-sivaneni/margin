-- Margin: run this once in Supabase → SQL Editor → New query → Run.

create table public.students (
  id           bigint generated always as identity primary key,
  created_at   timestamptz not null default now(),
  name         text not null check (char_length(trim(name)) between 1 and 120),
  place        text not null check (char_length(trim(place)) between 1 and 120),
  department   text not null check (char_length(trim(department)) between 1 and 120),
  hobby        text not null check (char_length(trim(hobby)) between 1 and 200),
  aspiration   text not null check (char_length(trim(aspiration)) between 1 and 2000),
  expectations text not null check (char_length(trim(expectations)) between 1 and 2000)
);

create table public.faculty (
  id                     bigint generated always as identity primary key,
  created_at             timestamptz not null default now(),
  name                   text not null check (char_length(trim(name)) between 1 and 120),
  place                  text not null check (char_length(trim(place)) between 1 and 120),
  educational_background text not null check (char_length(trim(educational_background)) between 1 and 2000),
  role_in_college        text not null check (char_length(trim(role_in_college)) between 1 and 200),
  department             text not null check (char_length(trim(department)) between 1 and 120)
);

-- Row Level Security: the website may add entries and read them (for /view).
-- Nobody can update or delete through the public key.
alter table public.students enable row level security;
alter table public.faculty  enable row level security;

grant select, insert on public.students, public.faculty to anon, authenticated;

create policy "Anyone can add a student entry" on public.students
  for insert to anon, authenticated with check (true);
create policy "Anyone can read student entries" on public.students
  for select to anon, authenticated using (true);

create policy "Anyone can add a faculty entry" on public.faculty
  for insert to anon, authenticated with check (true);
create policy "Anyone can read faculty entries" on public.faculty
  for select to anon, authenticated using (true);
