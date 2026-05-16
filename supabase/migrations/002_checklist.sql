-- Checklist items template (user-defined items shown as checkboxes on each trade)
create table public.checklist_items (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  label text not null,
  sort_order integer default 0,
  created_at timestamptz default now() not null,
  unique(user_id, label)
);

alter table public.checklist_items enable row level security;

create policy "Users can manage their own checklist items"
  on public.checklist_items for all
  using (auth.uid() = user_id);

-- Store per-trade checklist state as {label: checked} JSON
alter table public.trades add column if not exists checklist jsonb default '{}';
