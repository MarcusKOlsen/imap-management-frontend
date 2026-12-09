import { useEffect, useRef, useState } from "react";
import init, { setLogLevel, MapView } from "@mithe24/map-engine";

import { authStorage } from "../api/authStorage";
import { issueService } from "../api/services/issueService";
import type { IssueOut } from "../api/types/issue";

type RoomClickInfo = {
  roomId: string;
  ordinal: number;
  /** Position relative to main in CSS pixels */
  x: number;
  y: number;
};

type RoomPopupState = RoomClickInfo & {
  issues: IssueOut[];
  count: number;
  loading: boolean;
  error: string | null;
};

export default function MapComponent() {
  const ZOOMFACTOR = 0.25;

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLElement>(null);
  const popupElRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapView | null>(null);

  const lastPointerRef = useRef<{ x: number; y: number } | null>(null);
  const justOpenedRef = useRef(false);
  const fetchAbortRef = useRef<AbortController | null>(null);

  const [isLoggedIn, setIsLoggedIn] = useState(() => authStorage.isLoggedIn());
  const isLoggedInRef = useRef(isLoggedIn);
  useEffect(() => {
    isLoggedInRef.current = isLoggedIn;
  }, [isLoggedIn]);

  const [levels, setLevels] = useState<number[]>([]);
  const [activeLevel, setActiveLevel] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [popup, setPopup] = useState<RoomPopupState | null>(null);

  const popupRef = useRef<RoomPopupState | null>(null);
  useEffect(() => {
    popupRef.current = popup;
  }, [popup]);

  function closePopup() {
    fetchAbortRef.current?.abort();
    fetchAbortRef.current = null;
    setPopup(null);
  }

  function loadIssues(roomId: string) {
    fetchAbortRef.current?.abort();
    const controller = new AbortController();
    fetchAbortRef.current = controller;

    setPopup((prev) =>
      prev && prev.roomId === roomId
        ? { ...prev, issues: [], count: 0, loading: true, error: null }
        : prev,
    );

    issueService
      .listIssues({ room: roomId, status: ["open", "in_progress"] })
      .then(({ items, count }) => {
        if (controller.signal.aborted) return;
        setPopup((prev) =>
          prev && prev.roomId === roomId
            ? { ...prev, issues: items, count, loading: false }
            : prev,
        );
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        if (err instanceof Error && err.message === "Session expired") {
          setPopup((prev) =>
            prev && prev.roomId === roomId
              ? { ...prev, issues: [], count: 0, loading: false, error: null }
              : prev,
          );
          return;
        }
        setPopup((prev) =>
          prev && prev.roomId === roomId
            ? {
                ...prev,
                loading: false,
                error:
                  err instanceof Error ? err.message : "Failed to load issues",
              }
            : prev,
        );
      });
  }

  useEffect(() => {
    return authStorage.subscribe(() => {
      const nowLoggedIn = authStorage.isLoggedIn();
      setIsLoggedIn(nowLoggedIn);
      isLoggedInRef.current = nowLoggedIn;

      const p = popupRef.current;
      if (!p) return;

      if (nowLoggedIn) {
        if (!p.loading && p.issues.length === 0 && !p.error) {
          loadIssues(p.roomId);
        }
      } else if (p.issues.length > 0) {
        setPopup((prev) =>
          prev ? { ...prev, issues: [], count: 0, error: null } : prev,
        );
      }
    });
  }, []);

  // Init map
  useEffect(() => {
    let cancelled = false;
    let roomSub: number | null = null;
    let removePointerDown: (() => void) | null = null;

    (async () => {
      try {
        await init();
        if (cancelled || !canvasRef.current) return;

        setLogLevel("trace");

        const map = await MapView.create(canvasRef.current);
        if (cancelled) return;

        mapRef.current = map;

        const canvas = canvasRef.current;
        const onPointerDown = (e: PointerEvent) => {
          const container = containerRef.current;
          if (!container) return;
          const rect = container.getBoundingClientRect();
          lastPointerRef.current = {
            x: e.clientX - rect.left,
            y: e.clientY - rect.top,
          };
        };
        canvas.addEventListener("pointerdown", onPointerDown);
        removePointerDown = () =>
          canvas.removeEventListener("pointerdown", onPointerDown);

        roomSub = map.onRoomClick(({ roomId, ordinal }: RoomClickInfo) => {
          const pos = lastPointerRef.current ?? {
            x: (containerRef.current?.clientWidth ?? 0) / 2,
            y: (containerRef.current?.clientHeight ?? 0) / 2,
          };

          justOpenedRef.current = true;
          queueMicrotask(() => {
            justOpenedRef.current = false;
          });

          setPopup({
            roomId,
            ordinal,
            x: pos.x,
            y: pos.y,
            issues: [],
            count: 0,
            loading: false,
            error: null,
          });

          if (isLoggedInRef.current) {
            loadIssues(roomId);
          }
        });

        const res = await fetch("/maps/dust2/map.geojson");
        if (!res.ok) throw new Error(`Failed to load GeoJSON: ${res.status}`);

        map.setImdf([await res.text()]);
        map.centerOn(0, 0, 220);

        setLevels(Array.from(map.levels()));
        setActiveLevel(map.level());
      } catch (err) {
        if (cancelled) return;
        console.error("Map init failed:", err);
        setError(err instanceof Error ? err.message : "Unknown error");
      }
    })();

    return () => {
      cancelled = true;
      if (mapRef.current && roomSub !== null) {
        mapRef.current.offRoomClick(roomSub);
      }
      removePointerDown?.();
      fetchAbortRef.current?.abort();
      mapRef.current = null;
    };
  }, []);

  // Close on click off
  useEffect(() => {
    if (!popup) return;

    const onOutsidePointerDown = (e: PointerEvent) => {
      if (justOpenedRef.current) return;
      const target = e.target as Node | null;
      if (target && popupElRef.current?.contains(target)) return;
      closePopup();
    };

    window.addEventListener("pointerdown", onOutsidePointerDown, true);
    return () =>
      window.removeEventListener("pointerdown", onOutsidePointerDown, true);
  }, [popup]);

  // Close on Escape
  useEffect(() => {
    if (!popup) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closePopup();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [popup]);

  // Resize observer
  useEffect(() => {
    const canvas = canvasRef.current;
    const container = canvas?.parentElement;
    if (!container) return;

    const observer = new ResizeObserver(() => {
      mapRef.current?.resize?.();
    });
    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  function changeLevel(level: number) {
    mapRef.current?.setLevel(level);
    setActiveLevel(level);
  }

  function zoomIn() {
    mapRef.current?.setZoom?.(1 + ZOOMFACTOR);
    mapRef.current?.resize?.();
  }

  function zoomOut() {
    mapRef.current?.setZoom?.(1 - ZOOMFACTOR);
    mapRef.current?.resize?.();
  }

  return (
    <main
      ref={containerRef}
      className="relative w-full h-full min-w-0 min-h-0 overflow-hidden"
    >
      <canvas
        ref={canvasRef}
        className="block w-full h-full touch-none select-none"
      />

      {/* popup */}
      {popup && (
        <div
          ref={popupElRef}
          className="absolute z-30 bg-yale-blue/95 backdrop-blur-sm text-lavender-veil shadow-lg rounded-lg px-3 py-2 text-sm min-w-48 max-w-96"
          style={{
            left: popup.x,
            top: popup.y,
            transform:
              popup.y < 220
                ? "translate(12px, 12px)"
                : "translate(12px, -100%)",
          }}
        >
          <button
            onClick={closePopup}
            aria-label="Close room info"
            className="absolute top-1 right-1 w-6 h-6 flex items-center justify-center text-lavender-veil hover:text-white hover:bg-white/10 rounded"
          >
            x
          </button>

          <div className="font-semibold pr-6">
            Room{" "}
            {popup.count > 0 && isLoggedIn && (
              <span className="text-xs font-normal opacity-80">
                · {popup.count} issue{popup.count === 1 ? "" : "s"}
              </span>
            )}
          </div>
          <div className="text-xs opacity-80 break-all">{popup.roomId}</div>
          <div className="text-xs opacity-80 mb-2">Level {popup.ordinal}</div>

          {isLoggedIn && (
            <div className="border-t border-white/15 pt-2">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-semibold uppercase tracking-wide opacity-70">
                  Issues
                </span>
              </div>

              {popup.loading && (
                <div className="text-xs opacity-70 italic">Loading…</div>
              )}

              {popup.error && (
                <div className="text-xs text-red-300">{popup.error}</div>
              )}

              {!popup.loading && !popup.error && popup.issues.length === 0 && (
                <div className="text-xs opacity-70 italic">
                  No issues reported.
                </div>
              )}

              {popup.issues.length > 0 && (
                <ul className="flex flex-col gap-1 max-h-56 overflow-y-auto pr-1">
                  {popup.issues.map((issue) => (
                    <li key={issue.id}>
                      <a
                        href={`/issue/${issue.id}`}
                        className="block rounded px-2 py-1 hover:bg-white/10 transition-colors"
                      >
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-medium truncate flex-1">
                            {issue.subject}
                          </span>
                          <span className="text-[10px] uppercase opacity-70 shrink-0">
                            {issue.status}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-[10px] opacity-70 mt-0.5">
                          <span>{issue.category}</span>
                          {issue.assignee && (
                            <span>· {issue.assignee.username}</span>
                          )}
                          <span>
                            · {new Date(issue.created_at).toLocaleDateString()}
                          </span>
                        </div>
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
      )}

      {/* Desktop zoom buttons */}
      <div className="hidden md:flex fixed z-20 flex-col gap-2 bottom-6 right-6">
        <button
          onClick={zoomIn}
          aria-label="Zoom in"
          className="w-10 h-10 flex items-center justify-center bg-yale-blue/95 backdrop-blur-sm text-lavender-veil hover:bg-white/10 hover:text-white transition-colors text-xl font-semibold leading-none"
        >
          +
        </button>
        <button
          onClick={zoomOut}
          aria-label="Zoom out"
          className="w-10 h-10 flex items-center justify-center bg-yale-blue/95 backdrop-blur-sm text-lavender-veil hover:bg-white/10 hover:text-white transition-colors text-xl font-semibold leading-none"
        >
          -
        </button>
      </div>

      {/* Levels buttons */}
      {levels.length > 0 && (
        <div
          className="
            fixed z-20 flex gap-2 p-1.5 bg-yale-blue/95 backdrop-blur-sm
            bottom-6 left-1/2 -translate-x-1/2 flex-row
            md:inset-auto md:top-1/2 md:right-0 md:-translate-y-1/2 md:flex-col
        "
        >
          {levels.map((level) => {
            const isActive = activeLevel === level;
            return (
              <button
                key={level}
                onClick={() => changeLevel(level)}
                aria-pressed={isActive}
                className={`px-3 py-2 md:px-5 md:py-2 text-xs md:text-sm font-semibold transition-colors ${
                  isActive
                    ? "bg-soft-periwinkle text-white shadow-sm"
                    : "text-lavender-veil hover:bg-white/10 hover:text-white"
                }`}
              >
                Lvl {level}
              </button>
            );
          })}
        </div>
      )}

      {/* Error message */}
      {error && (
        <div className="absolute top-6 right-6 bg-red-100 border border-red-300 text-red-800 px-4 py-2 rounded-lg text-sm z-50">
          {error}
        </div>
      )}
    </main>
  );
}
