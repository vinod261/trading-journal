import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(req: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const formData = await req.formData();
  const file = formData.get("file") as File;
  const mimeType = (formData.get("mimeType") as string) || file?.type || "audio/webm";

  if (!file) return NextResponse.json({ error: "No file provided" }, { status: 400 });

  // Derive extension from mime type
  let ext = "webm";
  if (mimeType.includes("ogg")) ext = "ogg";
  else if (mimeType.includes("mp4") || mimeType.includes("aac")) ext = "mp4";

  const fileName = `${user.id}/${Date.now()}.${ext}`;

  const { data, error } = await supabase.storage
    .from("voice-notes")
    .upload(fileName, file, { contentType: mimeType });

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  const { data: { publicUrl } } = supabase.storage
    .from("voice-notes")
    .getPublicUrl(data.path);

  return NextResponse.json({ url: publicUrl, path: data.path });
}
