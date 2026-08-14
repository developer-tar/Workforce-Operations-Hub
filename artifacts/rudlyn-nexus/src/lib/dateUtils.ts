import { format, isValid } from "date-fns";

export function fmtDate(value: string | null | undefined, fmt: string, fallback = "—"): string {
  if (!value) return fallback;
  const d = new Date(value);
  if (!isValid(d)) return fallback;
  return format(d, fmt);
}
