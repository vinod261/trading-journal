export type AssetType = "stock" | "option" | "crypto";
export type Direction = "long" | "short";
export type TradeStatus = "open" | "closed";
export type AccountType = "individual" | "roth_ira" | "traditional_ira" | "custodial" | "401k" | "hsa";

export interface Trade {
  id: string;
  user_id: string;
  ticker: string;
  asset_type: AssetType;
  account_type: AccountType | null;
  direction: Direction;
  status: TradeStatus;
  quantity: number;
  entry_price: number;
  exit_price: number | null;
  entry_date: string;
  exit_date: string | null;
  pnl: number | null;
  pnl_percent: number | null;
  strategy: string | null;
  setup: string | null;
  market_condition: string | null;
  notes: string | null;
  thoughts: string | null;
  voice_note_url: string | null;
  checklist: Record<string, boolean> | null;
  created_at: string;
  updated_at: string;
}

export interface TradeCategory {
  id: string;
  user_id: string;
  category_type: "strategy" | "setup" | "market_condition";
  value: string;
  created_at: string;
}

export interface ChecklistItem {
  id: string;
  user_id: string;
  label: string;
  sort_order: number;
  created_at: string;
}

export interface DashboardStats {
  totalTrades: number;
  openTrades: number;
  closedTrades: number;
  totalPnl: number;
  winRate: number;
  avgWin: number;
  avgLoss: number;
  bestTrade: number;
  worstTrade: number;
}

export interface PnlDataPoint {
  date: string;
  cumulative: number;
  daily: number;
}
