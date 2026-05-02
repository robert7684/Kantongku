-- AI Finance Planner — initial schema
-- Run via: npx supabase db push

create extension if not exists "uuid-ossp";

-- Profil keuangan user
create table if not exists financial_profiles (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade unique,
  monthly_income integer not null default 0,
  monthly_expenses jsonb default '{}'::jsonb,
  total_debt integer default 0,
  total_assets integer default 0,
  dependents integer default 0,
  age integer,
  employment_type text check (employment_type in ('pns', 'swasta', 'wiraswasta', 'freelance')),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Transaksi cashflow
create table if not exists transactions (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade,
  amount integer not null,
  type text check (type in ('income', 'expense')),
  category text not null,
  description text,
  date date not null default current_date,
  created_at timestamptz default now()
);
create index if not exists transactions_user_date_idx on transactions (user_id, date desc);

-- Target keuangan
create table if not exists financial_goals (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade,
  title text not null,
  type text check (type in ('dana_darurat', 'rumah', 'pensiun', 'liburan', 'menikah', 'pendidikan', 'lainnya')),
  target_amount integer not null,
  current_amount integer default 0,
  monthly_contribution integer,
  target_date date,
  status text default 'active',
  created_at timestamptz default now()
);
create index if not exists goals_user_idx on financial_goals (user_id);

-- Riwayat skor kesehatan
create table if not exists health_scores (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade,
  score integer check (score between 0 and 100),
  category text,
  breakdown jsonb,
  ai_summary text,
  top_issues jsonb,
  quick_wins jsonb,
  calculated_at timestamptz default now()
);
create index if not exists scores_user_calc_idx on health_scores (user_id, calculated_at desc);

-- Chat sessions dengan AI Coach
create table if not exists chat_sessions (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade,
  title text default 'Sesi Baru',
  messages jsonb default '[]'::jsonb,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);
create index if not exists chat_user_idx on chat_sessions (user_id, updated_at desc);

-- Ad impressions (analytics)
create table if not exists ad_impressions (
  id uuid default gen_random_uuid() primary key,
  user_id uuid,
  ad_slot text,
  page_path text,
  user_agent text,
  created_at timestamptz default now()
);
create index if not exists ad_imp_slot_idx on ad_impressions (ad_slot, created_at desc);

-- Updated_at trigger
create or replace function set_updated_at() returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_profiles_updated on financial_profiles;
create trigger trg_profiles_updated before update on financial_profiles
  for each row execute function set_updated_at();

drop trigger if exists trg_chat_updated on chat_sessions;
create trigger trg_chat_updated before update on chat_sessions
  for each row execute function set_updated_at();

-- Row Level Security
alter table financial_profiles enable row level security;
alter table transactions enable row level security;
alter table financial_goals enable row level security;
alter table health_scores enable row level security;
alter table chat_sessions enable row level security;

drop policy if exists "users own profile" on financial_profiles;
create policy "users own profile" on financial_profiles
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "users own transactions" on transactions;
create policy "users own transactions" on transactions
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "users own goals" on financial_goals;
create policy "users own goals" on financial_goals
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "users own scores" on health_scores;
create policy "users own scores" on health_scores
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "users own chat" on chat_sessions;
create policy "users own chat" on chat_sessions
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
