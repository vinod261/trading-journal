"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { toast } from "@/components/ui/toaster";
import { Plus, X } from "lucide-react";
import type { TradeCategory, ChecklistItem } from "@/types";

const CATEGORY_TYPES: Array<{ type: TradeCategory["category_type"]; label: string }> = [
  { type: "strategy", label: "Strategies" },
  { type: "setup", label: "Setups" },
  { type: "market_condition", label: "Market Conditions" },
];

interface Props {
  categories: TradeCategory[];
  checklistItems: ChecklistItem[];
}

export function CategoryManager({ categories, checklistItems }: Props) {
  const router = useRouter();
  const [newValues, setNewValues] = useState<Record<string, string>>({
    strategy: "",
    setup: "",
    market_condition: "",
    checklist: "",
  });
  const [adding, setAdding] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);

  async function addCategory(type: TradeCategory["category_type"]) {
    const value = newValues[type].trim();
    if (!value) return;
    setAdding(type);
    const res = await fetch("/api/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ category_type: type, value }),
    });
    if (res.ok) {
      setNewValues((v) => ({ ...v, [type]: "" }));
      toast({ title: "Added" });
      router.refresh();
    } else {
      const data = await res.json();
      toast({ title: "Error", description: data.error, variant: "destructive" });
    }
    setAdding(null);
  }

  async function deleteCategory(id: string) {
    setDeleting(id);
    const res = await fetch(`/api/categories/${id}`, { method: "DELETE" });
    if (res.ok) { toast({ title: "Removed" }); router.refresh(); }
    else toast({ title: "Error removing", variant: "destructive" });
    setDeleting(null);
  }

  async function addChecklistItem() {
    const label = newValues.checklist.trim();
    if (!label) return;
    setAdding("checklist");
    const res = await fetch("/api/checklist-items", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ label }),
    });
    if (res.ok) {
      setNewValues((v) => ({ ...v, checklist: "" }));
      toast({ title: "Checklist item added" });
      router.refresh();
    } else {
      const data = await res.json();
      toast({ title: "Error", description: data.error, variant: "destructive" });
    }
    setAdding(null);
  }

  async function deleteChecklistItem(id: string) {
    setDeleting(id);
    const res = await fetch(`/api/checklist-items/${id}`, { method: "DELETE" });
    if (res.ok) { toast({ title: "Removed" }); router.refresh(); }
    else toast({ title: "Error removing", variant: "destructive" });
    setDeleting(null);
  }

  return (
    <div className="space-y-4">
      {CATEGORY_TYPES.map(({ type, label }) => {
        const items = categories.filter((c) => c.category_type === type);
        return (
          <Card key={type}>
            <CardHeader><CardTitle className="text-base">{label}</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              <div className="flex flex-wrap gap-2">
                {items.length === 0 && (
                  <span className="text-sm text-muted-foreground">None yet — click &quot;Load Defaults&quot; or add your own</span>
                )}
                {items.map((item) => (
                  <Badge key={item.id} variant="secondary" className="flex items-center gap-1 pr-1">
                    {item.value}
                    <button
                      onClick={() => deleteCategory(item.id)}
                      disabled={deleting === item.id}
                      className="ml-1 rounded-full hover:bg-muted p-0.5"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                ))}
              </div>
              <div className="flex gap-2">
                <Input
                  placeholder={`Add ${label.slice(0, -1).toLowerCase()}...`}
                  value={newValues[type]}
                  onChange={(e) => setNewValues((v) => ({ ...v, [type]: e.target.value }))}
                  onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addCategory(type))}
                />
                <Button
                  type="button"
                  size="sm"
                  onClick={() => addCategory(type)}
                  disabled={adding === type || !newValues[type].trim()}
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        );
      })}

      {/* Pre-trade Checklist */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Pre-Trade Checklist</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-xs text-muted-foreground">
            These items appear as checkboxes on every trade entry form.
          </p>
          <div className="space-y-1">
            {checklistItems.length === 0 && (
              <span className="text-sm text-muted-foreground">None yet — click &quot;Load Defaults&quot; or add your own</span>
            )}
            {checklistItems.map((item, i) => (
              <div key={item.id} className="flex items-center justify-between py-1.5 px-2 rounded-md hover:bg-accent/30">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground w-5">{i + 1}.</span>
                  <span className="text-sm">{item.label}</span>
                </div>
                <button
                  onClick={() => deleteChecklistItem(item.id)}
                  disabled={deleting === item.id}
                  className="text-muted-foreground hover:text-destructive p-1 rounded"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
          <div className="flex gap-2">
            <Input
              placeholder="Add checklist item..."
              value={newValues.checklist}
              onChange={(e) => setNewValues((v) => ({ ...v, checklist: e.target.value }))}
              onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addChecklistItem())}
            />
            <Button
              type="button"
              size="sm"
              onClick={addChecklistItem}
              disabled={adding === "checklist" || !newValues.checklist.trim()}
            >
              <Plus className="h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
