import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/utils";
import type { Trade } from "@/types";
import { ArrowRight } from "lucide-react";

export function RecentTrades({ trades }: { trades: Trade[] }) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Recent Trades</CardTitle>
        <Button variant="ghost" size="sm" asChild>
          <Link href="/dashboard/trades">
            View all <ArrowRight className="h-4 w-4 ml-1" />
          </Link>
        </Button>
      </CardHeader>
      <CardContent>
        {trades.length === 0 ? (
          <p className="text-muted-foreground text-sm text-center py-8">
            No trades yet.{" "}
            <Link href="/dashboard/trades/new" className="text-primary hover:underline">
              Log your first trade
            </Link>
          </p>
        ) : (
          <div className="space-y-2">
            {trades.map((trade) => (
              <Link
                key={trade.id}
                href={`/dashboard/trades/${trade.id}/edit`}
                className="flex items-center justify-between p-3 rounded-lg hover:bg-accent transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div>
                    <span className="font-semibold">{trade.ticker}</span>
                    <span className="text-muted-foreground text-xs ml-2">{trade.asset_type}</span>
                  </div>
                  <Badge variant={trade.direction === "long" ? "profit" : "loss"}>
                    {trade.direction}
                  </Badge>
                  <Badge variant={trade.status === "open" ? "open" : trade.pnl !== null && trade.pnl >= 0 ? "profit" : "loss"}>
                    {trade.status}
                  </Badge>
                </div>
                <div className="text-right">
                  {trade.pnl !== null ? (
                    <span className={`font-semibold ${trade.pnl >= 0 ? "text-green-400" : "text-red-400"}`}>
                      {formatCurrency(trade.pnl)}
                    </span>
                  ) : (
                    <span className="text-muted-foreground text-sm">open</span>
                  )}
                </div>
              </Link>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
