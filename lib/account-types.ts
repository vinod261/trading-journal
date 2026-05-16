import type { AccountType } from "@/types";

export const ACCOUNT_TYPES: { value: AccountType; label: string; short: string }[] = [
  { value: "individual",      label: "Individual Investing",  short: "Individual"  },
  { value: "roth_ira",        label: "Roth IRA",              short: "Roth IRA"    },
  { value: "traditional_ira", label: "Traditional IRA",       short: "Trad. IRA"   },
  { value: "custodial",       label: "Custodial Account",     short: "Custodial"   },
  { value: "401k",            label: "401(k) Account",        short: "401(k)"      },
  { value: "hsa",             label: "HSA Account",           short: "HSA"         },
];

export function accountLabel(value: AccountType | null | undefined, variant: "label" | "short" = "short"): string {
  if (!value) return "—";
  return ACCOUNT_TYPES.find((a) => a.value === value)?.[variant] ?? value;
}
