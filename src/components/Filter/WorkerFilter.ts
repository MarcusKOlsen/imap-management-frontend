import type { Me } from "../../api/types/auth";

export type WorkerFilterState = {
  query?: string;
  role?: string;
};

export function filterWorkers(items: Me[], state: WorkerFilterState): Me[] {
  const q = state.query?.trim().toLowerCase() ?? "";
  return items.filter((w) => {
    if (state.role && w.role !== state.role) return false;
    if (!q) return true;
    return w.username.toLowerCase().includes(q);
  });
}

export function workerFilterOptions(items: Me[]) {
  return {
    roles: Array.from(new Set(items.map((w) => w.role))).sort(),
  };
}
