import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { computeDashboardStats, buildPnlTimeSeries } from "@/lib/utils";
import { StatsCards } from "@/components/stats-cards";
import { PnlChart } from "@/components/pnl-chart";
import { RecentTrades } from "@/components/recent-trades";
import { DashboardFilters } from "@/components/dashboard-filters";
import type { Trade } from "@/types";

interface PageProps {
  searchParams: Promise<Record<string, string>>;
}

function periodToDate(period: string): string | null {
  const now = new Date();
  if (period === "7d") {
    now.setDate(now.getDate() - 7);
  } else if (period === "30d") {
    now.setDate(now.getDate() - 30);
  } else if (period === "90d") {
    now.setDate(now.getDate() - 90);
  } else if (period === "ytd") {
    now.setMonth(0, 1);
    now.setHours(0, 0, 0, 0);
  } else {
    return null;
  }
  return now.toISOString();
}

export default async function DashboardPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const { account_type, asset_type, status, direction, period } = params;

  const supabase = await createClient();
  let query = supabase.from("trades").select("*");

  if (account_type) query = query.eq("account_type", account_type);
  if (asset_type) query = query.eq("asset_type", asset_type);
  if (status) query = query.eq("status", status);
  if (direction) query = query.eq("direction", direction);
  if (period) {
    const since = periodToDate(period);
    if (since) query = query.gte("entry_date", since);
  }

  const { data: trades } = await query.order("entry_date", { ascending: false });

  const tradeList = (trades ?? []) as Trade[];
  const stats = computeDashboardStats(tradeList);
  const pnlSeries = buildPnlTimeSeries(tradeList);

  const activeFilters = Object.fromEntries(
    Object.entries({ account_type, asset_type, status, direction, period }).filter(([, v]) => !!v)
  ) as Record<string, string>;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground mt-1">Your trading performance at a glance</p>
        </div>
        <Suspense>
          <DashboardFilters active={activeFilters} />
        </Suspense>
      </div>

      {Object.keys(activeFilters).length > 0 && (
        <p className="text-xs text-muted-foreground">
          Showing {tradeList.length} trade{tradeList.length !== 1 ? "s" : ""} matching your filters
        </p>
      )}

      <StatsCards stats={stats} />
      <PnlChart data={pnlSeries} />
      <RecentTrades trades={tradeList.slice(0, 10)} />
    </div>
  );
}
