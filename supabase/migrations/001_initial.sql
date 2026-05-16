-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Trades table
create table public.trades (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  ticker text not null,
  asset_type text not null check (asset_type in ('stock', 'option', 'crypto')),
  direction text not null check (direction in ('long', 'short')),
  status text not null default 'open' check (status in ('open', 'closed')),
  quantity numeric not null,
  entry_price numeric not null,
  exit_price numeric,
  entry_date timestamptz not null,
  exit_date timestamptz,
  pnl numeric,
  pnl_percent numeric,
  strategy text,
  setup text,
  market_condition text,
  notes text,
  thoughts text,
  voice_note_url text,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);

-- Trade categories (user-defined dropdown options)
create table public.trade_categories (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  category_type text not null check (category_type in ('strategy', 'setup', 'market_condition')),
  value text not null,
  created_at timestamptz default now() not null,
  unique(user_id, category_type, value)
);

-- Row Level Security
alter table public.trades enable row level security;
alter table public.trade_categories enable row level security;

create policy "Users can manage their own trades"
  on public.trades for all
  using (auth.uid() = user_id);

create policy "Users can manage their own categories"
  on public.trade_categories for all
  using (auth.uid() = user_id);

-- Auto-update updated_at
create or replace function update_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger trades_updated_at
  before update on public.trades
  for each row execute function update_updated_at();

-- Storage bucket for voice notes
insert into storage.buckets (id, name, public) values ('voice-notes', 'voice-notes', false);

create policy "Users can upload their own voice notes"
  on storage.objects for insert
  with check (bucket_id = 'voice-notes' and auth.uid()::text = (storage.foldername(name))[1]);

create policy "Users can read their own voice notes"
  on storage.objects for select
  using (bucket_id = 'voice-notes' and auth.uid()::text = (storage.foldername(name))[1]);

create policy "Users can delete their own voice notes"
  on storage.objects for delete
  using (bucket_id = 'voice-notes' and auth.uid()::text = (storage.foldername(name))[1]);
