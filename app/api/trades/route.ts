import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { calculatePnl } from "@/lib/utils";
import type { Trade } from "@/types";

export async function POST(req: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const { exit_price, entry_price, quantity, direction, status, asset_type, account_type, ...rest } = body;

  let pnl = null;
  let pnl_percent = null;

  if (status === "closed" && exit_price) {
    const fakeTrade = { exit_price, entry_price, quantity, direction, asset_type } as Trade;
    const result = calculatePnl(fakeTrade);
    if (result) {
      pnl = result.pnl;
      pnl_percent = result.pnlPercent;
    }
  }

  const insert = {
    ...rest,
    exit_price, entry_price, quantity, direction, status, asset_type,
    account_type: account_type ?? null,
    user_id: user.id,
    pnl,
    pnl_percent,
  };

  const { data, error } = await supabase
    .from("trades")
    .insert(insert)
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json(data, { status: 201 });
}
