alter table public.trades
  add column if not exists account_type text
  check (account_type in (
    'individual',
    'roth_ira',
    'traditional_ira',
    'custodial',
    '401k',
    'hsa'
  ));
