import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { Trade, DashboardStats, PnlDataPoint } from "@/types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

export function formatPercent(value: number): string {
  return `${value >= 0 ? "+" : ""}${value.toFixed(2)}%`;
}

export function calculatePnl(trade: Trade): { pnl: number; pnlPercent: number } | null {
  if (!trade.exit_price) return null;
  const directionMult = trade.direction === "long" ? 1 : -1;
  const contractMult = trade.asset_type === "option" ? 100 : 1;
  const pnl = directionMult * (trade.exit_price - trade.entry_price) * trade.quantity * contractMult;
  const pnlPercent = directionMult * ((trade.exit_price - trade.entry_price) / trade.entry_price) * 100;
  return { pnl, pnlPercent };
}

export function computeDashboardStats(trades: Trade[]): DashboardStats {
  const closed = trades.filter((t) => t.status === "closed" && t.pnl !== null);
  const winners = closed.filter((t) => (t.pnl ?? 0) > 0);
  const losers = closed.filter((t) => (t.pnl ?? 0) < 0);
  const totalPnl = closed.reduce((sum, t) => sum + (t.pnl ?? 0), 0);
  const avgWin = winners.length
    ? winners.reduce((s, t) => s + (t.pnl ?? 0), 0) / winners.length
    : 0;
  const avgLoss = losers.length
    ? losers.reduce((s, t) => s + (t.pnl ?? 0), 0) / losers.length
    : 0;
  const pnls = closed.map((t) => t.pnl ?? 0);

  return {
    totalTrades: trades.length,
    openTrades: trades.filter((t) => t.status === "open").length,
    closedTrades: closed.length,
    totalPnl,
    winRate: closed.length ? (winners.length / closed.length) * 100 : 0,
    avgWin,
    avgLoss,
    bestTrade: pnls.length ? Math.max(...pnls) : 0,
    worstTrade: pnls.length ? Math.min(...pnls) : 0,
  };
}

export function buildPnlTimeSeries(trades: Trade[]): PnlDataPoint[] {
  const closed = trades
    .filter((t) => t.status === "closed" && t.exit_date && t.pnl !== null)
    .sort((a, b) => new Date(a.exit_date!).getTime() - new Date(b.exit_date!).getTime());

  const byDate: Record<string, number> = {};
  for (const t of closed) {
    const d = t.exit_date!.slice(0, 10);
    byDate[d] = (byDate[d] ?? 0) + (t.pnl ?? 0);
  }

  let cumulative = 0;
  return Object.entries(byDate).map(([date, daily]) => {
    cumulative += daily;
    return { date, daily, cumulative };
  });
}
