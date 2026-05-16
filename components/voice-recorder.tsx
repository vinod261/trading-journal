"use client";

import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Mic, Square, Play, Pause, Trash2, Upload, AlertCircle } from "lucide-react";

function getSupportedMimeType(): string {
  const candidates = [
    "audio/webm;codecs=opus",
    "audio/webm",
    "audio/ogg;codecs=opus",
    "audio/ogg",
    "audio/mp4",
    "audio/aac",
  ];
  if (typeof MediaRecorder === "undefined") return "";
  for (const type of candidates) {
    if (MediaRecorder.isTypeSupported(type)) return type;
  }
  return ""; // let the browser pick
}

function mimeToExtension(mime: string): string {
  if (mime.includes("ogg")) return "ogg";
  if (mime.includes("mp4") || mime.includes("aac")) return "mp4";
  return "webm";
}

interface VoiceRecorderProps {
  existingUrl?: string | null;
  onUpload: (url: string) => void;
  onRemove: () => void;
}

export function VoiceRecorder({ existingUrl, onUpload, onRemove }: VoiceRecorderProps) {
  const [recording, setRecording] = useState(false);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [blobUrl, setBlobUrl] = useState<string | null>(null);
  const [mimeType, setMimeType] = useState("");
  const [hasSaved, setHasSaved] = useState(!!existingUrl);
  const [playing, setPlaying] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [seconds, setSeconds] = useState(0);

  const mediaRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => () => { if (timerRef.current) clearInterval(timerRef.current); }, []);

  async function startRecording() {
    setUploadError(null);
    if (typeof MediaRecorder === "undefined") {
      setUploadError("Your browser does not support audio recording. Try Chrome or Firefox.");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mime = getSupportedMimeType();
      const mr = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream);
      const actualMime = mr.mimeType || mime;
      chunksRef.current = [];
      mr.ondataavailable = (e) => { if (e.data.size > 0) chunksRef.current.push(e.data); };
      mr.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: actualMime });
        setMimeType(actualMime);
        setAudioBlob(blob);
        setBlobUrl(URL.createObjectURL(blob));
        setHasSaved(false);
        stream.getTracks().forEach((t) => t.stop());
      };
      mr.start(100); // collect data every 100ms so chunks aren't empty
      mediaRef.current = mr;
      setRecording(true);
      setSeconds(0);
      timerRef.current = setInterval(() => setSeconds((s) => s + 1), 1000);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      setUploadError(`Microphone error: ${msg}`);
    }
  }

  function stopRecording() {
    mediaRef.current?.stop();
    setRecording(false);
    if (timerRef.current) clearInterval(timerRef.current);
  }

  function togglePlayback() {
    if (!blobUrl) return;
    if (!audioRef.current) {
      audioRef.current = new Audio(blobUrl);
      audioRef.current.onended = () => setPlaying(false);
      audioRef.current.onerror = () => setUploadError("Preview failed — your browser may not support this audio format.");
    }
    if (playing) {
      audioRef.current.pause();
      setPlaying(false);
    } else {
      audioRef.current.play().catch((e) => setUploadError(`Preview error: ${e.message}`));
      setPlaying(true);
    }
  }

  async function uploadAudio() {
    if (!audioBlob) return;
    setUploading(true);
    setUploadError(null);
    try {
      const ext = mimeToExtension(mimeType);
      const fd = new FormData();
      fd.append("file", audioBlob, `voice-note.${ext}`);
      fd.append("mimeType", mimeType || "audio/webm");
      const res = await fetch("/api/voice-notes", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        setUploadError(`Upload failed: ${data.error ?? res.status}`);
        return;
      }
      if (!data.url) {
        setUploadError("No URL returned — check Supabase Storage bucket exists and is public.");
        return;
      }
      setHasSaved(true);
      setAudioBlob(null);
      setBlobUrl(null);
      audioRef.current = null;
      onUpload(data.url);
    } catch (err: unknown) {
      setUploadError(`Network error: ${err instanceof Error ? err.message : String(err)}`);
    } finally {
      setUploading(false);
    }
  }

  function removeNote() {
    setAudioBlob(null);
    setBlobUrl(null);
    setHasSaved(false);
    setPlaying(false);
    setUploadError(null);
    audioRef.current = null;
    onRemove();
  }

  const fmtTime = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2 flex-wrap">
        {!hasSaved && !blobUrl && !recording && (
          <Button type="button" variant="outline" size="sm" onClick={startRecording}>
            <Mic className="h-4 w-4 mr-1" /> Record note
          </Button>
        )}

        {recording && (
          <>
            <span className="flex h-2 w-2 rounded-full bg-red-500 animate-pulse" />
            <span className="text-sm text-red-400 tabular-nums">{fmtTime(seconds)}</span>
            <Button type="button" variant="outline" size="sm" onClick={stopRecording}>
              <Square className="h-4 w-4 mr-1" /> Stop
            </Button>
          </>
        )}

        {blobUrl && !hasSaved && !recording && (
          <>
            <Button type="button" variant="outline" size="sm" onClick={togglePlayback}>
              {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              <span className="ml-1 text-xs">Preview</span>
            </Button>
            <Button type="button" variant="default" size="sm" onClick={uploadAudio} disabled={uploading}>
              <Upload className="h-4 w-4 mr-1" />
              {uploading ? "Uploading..." : "Save note"}
            </Button>
            <Button type="button" variant="ghost" size="icon" className="text-destructive h-8 w-8" onClick={removeNote}>
              <Trash2 className="h-4 w-4" />
            </Button>
          </>
        )}

        {hasSaved && !recording && (
          <>
            <span className="text-xs text-muted-foreground flex items-center gap-1">
              <Mic className="h-3.5 w-3.5 text-primary" /> Voice note saved
            </span>
            <Button type="button" variant="outline" size="sm" onClick={startRecording}>
              Re-record
            </Button>
            <Button type="button" variant="ghost" size="icon" className="text-destructive h-8 w-8" onClick={removeNote}>
              <Trash2 className="h-4 w-4" />
            </Button>
          </>
        )}
      </div>

      {uploadError && (
        <div className="flex items-start gap-2 text-xs text-destructive bg-destructive/10 rounded-md px-3 py-2">
          <AlertCircle className="h-3.5 w-3.5 mt-0.5 flex-shrink-0" />
          <span>{uploadError}</span>
        </div>
      )}
    </div>
  );
}
