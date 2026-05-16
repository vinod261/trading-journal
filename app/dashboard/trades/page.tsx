import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { Button } from "@/components/ui/button";
import { TradeTable } from "@/components/trade-table";
import { Plus } from "lucide-react";
import type { Trade } from "@/types";

export default async function TradesPage() {
  const supabase = await createClient();
  const { data: trades } = await supabase
    .from("trades")
    .select("*")
    .order("entry_date", { ascending: false });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Trades</h1>
          <p className="text-muted-foreground mt-1">All your trade history</p>
        </div>
        <Button asChild>
          <Link href="/dashboard/trades/new">
            <Plus className="h-4 w-4 mr-2" />
            Log Trade
          </Link>
        </Button>
      </div>
      <TradeTable trades={(trades ?? []) as Trade[]} />
    </div>
  );
}
