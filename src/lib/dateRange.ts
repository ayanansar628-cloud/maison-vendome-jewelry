export type DateRangePreset =
  | "all"
  | "today"
  | "yesterday"
  | "7d"
  | "30d"
  | "month"
  | "last_month"
  | "custom";

export interface ResolvedDateBounds {
  preset: DateRangePreset;
  fromMs: number | null;
  toMs: number | null;
  fromIso: string | null;
  toIso: string | null;
  label: string;
}

export function resolveDateBounds(
  presetRaw?: string | null,
  fromRaw?: string | null,
  toRaw?: string | null
): ResolvedDateBounds {
  const preset = (presetRaw || "all") as DateRangePreset;
  const now = new Date();
  const startOfToday = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 0, 0, 0, 0));
  const endOfToday = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 23, 59, 59, 999));

  if (preset === "today") {
    return {
      preset,
      fromMs: startOfToday.getTime(),
      toMs: endOfToday.getTime(),
      fromIso: startOfToday.toISOString(),
      toIso: endOfToday.toISOString(),
      label: "Today",
    };
  }

  if (preset === "yesterday") {
    const start = new Date(startOfToday.getTime() - 86400000);
    const end = new Date(startOfToday.getTime() - 1);
    return {
      preset,
      fromMs: start.getTime(),
      toMs: end.getTime(),
      fromIso: start.toISOString(),
      toIso: end.toISOString(),
      label: "Yesterday",
    };
  }

  if (preset === "7d") {
    const start = new Date(startOfToday.getTime() - 6 * 86400000);
    return {
      preset,
      fromMs: start.getTime(),
      toMs: endOfToday.getTime(),
      fromIso: start.toISOString(),
      toIso: endOfToday.toISOString(),
      label: "Last 7 Days",
    };
  }

  if (preset === "30d") {
    const start = new Date(startOfToday.getTime() - 29 * 86400000);
    return {
      preset,
      fromMs: start.getTime(),
      toMs: endOfToday.getTime(),
      fromIso: start.toISOString(),
      toIso: endOfToday.toISOString(),
      label: "Last 30 Days",
    };
  }

  if (preset === "month") {
    const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1, 0, 0, 0, 0));
    return {
      preset,
      fromMs: start.getTime(),
      toMs: endOfToday.getTime(),
      fromIso: start.toISOString(),
      toIso: endOfToday.toISOString(),
      label: "This Month",
    };
  }

  if (preset === "last_month") {
    const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 1, 1, 0, 0, 0, 0));
    const end = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 0, 23, 59, 59, 999));
    return {
      preset,
      fromMs: start.getTime(),
      toMs: end.getTime(),
      fromIso: start.toISOString(),
      toIso: end.toISOString(),
      label: "Last Month",
    };
  }

  if (preset === "custom" || fromRaw || toRaw) {
    const fromMs = fromRaw
      ? new Date(`${fromRaw.slice(0, 10)}T00:00:00.000Z`).getTime()
      : null;
    const toMs = toRaw
      ? new Date(`${toRaw.slice(0, 10)}T23:59:59.999Z`).getTime()
      : null;
    return {
      preset: "custom",
      fromMs: fromMs !== null && !Number.isNaN(fromMs) ? fromMs : null,
      toMs: toMs !== null && !Number.isNaN(toMs) ? toMs : null,
      fromIso: fromRaw ? fromRaw.slice(0, 10) : null,
      toIso: toRaw ? toRaw.slice(0, 10) : null,
      label: "Custom Date Range",
    };
  }

  return {
    preset: "all",
    fromMs: null,
    toMs: null,
    fromIso: null,
    toIso: null,
    label: "All Time",
  };
}

export function isWithinResolvedRange(isoDate: string, bounds: ResolvedDateBounds): boolean {
  const ts = new Date(isoDate).getTime();
  if (Number.isNaN(ts)) return false;
  if (bounds.fromMs !== null && ts < bounds.fromMs) return false;
  if (bounds.toMs !== null && ts > bounds.toMs) return false;
  return true;
}

