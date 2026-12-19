-- Shisha O'yini — Supabase SQL Schema (4-qadam)
-- Bu faylni Supabase Dashboard -> SQL Editor ga tashlab Run bosing.

-- 1. O'yinchilar jadvali (profiles)
create table if not exists public.profiles (
  id bigint primary key,              -- Telegram user ID (masalan: 1 = Admin)
  username text,
  name text not null default 'O''yinchi',
  hearts integer not null default 2500,
  baraban_spins integer not null default 5,
  vip_days integer not null default 0,
  has_paid_season boolean not null default false,
  daily_score integer not null default 0,
  level integer not null default 1,
  table_num integer not null default 7,
  bio text default '',
  role text default '',
  is_blocked boolean not null default false,
  updated_at timestamptz not null default now()
);

-- 2. Umumiy stol chat xabarlari (table_messages)
create table if not exists public.table_messages (
  id bigserial primary key,
  table_num integer not null default 7,
  sender_id bigint references public.profiles(id) on delete set null,
  sender_name text not null,
  text text not null,
  is_system boolean not null default false,
  created_at timestamptz not null default now()
);

-- 3. O'yin sozlamalari (game_config)
create table if not exists public.game_config (
  id integer primary key default 1,
  two_hour_reward integer not null default 500,
  friday_reward integer not null default 2500,
  daily_league_reward integer not null default 500,
  vip7_price text not null default '25 000 so''m',
  vip30_price text not null default '70 000 so''m',
  spin_exchange_pack integer not null default 20,
  spin_exchange_cost integer not null default 100,
  admin_username text not null default 'jm_admin1',
  moder_username text not null default 'jm_admin2',
  updated_at timestamptz not null default now()
);

-- Boshlang'ich sozlama qatori
insert into public.game_config (id)
values (1)
on conflict (id) do nothing;

-- RLS (Row Level Security) ni yoqish
alter table public.profiles enable row level security;
alter table public.table_messages enable row level security;
alter table public.game_config enable row level security;

-- Hamma o'qishi mumkin (public read)
create policy "profiles_read_all" on public.profiles for select using (true);
create policy "messages_read_all" on public.table_messages for select using (true);
create policy "config_read_all" on public.game_config for select using (true);

-- Yangi xabar yozish (chat)
create policy "messages_insert_all" on public.table_messages for insert with check (char_length(text) <= 140);

-- Eslatma: profiles va game_config ni o'zgartirishni (update)
-- faqat Telegram bot backend / Edge Function (service_role) orqali bajaring.
