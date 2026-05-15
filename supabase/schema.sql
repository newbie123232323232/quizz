-- Run once in Supabase SQL Editor (Dashboard → SQL → New query)

create table if not exists rooms (
  id text primary key,
  owner_secret text not null,
  status text not null default 'lobby' check (status in ('lobby', 'playing', 'ended')),
  correct_answers jsonb not null default '["","","","",""]'::jsonb,
  audio_url text not null default '/audio/sample.mp3',
  audio_storage_path text,
  play_token int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists guests (
  id uuid primary key default gen_random_uuid(),
  room_id text not null references rooms(id) on delete cascade,
  display_name text not null,
  created_at timestamptz not null default now()
);

create table if not exists answers (
  guest_id uuid not null references guests(id) on delete cascade,
  room_id text not null references rooms(id) on delete cascade,
  slot int not null check (slot >= 0 and slot < 30),
  text text not null default '',
  submitted_at timestamptz not null default now(),
  primary key (guest_id, slot)
);

create index if not exists guests_room_id_idx on guests(room_id);
create index if not exists answers_room_id_idx on answers(room_id);

alter table rooms enable row level security;
alter table guests enable row level security;
alter table answers enable row level security;

create policy "rooms_select" on rooms for select using (true);
create policy "guests_select" on guests for select using (true);
create policy "guests_insert" on guests for insert with check (true);
create policy "answers_select" on answers for select using (true);
create policy "answers_upsert" on answers for all using (true) with check (true);

alter publication supabase_realtime add table rooms;
alter publication supabase_realtime add table guests;
alter publication supabase_realtime add table answers;
