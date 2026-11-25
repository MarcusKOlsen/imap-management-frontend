import type { LogEventOut } from "../../api/types/issue";

export type LogFilterState = {
  query?: string;
  kind?: string;
  worker?: string;
};

export function filterLogs(
  items: LogEventOut[],
  state: LogFilterState,
): LogEventOut[] {
  const q = state.query?.trim().toLowerCase() ?? "";
  return items.filter((e) => {
    if (state.kind && e.kind !== state.kind) return false;
    if (state.worker && e.actor?.username !== state.worker) return false;
    if (!q) return true;
    
    return [
      e.kind,
      String(e.issue_id),
      e.actor?.username ?? "",
      e.old_value ?? "",
      e.new_value ?? "",
    ]
      .join(" ")
      .toLowerCase()
      .includes(q);
  });
}

// Auto filters from data
export function logFilterOptions(items: LogEventOut[]) {
  return {
    kinds: Array.from(new Set(items.map((e) => e.kind))).sort(),
    workers: Array.from(
      new Set(
        items
          .map((e) => e.actor?.username)
          .filter((u): u is string => Boolean(u)),
      ),
    ).sort(),
  };
}