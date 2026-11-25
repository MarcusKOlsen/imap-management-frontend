import type { PagedRoomSearchOut } from "../../api/types/room";

export type PublicRoomFilterState = {
  query?: string;
  building?: string;
  floor?: number | string;
};

export function filterPublicRooms(
  page: PagedRoomSearchOut,
  state: PublicRoomFilterState,
): PagedRoomSearchOut {
  const q = state.query?.trim().toLowerCase() ?? "";
  const floor =
    state.floor === undefined || state.floor === ""
      ? undefined
      : String(state.floor);

  const items = page.items.filter((r) => {
    if (state.building && r.building !== state.building) return false;
    if (floor !== undefined && String(r.floor) !== floor) return false;
    if (!q) return true;
    return [r.code, r.name ?? "", r.building]
      .join(" ")
      .toLowerCase()
      .includes(q);
  });

  return { items, count: items.length };
}

export function publicRoomFilterOptions(page: PagedRoomSearchOut) {
  return {
    buildings: Array.from(
      new Set(
        page.items
          .map((r) => r.building)
          .filter((b): b is string => Boolean(b)),
      ),
    ).sort(),
    floors: Array.from(
      new Set(
        page.items
          .map((r) => r.floor)
          .filter((f): f is number => f !== null && f !== undefined),
      ),
    ).sort((a, b) => a - b),
  };
}
