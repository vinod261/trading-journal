import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { TradeForm } from "@/components/trade-form";
import type { Trade, TradeCategory, ChecklistItem } from "@/types";

export default async function EditTradePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();

  const [{ data: trade }, { data: categories }, { data: checklistItems }] = await Promise.all([
    supabase.from("trades").select("*").eq("id", id).single(),
    supabase.from("trade_categories").select("*").order("value"),
    supabase.from("checklist_items").select("*").order("sort_order").order("label"),
  ]);

  if (!trade) notFound();

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Edit Trade</h1>
        <p className="text-muted-foreground mt-1">{trade.ticker} — {trade.direction}</p>
      </div>
      <TradeForm
        trade={trade as Trade}
        categories={(categories ?? []) as TradeCategory[]}
        checklistItems={(checklistItems ?? []) as ChecklistItem[]}
      />
    </div>
  );
}
