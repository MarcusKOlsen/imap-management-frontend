import { useEffect, useState } from "react";
import type { StaffRole, Me } from "../api/types/auth";
import type { PagedStaffRoomOut } from "../api/types/room";
import type { PagedLogEventOut } from "../api/types/issue";
import { authService } from "../api/services/authService";
import { roomService } from "../api/services/roomService";
import { issueService } from "../api/services/issueService";

export default function AdminPage() {
  const [me, setMe] = useState<Me | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [workerList, setWorkerList] = useState<Me[] | null>(null);
  const [roomList, setRoomList] = useState<PagedStaffRoomOut>();
  const [logList, setLogList] = useState<PagedLogEventOut>();

  const [logRefreshing, setLogRefreshing] = useState(false);

  const [newRoom, setNewRoom] = useState({
    code: "",
    name: "",
    building: "",
    floor: "",
  });
  const [creatingRoom, setCreatingRoom] = useState(false);
  const [createRoomError, setCreateRoomError] = useState<string | null>(null);
  const [createRoomSuccess, setCreateRoomSuccess] = useState(false);

  useEffect(() => {
    let ignore = false;

    (async () => {
      try {
        const me = await authService.getMe();
        if (!ignore) setMe(me);
      } catch (err) {
        if (!ignore) {
          setError(
            err instanceof Error ? err.message : "Failed to load user.",
          );
        }
      }
    })();

    return () => {
      ignore = true;
    };
  }, []);

  const role: StaffRole | undefined = me?.role;
  const isSuperadmin = role === "superadmin";

  useEffect(() => {
    if (!me) return;
    let ignore = false;

    setLoading(true);
    setError(null);

    (async () => {
      try {
        const [workers, rooms, log] = await Promise.all([
          authService.listUsers(),
          roomService.listRooms({}),
          issueService.getEvents({}),
        ]);
        if (ignore) return;
        setWorkerList(workers);
        setRoomList(rooms);
        setLogList(log);
      } catch (err) {
        if (!ignore) {
          setError(
            err instanceof Error ? err.message : "Failed to load admin data.",
          );
        }
      } finally {
        if (!ignore) setLoading(false);
      }
    })();

    return () => {
      ignore = true;
    };
  }, [me]);

  const refreshLog = async () => {
    setLogRefreshing(true);
    setError(null);
    try {
      const log = await issueService.getEvents({});
      setLogList(log);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to refresh log.",
      );
    } finally {
      setLogRefreshing(false);
    }
  };

  const setNewRoomField = (field: keyof typeof newRoom, value: string) => {
    setNewRoom({ ...newRoom, [field]: value });
    setCreateRoomSuccess(false);
    setCreateRoomError(null);
  };

  const createRoom = async () => {
    setCreatingRoom(true);
    setCreateRoomError(null);
    setCreateRoomSuccess(false);

    try {
      await roomService.createRoom({
        code: newRoom.code,
        name: newRoom.name || undefined,
        building: newRoom.building,
        floor: Number(newRoom.floor),
      });

      // Refresh room list
      const rooms = await roomService.listRooms({});
      setRoomList(rooms);

      setNewRoom({ code: "", name: "", building: "", floor: "" });
      setCreateRoomSuccess(true);
    } catch (err) {
      setCreateRoomError(
        err instanceof Error ? err.message : "Failed to create room.",
      );
    } finally {
      setCreatingRoom(false);
    }
  };

  const inputClass =
    "mt-1 w-full rounded border border-white/40 bg-white/10 px-2 py-1 text-xs text-white placeholder-white/60 focus:outline-none focus:ring-1 focus:ring-white";

  return (
    <div className="min-h-screen bg-white text-gray-800">
      <header className="flex items-center justify-between border-b border-gray-500 px-6 py-3">
        <div className="text-2xl text-gray-600">LOGO</div>
        <nav className="flex items-center gap-3">
          <button className="rounded bg-[#F05B43] px-4 py-1.5 text-sm text-white">
            ADMIN
          </button>
          <button className="rounded border border-gray-500 px-4 py-1.5 text-sm">
            MY TICKETS
          </button>
          <button className="rounded border border-gray-500 px-4 py-1.5 text-sm">
            SUPPORT
          </button>
          <button aria-label="Menu" className="flex flex-col gap-1 px-2">
            <span className="block h-0.5 w-6 bg-gray-800" />
            <span className="block h-0.5 w-6 bg-gray-800" />
            <span className="block h-0.5 w-6 bg-gray-800" />
          </button>
        </nav>
      </header>

      <main
        className={`grid gap-4 p-4 ${
          isSuperadmin
            ? "grid-cols-[1fr_1fr_1fr_320px]"
            : "grid-cols-[1fr_1fr_1fr]"
        }`}
      >
        {/* LOG */}
        <section className="rounded border border-gray-400 bg-gray-50 p-3">
          <h2 className="mb-2 text-center text-lg font-medium">LOG</h2>
          {loading && <p className="text-xs text-gray-500">Loading…</p>}
          {error && <p className="text-xs text-red-600">{error}</p>}
          {!loading && !error && logList && (
            <ul className="space-y-1 text-xs text-gray-700">
              {logList.items.map((e) => (
                <li key={e.id} className="rounded bg-gray-600 px-2 py-1 text-white">
                  <span className="font-semibold">Issue #{e.issue_id}</span>{" "}
                  <span className="ml-1">
                    {e.actor?.username && (
                      <>
                        <span className="font-semibold">Worker:</span> {e.actor.username},{" "}
                      </>
                    )}
                    <span className="font-semibold">{e.kind}</span>
                    {e.old_value && e.new_value
                      ? `: ${e.old_value} -> ${e.new_value}`
                      : e.new_value
                      ? `: ${e.new_value}`
                      : e.old_value
                      ? `: ${e.old_value}`
                      : ""}
                  </span>
                </li>
              ))}
              {logList.items.length === 0 && (
                <li className="text-gray-500">No events.</li>
              )}
            </ul>
          )}
          <div className="mt-2 flex justify-center">
            <button
              onClick={refreshLog}
              disabled={logRefreshing}
              className="rounded border border-gray-400 px-3 py-1 text-xs text-gray-700 hover:bg-gray-200 disabled:opacity-50"
            >
              {logRefreshing ? "Refreshing…" : "Refresh"}
            </button>
          </div>
        </section>

        {/* WORKERS */}
        <section className="rounded border border-gray-400 bg-gray-50 p-3">
          <h2 className="mb-2 text-center text-lg font-medium">WORKERS</h2>
          {loading && <p className="text-xs text-gray-500">Loading…</p>}
          {error && <p className="text-xs text-red-600">{error}</p>}
          {!loading && !error && workerList && (
            <ul className="space-y-1 text-xs text-gray-700">
              {workerList.map((w) => (
                <li key={w.id} className="rounded bg-gray-600 px-2 py-1 text-white">
                  {w.username} - {w.role}
                </li>
              ))}
              {workerList.length === 0 && (
                <li className="text-gray-500">No workers.</li>
              )}
            </ul>
          )}
        </section>

        {/* ROOMS */}
        <section className="rounded border border-gray-400 bg-gray-50 p-3">
          <h2 className="mb-2 text-center text-lg font-medium">ROOMS</h2>
          {loading && <p className="text-xs text-gray-500">Loading…</p>}
          {error && <p className="text-xs text-red-600">{error}</p>}
          {!loading && !error && roomList && (
            <ul className="space-y-1 text-xs text-gray-700">
              {roomList.items.map((r) => (
                <li key={r.id} className="rounded bg-gray-600 px-2 py-1 text-white">
                  <span className="font-semibold">{r.code}</span>
                  {r.name ? <span className="ml-1">- {r.name}</span> : null}
                </li>
              ))}
              {roomList.items.length === 0 && (
                <li className="text-gray-500">No rooms.</li>
              )}
            </ul>
          )}
        </section>

        {/* SUPERADMIN */}
        {isSuperadmin && (
          <aside className="rounded bg-[#F05B43] p-4 text-white">
            <h2 className="mb-3 text-center text-sm font-medium">
              SUPERADMIN
            </h2>

            <div className="space-y-2 border-t border-white/30 pt-3">
              <h3 className="text-xs font-semibold uppercase tracking-wide">
                Create room
              </h3>

              <label className="block text-xs">
                Code *
                <input
                  className={inputClass}
                  value={newRoom.code}
                  onChange={(e) => setNewRoomField("code", e.target.value)}
                />
              </label>

              <label className="block text-xs">
                Name
                <input
                  className={inputClass}
                  value={newRoom.name}
                  onChange={(e) => setNewRoomField("name", e.target.value)}
                />
              </label>

              <label className="block text-xs">
                Building *
                <input
                  className={inputClass}
                  value={newRoom.building}
                  onChange={(e) => setNewRoomField("building", e.target.value)}
                />
              </label>

              <label className="block text-xs">
                Floor *
                <input
                  type="number"
                  className={inputClass}
                  value={newRoom.floor}
                  onChange={(e) => setNewRoomField("floor", e.target.value)}
                />
              </label>

              <button
                type="button"
                onClick={createRoom}
                disabled={
                  creatingRoom ||
                  !newRoom.code.trim() ||
                  !newRoom.building.trim() ||
                  !newRoom.floor.trim()
                }
                className="mt-1 w-full rounded bg-white px-3 py-1.5 text-xs font-semibold text-[#F05B43] hover:bg-white/90 disabled:opacity-50"
              >
                {creatingRoom ? "Creating…" : "Create room"}
              </button>

              {createRoomError && (
                <p className="text-xs text-white">{createRoomError}</p>
              )}
              {createRoomSuccess && (
                <p className="text-xs text-white">Room created.</p>
              )}
            </div>
          </aside>
        )}
      </main>
    </div>
  );
}