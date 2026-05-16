import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency, formatPercent } from "@/lib/utils";
import type { DashboardStats } from "@/types";
import { TrendingUp, TrendingDown, Activity, Target, Trophy, AlertTriangle } from "lucide-react";

export function StatsCards({ stats }: { stats: DashboardStats }) {
  const cards = [
    {
      title: "Total P&L",
      value: formatCurrency(stats.totalPnl),
      icon: stats.totalPnl >= 0 ? TrendingUp : TrendingDown,
      color: stats.totalPnl >= 0 ? "text-green-400" : "text-red-400",
      sub: `${stats.closedTrades} closed trades`,
    },
    {
      title: "Win Rate",
      value: `${stats.winRate.toFixed(1)}%`,
      icon: Target,
      color: stats.winRate >= 50 ? "text-green-400" : "text-red-400",
      sub: `${stats.totalTrades} total trades`,
    },
    {
      title: "Avg Win",
      value: formatCurrency(stats.avgWin),
      icon: Trophy,
      color: "text-green-400",
      sub: "per winning trade",
    },
    {
      title: "Avg Loss",
      value: formatCurrency(stats.avgLoss),
      icon: AlertTriangle,
      color: "text-red-400",
      sub: "per losing trade",
    },
    {
      title: "Best Trade",
      value: formatCurrency(stats.bestTrade),
      icon: TrendingUp,
      color: "text-green-400",
      sub: "largest single win",
    },
    {
      title: "Open Trades",
      value: String(stats.openTrades),
      icon: Activity,
      color: "text-blue-400",
      sub: "currently active",
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
      {cards.map((card) => (
        <Card key={card.title}>
          <CardHeader className="pb-2 pt-4 px-4">
            <div className="flex items-center justify-between">
              <CardTitle className="text-xs font-medium text-muted-foreground">{card.title}</CardTitle>
              <card.icon className={`h-4 w-4 ${card.color}`} />
            </div>
          </CardHeader>
          <CardContent className="px-4 pb-4">
            <div className={`text-xl font-bold ${card.color}`}>{card.value}</div>
            <p className="text-xs text-muted-foreground mt-1">{card.sub}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
