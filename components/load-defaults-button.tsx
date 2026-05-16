"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toaster";
import { Sparkles } from "lucide-react";

export function LoadDefaultsButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleLoad() {
    setLoading(true);
    const res = await fetch("/api/seed-defaults", { method: "POST" });
    if (res.ok) {
      toast({ title: "Defaults loaded", description: "Strategies, setups, conditions & checklist added" });
      router.refresh();
    } else {
      toast({ title: "Failed to load defaults", variant: "destructive" });
    }
    setLoading(false);
  }

  return (
    <Button variant="outline" onClick={handleLoad} disabled={loading}>
      <Sparkles className="h-4 w-4 mr-2" />
      {loading ? "Loading..." : "Load Defaults"}
    </Button>
  );
}
