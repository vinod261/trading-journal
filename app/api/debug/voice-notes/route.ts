import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  // Trades with a voice note
  const { data: trades } = await supabase
    .from("trades")
    .select("id, ticker, entry_date, voice_note_url")
    .not("voice_note_url", "is", null)
    .order("entry_date", { ascending: false });

  // Check if the storage bucket exists and is accessible
  const { data: buckets, error: bucketError } = await supabase.storage.listBuckets();
  const bucket = buckets?.find((b) => b.name === "voice-notes");

  // List files in the bucket for this user
  const { data: files, error: filesError } = await supabase.storage
    .from("voice-notes")
    .list(user.id, { limit: 20 });

  return NextResponse.json({
    user_id: user.id,
    bucket: bucket
      ? { id: bucket.id, name: bucket.name, public: bucket.public }
      : { error: bucketError?.message ?? "voice-notes bucket not found" },
    files_in_storage: filesError
      ? { error: filesError.message }
      : (files ?? []).map((f) => ({ name: f.name, size: f.metadata?.size })),
    trades_with_voice_notes: (trades ?? []).map((t) => ({
      id: t.id,
      ticker: t.ticker,
      voice_note_url: t.voice_note_url,
      url_looks_valid: t.voice_note_url?.startsWith("https://"),
    })),
  });
}
