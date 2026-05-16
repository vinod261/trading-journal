import { createClient } from "@/lib/supabase/server";
import { TradeForm } from "@/components/trade-form";
import type { TradeCategory, ChecklistItem } from "@/types";

export default async function NewTradePage() {
  const supabase = await createClient();
  const [{ data: categories }, { data: checklistItems }] = await Promise.all([
    supabase.from("trade_categories").select("*").order("value"),
    supabase.from("checklist_items").select("*").order("sort_order").order("label"),
  ]);

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Log Trade</h1>
        <p className="text-muted-foreground mt-1">Record a new trade</p>
      </div>
      <TradeForm
        categories={(categories ?? []) as TradeCategory[]}
        checklistItems={(checklistItems ?? []) as ChecklistItem[]}
      />
    </div>
  );
}
