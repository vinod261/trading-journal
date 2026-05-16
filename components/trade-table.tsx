"use client";

import { useState, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/utils";
import { accountLabel } from "@/lib/account-types";
import { toast } from "@/components/ui/toaster";
import type { Trade } from "@/types";
import {
  Pencil, Trash2, Mic, ChevronDown, ChevronUp,
  Play, Pause, FileText, CheckSquare, MessageSquare,
} from "lucide-react";

function VoicePlayer({ url }: { url: string }) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);

  function getAudio(): HTMLAudioElement {
    if (audioRef.current) return audioRef.current;
    const a = new Audio(url);
    a.onended = () => { setPlaying(false); setProgress(0); };
    a.ontimeupdate = () => setProgress(a.duration ? (a.currentTime / a.duration) * 100 : 0);
    a.onloadedmetadata = () => setDuration(a.duration);
    a.onerror = () => { setError(true); setPlaying(false); setLoading(false); };
    audioRef.current = a;
    return a;
  }

  async function toggle() {
    if (loading || error) return;
    if (playing) {
      audioRef.current?.pause();
      setPlaying(false);
    } else {
      setLoading(true);
      try {
        await getAudio().play();
        setPlaying(true);
      } catch {
        setError(true);
      } finally {
        setLoading(false);
      }
    }
  }

  function seek(e: React.MouseEvent<HTMLDivElement>) {
    if (!audioRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    audioRef.current.currentTime = ((e.clientX - rect.left) / rect.width) * audioRef.current.duration;
  }

  const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

  if (error) {
    return (
      <p className="text-xs text-destructive">Audio unavailable — re-record this note to fix it.</p>
    );
  }

  return (
    <div className="flex items-center gap-3 bg-muted/40 rounded-lg px-3 py-2">
      <button
        onClick={toggle}
        disabled={loading}
        className="h-8 w-8 flex items-center justify-center rounded-full bg-primary text-primary-foreground flex-shrink-0 hover:bg-primary/80 transition-colors disabled:opacity-50"
      >
        {loading ? (
          <span className="h-3 w-3 rounded-full border-2 border-primary-foreground border-t-transparent animate-spin" />
        ) : playing ? (
          <Pause className="h-3.5 w-3.5" />
        ) : (
          <Play className="h-3.5 w-3.5 ml-0.5" />
        )}
      </button>
      <div
        className="flex-1 h-1.5 bg-muted rounded-full cursor-pointer overflow-hidden"
        onClick={seek}
      >
        <div className="h-full bg-primary rounded-full transition-all" style={{ width: `${progress}%` }} />
      </div>
      <span className="text-xs text-muted-foreground tabular-nums flex-shrink-0">
        {duration ? fmt(duration) : "—"}
      </span>
    </div>
  );
}

