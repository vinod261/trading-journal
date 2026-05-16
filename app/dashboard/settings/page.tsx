import { createClient } from "@/lib/supabase/server";
import { CategoryManager } from "@/components/category-manager";
import { LoadDefaultsButton } from "@/components/load-defaults-button";
import type { TradeCategory, ChecklistItem } from "@/types";

export default async function SettingsPage() {
  const supabase = await createClient();
  const [{ data: categories }, { data: checklistItems }] = await Promise.all([
    supabase.from("trade_categories").select("*").order("category_type").order("value"),
    supabase.from("checklist_items").select("*").order("sort_order").order("label"),
  ]);

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
          <p className="text-muted-foreground mt-1">Manage your custom dropdown options and checklists</p>
        </div>
        <LoadDefaultsButton />
      </div>
      <CategoryManager
        categories={(categories ?? []) as TradeCategory[]}
        checklistItems={(checklistItems ?? []) as ChecklistItem[]}
      />
    </div>
  );
}
