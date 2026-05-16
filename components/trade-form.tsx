"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { VoiceRecorder } from "@/components/voice-recorder";
import { toast } from "@/components/ui/toaster";
import { ACCOUNT_TYPES } from "@/lib/account-types";
import type { Trade, TradeCategory, ChecklistItem } from "@/types";

interface TradeFormProps {
  trade?: Trade;
  categories: TradeCategory[];
  checklistItems: ChecklistItem[];
}

export function TradeForm({ trade, categories, checklistItems }: TradeFormProps) {
  const router = useRouter();
  const isEdit = !!trade;

  const [form, setForm] = useState({
    ticker: trade?.ticker ?? "",
    asset_type: trade?.asset_type ?? "stock",
    account_type: trade?.account_type ?? "",
    direction: trade?.direction ?? "long",
    status: trade?.status ?? "open",
    quantity: trade?.quantity ? String(trade.quantity) : "",
    entry_price: trade?.entry_price ? String(trade.entry_price) : "",
    exit_price: trade?.exit_price ? String(trade.exit_price) : "",
    entry_date: trade?.entry_date ? trade.entry_date.slice(0, 16) : new Date().toISOString().slice(0, 16),
    exit_date: trade?.exit_date ? trade.exit_date.slice(0, 16) : "",
    strategy: trade?.strategy ?? "",
    setup: trade?.setup ?? "",
    market_condition: trade?.market_condition ?? "",
    notes: trade?.notes ?? "",
    thoughts: trade?.thoughts ?? "",
    voice_note_url: trade?.voice_note_url ?? "",
  });

  const [checklist, setChecklist] = useState<Record<string, boolean>>(
    trade?.checklist ?? {}
  );
  const [saving, setSaving] = useState(false);

  const strategies = categories.filter((c) => c.category_type === "strategy");
  const setups = categories.filter((c) => c.category_type === "setup");
  const conditions = categories.filter((c) => c.category_type === "market_condition");

  function toggleCheck(label: string) {
    setChecklist((prev) => ({ ...prev, [label]: !prev[label] }));
  }

  function set(key: string, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);

    const payload = {
      ticker: form.ticker.toUpperCase(),
      asset_type: form.asset_type,
      account_type: form.account_type || null,
      direction: form.direction,
      status: form.status,
      quantity: parseFloat(form.quantity),
      entry_price: parseFloat(form.entry_price),
      exit_price: form.exit_price ? parseFloat(form.exit_price) : null,
      entry_date: form.entry_date,
      exit_date: form.exit_date || null,
      strategy: form.strategy || null,
      setup: form.setup || null,
      market_condition: form.market_condition || null,
      notes: form.notes || null,
      thoughts: form.thoughts || null,
      voice_note_url: form.voice_note_url || null,
      checklist: Object.keys(checklist).length > 0 ? checklist : null,
    };

    const url = isEdit ? `/api/trades/${trade!.id}` : "/api/trades";
    const method = isEdit ? "PATCH" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (res.ok) {
      toast({ title: isEdit ? "Trade updated" : "Trade logged" });
      router.push("/dashboard/trades");
      router.refresh();
    } else {
      const data = await res.json();
      toast({ title: "Error", description: data.error, variant: "destructive" });
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Core trade details */}
      <Card>
        <CardHeader><CardTitle>Trade Details</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="ticker">Ticker Symbol *</Label>
              <Input
                id="ticker"
                placeholder="AAPL, BTC, SPY..."
                value={form.ticker}
                onChange={(e) => set("ticker", e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label>Asset Type *</Label>
              <Select value={form.asset_type} onValueChange={(v) => set("asset_type", v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="stock">Stock / Equity</SelectItem>
                  <SelectItem value="option">Option</SelectItem>
                  <SelectItem value="crypto">Crypto</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Account *</Label>
              <Select value={form.account_type || "__none__"} onValueChange={(v) => set("account_type", v === "__none__" ? "" : v)}>
                <SelectTrigger><SelectValue placeholder="Select account..." /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="__none__">Select account...</SelectItem>
                  {ACCOUNT_TYPES.map((a) => (
                    <SelectItem key={a.value} value={a.value}>{a.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Direction *</Label>
              <Select value={form.direction} onValueChange={(v) => set("direction", v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="long">Long (Buy)</SelectItem>
                  <SelectItem value="short">Short (Sell)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Status *</Label>
              <Select value={form.status} onValueChange={(v) => set("status", v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="open">Open</SelectItem>
                  <SelectItem value="closed">Closed</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="quantity">Quantity *</Label>
              <Input
                id="quantity"
                type="number"
                step="any"
                placeholder="100"
                value={form.quantity}
                onChange={(e) => set("quantity", e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="entry_price">Entry Price *</Label>
              <Input
                id="entry_price"
                type="number"
                step="any"
                placeholder="0.00"
                value={form.entry_price}
                onChange={(e) => set("entry_price", e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="exit_price">Exit Price</Label>
              <Input
                id="exit_price"
                type="number"
                step="any"
                placeholder="0.00"
                value={form.exit_price}
                onChange={(e) => set("exit_price", e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="entry_date">Entry Date *</Label>
              <Input
                id="entry_date"
                type="datetime-local"
                value={form.entry_date}
                onChange={(e) => set("entry_date", e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="exit_date">Exit Date</Label>
              <Input
                id="exit_date"
                type="datetime-local"
                value={form.exit_date}
                onChange={(e) => set("exit_date", e.target.value)}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Strategy & Setup */}
      <Card>
        <CardHeader><CardTitle>Strategy & Setup</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label>Strategy</Label>
              <Select value={form.strategy || "__none__"} onValueChange={(v) => set("strategy", v === "__none__" ? "" : v)}>
                <SelectTrigger><SelectValue placeholder="Select..." /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="__none__">None</SelectItem>
                  {strategies.map((s) => (
                    <SelectItem key={s.id} value={s.value}>{s.value}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Setup</Label>
              <Select value={form.setup || "__none__"} onValueChange={(v) => set("setup", v === "__none__" ? "" : v)}>
                <SelectTrigger><SelectValue placeholder="Select..." /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="__none__">None</SelectItem>
                  {setups.map((s) => (
                    <SelectItem key={s.id} value={s.value}>{s.value}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Market Condition</Label>
              <Select value={form.market_condition || "__none__"} onValueChange={(v) => set("market_condition", v === "__none__" ? "" : v)}>
                <SelectTrigger><SelectValue placeholder="Select..." /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="__none__">None</SelectItem>
                  {conditions.map((c) => (
                    <SelectItem key={c.id} value={c.value}>{c.value}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <p className="text-xs text-muted-foreground">
            Manage your custom options in{" "}
            <a href="/dashboard/settings" className="text-primary hover:underline">Settings</a>
          </p>
        </CardContent>
      </Card>

      {/* Pre-trade Checklist */}
      {checklistItems.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Pre-Trade Checklist</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {checklistItems.map((item) => {
                const checked = !!checklist[item.label];
                return (
                  <label
                    key={item.id}
                    className="flex items-center gap-3 p-2 rounded-md cursor-pointer hover:bg-accent/30 transition-colors"
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleCheck(item.label)}
                      className="h-4 w-4 rounded border-input accent-primary cursor-pointer"
                    />
                    <span className={`text-sm ${checked ? "line-through text-muted-foreground" : ""}`}>
                      {item.label}
                    </span>
                  </label>
                );
              })}
            </div>
            <p className="text-xs text-muted-foreground mt-3">
              {Object.values(checklist).filter(Boolean).length} / {checklistItems.length} checked
            </p>
          </CardContent>
        </Card>
      )}

      {/* Notes & Thoughts */}
      <Card>
        <CardHeader><CardTitle>Notes & Thoughts</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="thoughts">Pre-trade Thoughts / Thesis</Label>
            <Textarea
              id="thoughts"
              placeholder="Why did you take this trade? What was your thesis?"
              rows={3}
              value={form.thoughts}
              onChange={(e) => set("thoughts", e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="notes">Trade Notes</Label>
            <Textarea
              id="notes"
              placeholder="Post-trade review, what went well, what didn't..."
              rows={3}
              value={form.notes}
              onChange={(e) => set("notes", e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label>Voice Note</Label>
            <VoiceRecorder
              existingUrl={form.voice_note_url || null}
              onUpload={(url) => set("voice_note_url", url)}
              onRemove={() => set("voice_note_url", "")}
            />
          </div>
        </CardContent>
      </Card>

      <div className="flex gap-3 justify-end">
        <Button type="button" variant="outline" onClick={() => router.back()}>
          Cancel
        </Button>
        <Button type="submit" disabled={saving}>
          {saving ? (isEdit ? "Saving..." : "Logging...") : (isEdit ? "Save Changes" : "Log Trade")}
        </Button>
      </div>
    </form>
  );
}
