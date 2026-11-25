import { useEffect, useState } from "react";
import type { StaffRole, Me } from "../api/types/auth";
import type { PagedStaffRoomOut } from "../api/types/room";
import type { PagedLogEventOut } from "../api/types/issue";
import { authService } from "../api/services/authService";
import { roomService } from "../api/services/roomService";
import { issueService } from "../api/services/issueService";

// Mobile nav tabs
type Tab = "log" | "workers" | "rooms" | "superadmin";

export default function AdminPage() {
  const [me, setMe] = useState<Me | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [workerList, setWorkerList] = useState<Me[] | null>(null);
  const [roomList, setRoomList] = useState<PagedStaffRoomOut>();
  const [logList, setLogList] = useState<PagedLogEventOut>();

  const [logRefreshing, setLogRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<Tab>("log");

  // List searches
  const [logSearch, setLogSearch] = useState("");
  const [workerSearch, setWorkerSearch] = useState("");
  const [roomSearch, setRoomSearch] = useState("");

  // Room creation
  const [newRoom, setNewRoom] = useState({
    code: "",
    name: "",
    building: "",
    floor: "",
  });
  const [creatingRoom, setCreatingRoom] = useState(false);
  const [createRoomError, setCreateRoomError] = useState<string | null>(null);
  const [createRoomSuccess, setCreateRoomSuccess] = useState(false);

  // QR code
  const [qrRoomId, setQrRoomId] = useState("");
  const [qrImage, setQrImage] = useState<string | null>(null);
  const [qrLoading, setQrLoading] = useState(false);
  const [qrError, setQrError] = useState<string | null>(null);

  // Grant/Ungrant admin
  const [roleUserId, setRoleUserId] = useState("");
  const [roleUpdating, setRoleUpdating] = useState(false);
  const [roleError, setRoleError] = useState<string | null>(null);
  const [roleSuccess, setRoleSuccess] = useState<string | null>(null);

  // Create worker
  const [newWorker, setNewWorker] = useState({ username: "", password: "" });
  const [creatingWorker, setCreatingWorker] = useState(false);
  const [createWorkerError, setCreateWorkerError] = useState<string | null>(
    null,
  );
  const [createWorkerSuccess, setCreateWorkerSuccess] = useState(false);

  useEffect(() => {
    let ignore = false;

    (async () => {
      try {
        const me = await authService.getMe();
        if (!ignore) setMe(me);
      } catch (err) {
        if (!ignore) {
          setError(err instanceof Error ? err.message : "Failed to load user.");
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

    (async () => {
      setLoading(true);
      setError(null);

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

  // Revoke the object URL whenever it is replaced or on unmount
  useEffect(() => {
    return () => {
      if (qrImage) URL.revokeObjectURL(qrImage);
    };
  }, [qrImage]);

  const refreshLog = async () => {
    setLogRefreshing(true);
    setError(null);
    try {
      const log = await issueService.getEvents({});
      setLogList(log);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to refresh log.");
    } finally {
      setLogRefreshing(false);
    }
  };

  const refreshWorkers = async () => {
    setError(null);
    try {
      const workers = await authService.listUsers();
      setWorkerList(workers);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to refresh workers.",
      );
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
        err instanceof Error ? err.message : "Failed to create room",
      );
    } finally {
      setCreatingRoom(false);
    }
  };

  const generateQr = async () => {
    if (!qrRoomId) return;
    setQrLoading(true);
    setQrError(null);

    try {
      const blob = await roomService.getRoomQr(Number(qrRoomId));
      setQrImage(URL.createObjectURL(blob));
    } catch (err) {
      setQrError(
        err instanceof Error ? err.message : "Failed to generate QR code",
      );
    } finally {
      setQrLoading(false);
    }
  };

  const setRole = async (target: StaffRole) => {
    if (!roleUserId) return;
    setRoleUpdating(true);
    setRoleError(null);
    setRoleSuccess(null);

    try {
      await authService.changeRole(Number(roleUserId), { role: target });
      await refreshWorkers();
      setRoleSuccess(`Role updated to ${target}.`);
    } catch (err) {
      setRoleError(
        err instanceof Error ? err.message : "Failed to update role",
      );
    } finally {
      setRoleUpdating(false);
    }
  };

  const createWorker = async () => {
    setCreatingWorker(true);
    setCreateWorkerError(null);
    setCreateWorkerSuccess(false);

    try {
      await authService.createWorker({
        username: newWorker.username,
        password: newWorker.password,
      });
      await refreshWorkers();
      setNewWorker({ username: "", password: "" });
      setCreateWorkerSuccess(true);
    } catch (err) {
      setCreateWorkerError(
        err instanceof Error ? err.message : "Failed to create worker",
      );
    } finally {
      setCreatingWorker(false);
    }
  };

  const inputClass =
    "mt-1 w-full rounded border border-white/40 bg-white/10 px-2 py-1 text-xs text-white placeholder-white/60 focus:outline-none focus:ring-1 focus:ring-white";

  const searchClass =
    "mb-2 w-full rounded border border-gray-400 bg-white px-2 py-1 text-xs text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-gray-400";

  const tabLabel = (t: Tab) => t.toUpperCase();

  const matchesSearch = (query: string, text: string) =>
    text.toLowerCase().includes(query.trim().toLowerCase());

  const renderLog = () => {
    const filteredLog = logList?.items.filter(
      (e) =>
        matchesSearch(logSearch, String(e.issue_id)) ||
        matchesSearch(logSearch, e.kind) ||
        matchesSearch(logSearch, e.actor?.username ?? "") ||
        matchesSearch(logSearch, e.old_value ?? "") ||
        matchesSearch(logSearch, e.new_value ?? ""),
    );

    return (
      <section className="rounded border border-gray-400 bg-gray-50 p-3">
        <h2 className="mb-2 text-center text-lg font-medium">LOG</h2>
        <input
          type="text"
          value={logSearch}
          onChange={(e) => setLogSearch(e.target.value)}
          placeholder="Search logs…"
          className={searchClass}
        />
        {loading && <p className="text-xs text-gray-500">Loading…</p>}
        {error && <p className="text-xs text-red-600">{error}</p>}
        {!loading && !error && logList && (
          <ul className="space-y-1 text-xs text-gray-700">
            {filteredLog!.map((e) => (
              <li
                key={e.id}
                className="rounded bg-gray-600 px-2 py-1 text-white"
              >
                <span className="font-semibold">Issue #{e.issue_id}</span>{" "}
                <span className="ml-1">
                  {e.actor?.username && (
                    <>
                      <span className="font-semibold">Worker:</span>{" "}
                      {e.actor.username},{" "}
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
            {filteredLog!.length === 0 && (
              <li className="text-gray-500">
                {logSearch ? "No events matched." : "No events."}
              </li>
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
    );
  };

  const renderWorkers = () => {
    const filteredWorkers = workerList?.filter(
      (w) =>
        matchesSearch(workerSearch, w.username) ||
        matchesSearch(workerSearch, w.role),
    );

    return (
      <section className="rounded border border-gray-400 bg-gray-50 p-3">
        <h2 className="mb-2 text-center text-lg font-medium">WORKERS</h2>
        <input
          type="text"
          value={workerSearch}
          onChange={(e) => setWorkerSearch(e.target.value)}
          placeholder="Search workers…"
          className={searchClass}
        />
        {loading && <p className="text-xs text-gray-500">Loading…</p>}
        {error && <p className="text-xs text-red-600">{error}</p>}
        {!loading && !error && workerList && (
          <ul className="space-y-1 text-xs text-gray-700">
            {filteredWorkers!.map((w) => (
              <li
                key={w.id}
                className="rounded bg-gray-600 px-2 py-1 text-white"
              >
                {w.username} - {w.role}
              </li>
            ))}
            {filteredWorkers!.length === 0 && (
              <li className="text-gray-500">
                {workerSearch ? "No workers match." : "No workers."}
              </li>
            )}
          </ul>
        )}
      </section>
    );
  };

  const renderRooms = () => {
    const filteredRooms = roomList?.items.filter(
      (r) =>
        matchesSearch(roomSearch, r.code) ||
        matchesSearch(roomSearch, r.name ?? ""),
    );

    return (
      <section className="rounded border border-gray-400 bg-gray-50 p-3">
        <h2 className="mb-2 text-center text-lg font-medium">ROOMS</h2>
        <input
          type="text"
          value={roomSearch}
          onChange={(e) => setRoomSearch(e.target.value)}
          placeholder="Search rooms…"
          className={searchClass}
        />
        {loading && <p className="text-xs text-gray-500">Loading…</p>}
        {error && <p className="text-xs text-red-600">{error}</p>}
        {!loading && !error && roomList && (
          <ul className="space-y-1 text-xs text-gray-700">
            {filteredRooms!.map((r) => (
              <li
                key={r.id}
                className="rounded bg-gray-600 px-2 py-1 text-white"
              >
                <span className="font-semibold">{r.code}</span>
                {r.name ? <span className="ml-1">- {r.name}</span> : null}
              </li>
            ))}
            {filteredRooms!.length === 0 && (
              <li className="text-gray-500">
                {roomSearch ? "No rooms matched." : "No rooms."}
              </li>
            )}
          </ul>
        )}
        <div className="mt-2 flex flex-col items-center gap-2">
          <select
            value={qrRoomId}
            onChange={(e) => {
              setQrRoomId(e.target.value);
              setQrError(null);
              setQrImage(null);
            }}
            disabled={!roomList || roomList.items.length === 0}
            className="w-full rounded border border-gray-400 bg-white px-2 py-1 text-xs text-gray-700 focus:outline-none focus:ring-1 focus:ring-gray-400 disabled:opacity-50"
          >
            <option value="">Select a room</option>
            {roomList?.items.map((r) => (
              <option key={r.id} value={r.id}>
                {r.code}
                {r.name ? ` - ${r.name}` : ""}
              </option>
            ))}
          </select>
          <button
            onClick={generateQr}
            disabled={qrLoading || !qrRoomId}
            className="rounded border border-gray-400 px-3 py-1 text-xs text-gray-700 hover:bg-gray-200 disabled:opacity-50"
          >
            {qrLoading ? "Generating..." : "Generate QR code"}
          </button>
          {qrError && <p className="text-xs text-red-600">{qrError}</p>}
          {qrImage && (
            <div className="flex flex-col items-center gap-1">
              <img
                src={qrImage}
                alt="Room QR code"
                className="h-40 w-40 object-contain"
              />
              <a
                href={qrImage}
                download={`room-${qrRoomId}-qr.png`}
                className="text-xs text-gray-700 underline"
              >
                Download
              </a>
            </div>
          )}
        </div>
      </section>
    );
  };

  const renderSuperadmin = () => {
    const editableUsers =
      workerList?.filter((w) => w.role !== "superadmin") ?? [];
    const selectedUser = workerList?.find((w) => String(w.id) === roleUserId);
    const isAdminSelected = selectedUser?.role === "admin";

    return (
      <aside className="rounded bg-[#F05B43] p-4 text-white">
        <h2 className="mb-3 text-center text-sm font-medium">SUPERADMIN</h2>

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

        <div className="mt-4 space-y-2 border-t border-white/30 pt-3">
          <h3 className="text-xs font-semibold uppercase tracking-wide">
            Admin status
          </h3>

          <label className="block text-xs">
            User
            <select
              className={inputClass}
              value={roleUserId}
              onChange={(e) => {
                setRoleUserId(e.target.value);
                setRoleError(null);
                setRoleSuccess(null);
              }}
              disabled={editableUsers.length === 0}
            >
              <option value="">Select a user</option>
              {editableUsers.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.username} ({w.role})
                </option>
              ))}
            </select>
          </label>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setRole("admin")}
              disabled={roleUpdating || !roleUserId || isAdminSelected}
              className="mt-1 flex-1 rounded bg-white px-3 py-1.5 text-xs font-semibold text-[#F05B43] hover:bg-white/90 disabled:opacity-50"
            >
              {roleUpdating ? "Updating…" : "Grant admin"}
            </button>
            <button
              type="button"
              onClick={() => setRole("worker")}
              disabled={roleUpdating || !roleUserId || !isAdminSelected}
              className="mt-1 flex-1 rounded bg-white px-3 py-1.5 text-xs font-semibold text-[#F05B43] hover:bg-white/90 disabled:opacity-50"
            >
              {roleUpdating ? "Updating…" : "Ungrant admin"}
            </button>
          </div>

          {roleError && <p className="text-xs text-white">{roleError}</p>}
          {roleSuccess && <p className="text-xs text-white">{roleSuccess}</p>}
        </div>

        <div className="mt-4 space-y-2 border-t border-white/30 pt-3">
          <h3 className="text-xs font-semibold uppercase tracking-wide">
            Create worker
          </h3>

          <label className="block text-xs">
            Username *
            <input
              className={inputClass}
              value={newWorker.username}
              onChange={(e) => {
                setNewWorker({ ...newWorker, username: e.target.value });
                setCreateWorkerError(null);
                setCreateWorkerSuccess(false);
              }}
            />
          </label>

          <label className="block text-xs">
            Password *
            <input
              type="password"
              className={inputClass}
              value={newWorker.password}
              onChange={(e) => {
                setNewWorker({ ...newWorker, password: e.target.value });
                setCreateWorkerError(null);
                setCreateWorkerSuccess(false);
              }}
            />
          </label>

          <button
            type="button"
            onClick={createWorker}
            disabled={
              creatingWorker ||
              !newWorker.username.trim() ||
              !newWorker.password.trim()
            }
            className="mt-1 w-full rounded bg-white px-3 py-1.5 text-xs font-semibold text-[#F05B43] hover:bg-white/90 disabled:opacity-50"
          >
            {creatingWorker ? "Creating…" : "Create worker"}
          </button>

          {createWorkerError && (
            <p className="text-xs text-white">{createWorkerError}</p>
          )}
          {createWorkerSuccess && (
            <p className="text-xs text-white">Worker created.</p>
          )}
        </div>
      </aside>
    );
  };

  const tabs: Tab[] = isSuperadmin
    ? ["log", "workers", "rooms", "superadmin"]
    : ["log", "workers", "rooms"];

  return (
    <div className="min-h-screen bg-white text-gray-800">
      <main className="p-2 md:p-4">
        {/* Mobile */}
        <div className="flex flex-col md:hidden">
          <nav className="mb-3 flex flex-col divide-y divide-gray-300 border-y border-gray-300">
            {tabs.map((t) => (
              <button
                key={t}
                onClick={() => setActiveTab(t)}
                className={`py-2 text-center text-base ${
                  activeTab === t
                    ? t === "superadmin"
                      ? "font-semibold text-[#F05B43]"
                      : "font-semibold text-gray-900"
                    : t === "superadmin"
                      ? "text-[#F05B43]"
                      : "text-gray-600"
                }`}
              >
                {tabLabel(t)}
              </button>
            ))}
          </nav>

          <div>
            {activeTab === "log" && renderLog()}
            {activeTab === "workers" && renderWorkers()}
            {activeTab === "rooms" && renderRooms()}
            {activeTab === "superadmin" && isSuperadmin && renderSuperadmin()}
          </div>
        </div>

        {/* Desktop */}
        <div
          className={`hidden gap-4 md:grid ${
            isSuperadmin
              ? "grid-cols-[1fr_1fr_1fr_320px]"
              : "grid-cols-[1fr_1fr_1fr]"
          }`}
        >
          {renderLog()}
          {renderWorkers()}
          {renderRooms()}
          {isSuperadmin && renderSuperadmin()}
        </div>
      </main>
    </div>
  );
}
