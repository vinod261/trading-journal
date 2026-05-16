import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { calculatePnl } from "@/lib/utils";
import type { Trade } from "@/types";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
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

  const update = {
    ...rest,
    exit_price, entry_price, quantity, direction, status, asset_type,
    account_type: account_type ?? null,
    pnl,
    pnl_percent,
  };

  const { data, error } = await supabase
    .from("trades")
    .update(update)
    .eq("id", id)
    .eq("user_id", user.id)
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json(data);
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { error } = await supabase
    .from("trades")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ success: true });
}
