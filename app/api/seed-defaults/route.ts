import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

const DEFAULTS = {
  strategy: [
    "Momentum",
    "Breakout",
    "Mean Reversion",
    "Trend Following",
    "Scalping",
    "Swing Trading",
    "Day Trading",
    "Position Trading",
    "Gap and Go",
    "Options Selling",
    "VWAP Strategy",
    "News Catalyst",
  ],
  setup: [
    "Bull Flag",
    "Bear Flag",
    "Cup and Handle",
    "Double Bottom",
    "Double Top",
    "Head and Shoulders",
    "Inverse Head and Shoulders",
    "Ascending Triangle",
    "Descending Triangle",
    "Falling Wedge",
    "Rising Wedge",
    "VWAP Reclaim",
    "EMA Bounce",
    "Support / Resistance Breakout",
    "Opening Range Breakout",
  ],
  market_condition: [
    "Bullish Trend",
    "Bearish Trend",
    "Sideways / Ranging",
    "High Volatility",
    "Low Volatility",
    "Pre-Market",
    "After Hours",
    "News Driven",
    "Earnings Season",
    "Sector Rotation",
    "Risk-On",
    "Risk-Off",
  ],
};

const DEFAULT_CHECKLIST = [
  "Stop loss set",
  "Exit strategy defined",
  "Position size calculated",
  "Risk / reward checked (min 1:2)",
  "Account risk within limit (≤2%)",
  "News / earnings checked",
  "Support & resistance identified",
  "Entry trigger confirmed",
  "Trend direction aligned",
  "Liquidity / volume adequate",
];

export async function POST() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  // Seed categories
  const categoryRows = Object.entries(DEFAULTS).flatMap(([category_type, values]) =>
    values.map((value) => ({ user_id: user.id, category_type, value }))
  );
  const { error: catError } = await supabase
    .from("trade_categories")
    .upsert(categoryRows, { onConflict: "user_id,category_type,value", ignoreDuplicates: true });

  // Seed checklist items
  const checklistRows = DEFAULT_CHECKLIST.map((label, i) => ({
    user_id: user.id,
    label,
    sort_order: i,
  }));
  const { error: clError } = await supabase
    .from("checklist_items")
    .upsert(checklistRows, { onConflict: "user_id,label", ignoreDuplicates: true });

  if (catError || clError) {
    return NextResponse.json({ error: catError?.message ?? clError?.message }, { status: 400 });
  }

  return NextResponse.json({ success: true });
}
