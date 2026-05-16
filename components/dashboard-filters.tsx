"use client";

import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { useCallback } from "react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { ACCOUNT_TYPES } from "@/lib/account-types";
import { X } from "lucide-react";

const FILTERS = [
  {
    key: "account_type",
    label: "Account",
    options: ACCOUNT_TYPES.map((a) => ({ value: a.value, label: a.label })),
  },
  {
    key: "asset_type",
    label: "Asset Type",
    options: [
      { value: "stock", label: "Stocks" },
      { value: "option", label: "Options" },
      { value: "crypto", label: "Crypto" },
    ],
  },
  {
    key: "status",
    label: "Status",
    options: [
      { value: "open", label: "Open" },
      { value: "closed", label: "Closed" },
    ],
  },
  {
    key: "direction",
    label: "Direction",
    options: [
      { value: "long", label: "Long" },
      { value: "short", label: "Short" },
    ],
  },
  {
    key: "period",
    label: "Period",
    options: [
      { value: "7d", label: "Last 7 days" },
      { value: "30d", label: "Last 30 days" },
      { value: "90d", label: "Last 90 days" },
      { value: "ytd", label: "Year to date" },
    ],
  },
];

export function DashboardFilters({ active }: { active: Record<string, string> }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const setFilter = useCallback(
    (key: string, value: string) => {
      const params = new URLSearchParams(searchParams.toString());
      if (value === "__all__") {
        params.delete(key);
      } else {
        params.set(key, value);
      }
      router.push(`${pathname}?${params.toString()}`);
    },
    [router, pathname, searchParams]
  );

  function clearAll() {
    router.push(pathname);
  }

  const hasActive = Object.keys(active).length > 0;

  return (
    <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-hide">
      {FILTERS.map(({ key, label, options }) => (
        <Select
          key={key}
          value={active[key] ?? "__all__"}
          onValueChange={(v) => setFilter(key, v)}
        >
          <SelectTrigger className="h-8 text-xs w-auto min-w-[120px]">
            <SelectValue placeholder={label} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="__all__">All {label}s</SelectItem>
            {options.map((o) => (
              <SelectItem key={o.value} value={o.value}>
                {o.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      ))}

      {hasActive && (
        <Button variant="ghost" size="sm" onClick={clearAll} className="h-8 text-xs text-muted-foreground">
          <X className="h-3 w-3 mr-1" /> Clear filters
        </Button>
      )}
    </div>
  );
}