function TradeDetail({ trade }: { trade: Trade }) {
  const hasNotes = trade.thoughts || trade.notes;
  const hasVoice = !!trade.voice_note_url;
  const checklist = trade.checklist ?? {};
  const checklistKeys = Object.keys(checklist);

  if (!hasNotes && !hasVoice && checklistKeys.length === 0 && !trade.strategy && !trade.setup && !trade.market_condition) {
    return (
      <p className="text-sm text-muted-foreground italic">No notes recorded for this trade.</p>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {/* Left column */}
      <div className="space-y-3">
        {(trade.account_type || trade.strategy || trade.setup || trade.market_condition) && (
          <div className="flex flex-wrap gap-2">
            {trade.account_type && <Badge variant="outline">Account: {accountLabel(trade.account_type, "label")}</Badge>}
            {trade.strategy && <Badge variant="secondary">Strategy: {trade.strategy}</Badge>}
            {trade.setup && <Badge variant="secondary">Setup: {trade.setup}</Badge>}
            {trade.market_condition && <Badge variant="secondary">Market: {trade.market_condition}</Badge>}
          </div>
        )}

        {trade.thoughts && (
          <div>
            <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground mb-1">
              <MessageSquare className="h-3.5 w-3.5" />
              Pre-trade Thoughts
            </div>
            <p className="text-sm leading-relaxed bg-muted/30 rounded-md px-3 py-2">{trade.thoughts}</p>
          </div>
        )}

        {trade.notes && (
          <div>
            <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground mb-1">
              <FileText className="h-3.5 w-3.5" />
              Trade Notes
            </div>
            <p className="text-sm leading-relaxed bg-muted/30 rounded-md px-3 py-2">{trade.notes}</p>
          </div>
        )}

        {hasVoice && (
          <div>
            <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground mb-1">
              <Mic className="h-3.5 w-3.5" />
              Voice Note
            </div>
            <VoicePlayer url={trade.voice_note_url!} />
          </div>
        )}
      </div>

      {/* Right column — checklist */}
      {checklistKeys.length > 0 && (
        <div>
          <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground mb-2">
            <CheckSquare className="h-3.5 w-3.5" />
            Pre-Trade Checklist ({checklistKeys.filter((k) => checklist[k]).length}/{checklistKeys.length})
          </div>
          <div className="space-y-1">
            {checklistKeys.map((label) => (
              <div key={label} className="flex items-center gap-2 text-sm">
                <span className={`h-4 w-4 rounded flex items-center justify-center flex-shrink-0 text-xs ${
                  checklist[label] ? "bg-primary/20 text-primary" : "border border-muted-foreground/30"
                }`}>
                  {checklist[label] ? "✓" : ""}
                </span>
                <span className={checklist[label] ? "text-muted-foreground line-through" : ""}>
                  {label}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export function TradeTable({ trades }: { trades: Trade[] }) {
  const router = useRouter();
  const [expanded, setExpanded] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);

  async function deleteTrade(id: string) {
    setDeleting(id);
    const res = await fetch(`/api/trades/${id}`, { method: "DELETE" });
    if (res.ok) {
      toast({ title: "Trade deleted" });
      router.refresh();
    } else {
      toast({ title: "Error deleting trade", variant: "destructive" });
    }
    setDeleting(null);
  }

  function toggleExpand(id: string) {
    setExpanded((prev) => (prev === id ? null : id));
  }

  if (trades.length === 0) {
    return (
      <div className="text-center py-16 text-muted-foreground">
        <p>No trades logged yet.</p>
        <Link href="/dashboard/trades/new" className="text-primary hover:underline mt-2 inline-block">
          Log your first trade →
        </Link>
      </div>
    );
  }

  return (
    <>
      {/* ── Mobile card list ── */}
      <div className="md:hidden space-y-3">
        {trades.map((trade) => {
          const isOpen = expanded === trade.id;
          const hasDetails = trade.thoughts || trade.notes || trade.voice_note_url ||
            (trade.checklist && Object.keys(trade.checklist).length > 0) ||
            trade.strategy || trade.setup || trade.market_condition;

          return (
            <div key={trade.id} className="rounded-lg border bg-card overflow-hidden">
              {/* Card header row */}
              <div
                className={`flex items-center justify-between px-4 py-3 ${hasDetails ? "cursor-pointer" : ""}`}
                onClick={() => hasDetails && toggleExpand(trade.id)}
              >
                <div className="flex items-center gap-2">
                  {hasDetails && (
                    isOpen ? <ChevronUp className="h-4 w-4 text-muted-foreground" /> : <ChevronDown className="h-4 w-4 text-muted-foreground" />
                  )}
                  <span className="font-bold text-base">{trade.ticker}</span>
                  {trade.voice_note_url && <Mic className="h-3 w-3 text-primary" />}
                  {trade.notes && <FileText className="h-3 w-3 text-muted-foreground" />}
                </div>
                <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                  <Button variant="ghost" size="icon" asChild>
                    <Link href={`/dashboard/trades/${trade.id}/edit`}><Pencil className="h-4 w-4" /></Link>
                  </Button>
                  <Button variant="ghost" size="icon" className="text-destructive" onClick={() => deleteTrade(trade.id)} disabled={deleting === trade.id}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              {/* Card body */}
              <div className="px-4 pb-3 space-y-2">
                <div className="flex flex-wrap gap-1.5">
                  <Badge variant={trade.direction === "long" ? "profit" : "loss"}>{trade.direction}</Badge>
                  <Badge variant={trade.status === "open" ? "open" : (trade.pnl ?? 0) >= 0 ? "profit" : "loss"}>{trade.status}</Badge>
                  <Badge variant="secondary">{trade.asset_type}</Badge>
                  {trade.account_type && <Badge variant="outline" className="text-xs">{accountLabel(trade.account_type, "short")}</Badge>}
                </div>
                <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
                  <div className="text-muted-foreground">Entry</div>
                  <div className="text-right">{formatCurrency(trade.entry_price)}</div>
                  <div className="text-muted-foreground">Exit</div>
                  <div className="text-right">{trade.exit_price ? formatCurrency(trade.exit_price) : "—"}</div>
                  <div className="text-muted-foreground">Qty</div>
                  <div className="text-right">{trade.quantity}</div>
                  <div className="text-muted-foreground">P&L</div>
                  <div className={`text-right font-semibold ${trade.pnl !== null ? (trade.pnl >= 0 ? "text-green-400" : "text-red-400") : ""}`}>
                    {trade.pnl !== null ? formatCurrency(trade.pnl) : "—"}
                  </div>
                  {trade.pnl_percent !== null && (
                    <>
                      <div className="text-muted-foreground">P&L %</div>
                      <div className={`text-right ${trade.pnl_percent >= 0 ? "text-green-400" : "text-red-400"}`}>
                        {trade.pnl_percent >= 0 ? "+" : ""}{trade.pnl_percent.toFixed(2)}%
                      </div>
                    </>
                  )}
                </div>
              </div>

              {/* Expanded detail */}
              {isOpen && (
                <div className="border-t bg-accent/10 px-4 py-4">
                  <TradeDetail trade={trade} />
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* ── Desktop table ── */}
      <div className="hidden md:block rounded-lg border overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-muted/30 text-muted-foreground">
              <th className="w-8 px-2 py-3" />
              <th className="text-left px-4 py-3 font-medium">Ticker</th>
              <th className="text-left px-4 py-3 font-medium">Account</th>
              <th className="text-left px-4 py-3 font-medium">Type</th>
              <th className="text-left px-4 py-3 font-medium">Direction</th>
              <th className="text-left px-4 py-3 font-medium">Status</th>
              <th className="text-right px-4 py-3 font-medium">Entry</th>
              <th className="text-right px-4 py-3 font-medium">Exit</th>
              <th className="text-right px-4 py-3 font-medium">Qty</th>
              <th className="text-right px-4 py-3 font-medium">P&L</th>
              <th className="text-right px-4 py-3 font-medium">P&L %</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {trades.map((trade) => {
              const isOpen = expanded === trade.id;
              const hasDetails = trade.thoughts || trade.notes || trade.voice_note_url ||
                (trade.checklist && Object.keys(trade.checklist).length > 0) ||
                trade.strategy || trade.setup || trade.market_condition;

              return (
                <>
                  <tr
                    key={trade.id}
                    className={`border-b transition-colors ${isOpen ? "bg-accent/20" : "hover:bg-accent/30"} ${hasDetails ? "cursor-pointer" : ""}`}
                    onClick={() => hasDetails && toggleExpand(trade.id)}
                  >
                    <td className="pl-3 py-3">
                      {hasDetails && (
                        <span className="text-muted-foreground">
                          {isOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 font-semibold">
                      <div className="flex items-center gap-1.5">
                        {trade.ticker}
                        {trade.voice_note_url && <Mic className="h-3 w-3 text-primary" />}
                        {trade.notes && <FileText className="h-3 w-3 text-muted-foreground" />}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant="outline" className="text-xs whitespace-nowrap">{accountLabel(trade.account_type, "short")}</Badge>
                    </td>
                    <td className="px-4 py-3"><Badge variant="secondary">{trade.asset_type}</Badge></td>
                    <td className="px-4 py-3">
                      <Badge variant={trade.direction === "long" ? "profit" : "loss"}>{trade.direction}</Badge>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={trade.status === "open" ? "open" : (trade.pnl ?? 0) >= 0 ? "profit" : "loss"}>{trade.status}</Badge>
                    </td>
                    <td className="px-4 py-3 text-right">{formatCurrency(trade.entry_price)}</td>
                    <td className="px-4 py-3 text-right">{trade.exit_price ? formatCurrency(trade.exit_price) : "—"}</td>
                    <td className="px-4 py-3 text-right">{trade.quantity}</td>
                    <td className="px-4 py-3 text-right">
                      {trade.pnl !== null ? (
                        <span className={trade.pnl >= 0 ? "text-green-400 font-semibold" : "text-red-400 font-semibold"}>
                          {formatCurrency(trade.pnl)}
                        </span>
                      ) : "—"}
                    </td>
                    <td className="px-4 py-3 text-right">
                      {trade.pnl_percent !== null ? (
                        <span className={trade.pnl_percent >= 0 ? "text-green-400" : "text-red-400"}>
                          {trade.pnl_percent >= 0 ? "+" : ""}{trade.pnl_percent.toFixed(2)}%
                        </span>
                      ) : "—"}
                    </td>
                    <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                      <div className="flex justify-end gap-1">
                        <Button variant="ghost" size="icon" asChild>
                          <Link href={`/dashboard/trades/${trade.id}/edit`}><Pencil className="h-4 w-4" /></Link>
                        </Button>
                        <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive" onClick={() => deleteTrade(trade.id)} disabled={deleting === trade.id}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                  {isOpen && (
                    <tr key={`${trade.id}-detail`} className="bg-accent/10 border-b">
                      <td colSpan={12} className="px-6 py-4">
                        <TradeDetail trade={trade} />
                      </td>
                    </tr>
                  )}
                </>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}
