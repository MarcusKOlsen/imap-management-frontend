import { useEffect, useRef, useState } from "react";
import init, { setLogLevel, MapView } from "@mithe24/map-engine";

type RoomClickInfo = {
  roomId: string;
  ordinal: number;
  /** Position relative to main in CSS pixels */
  x: number;
  y: number;
};

export default function MapComponent() {
  const ZOOMFACTOR = 0.25;

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLElement>(null);
  const popupRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapView | null>(null);

  const lastPointerRef = useRef<{ x: number; y: number } | null>(null);
  const justOpenedRef = useRef(false);

  const [levels, setLevels] = useState<number[]>([]);
  const [activeLevel, setActiveLevel] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [issuesInfo, setissuesInfo] = useState<RoomClickInfo | null>(null);

  // Initialize map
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

          const containerRect = container.getBoundingClientRect();

          lastPointerRef.current = {
            x: e.clientX - containerRect.left,
            y: e.clientY - containerRect.top,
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

          setissuesInfo({ roomId, ordinal, x: pos.x, y: pos.y });
        });

        const res = await fetch("/maps/dust2/map.geojson");

        if (!res.ok) {
          throw new Error(`Failed to load GeoJSON: ${res.status}`);
        }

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
      mapRef.current = null;
    };
  }, []);

  // Close on click off
  useEffect(() => {
    if (!issuesInfo) return;

    const onOutsidePointerDown = (e: PointerEvent) => {
      if (justOpenedRef.current) return;

      const target = e.target as Node | null;
      if (target && popupRef.current?.contains(target)) return;

      setissuesInfo(null);
    };

    window.addEventListener("pointerdown", onOutsidePointerDown, true);
    return () =>
      window.removeEventListener("pointerdown", onOutsidePointerDown, true);
  }, [issuesInfo]);

  useEffect(() => {
    if (!issuesInfo) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setissuesInfo(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [issuesInfo]);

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
      {issuesInfo && (
        <div
          ref={popupRef}
          className="absolute z-30 bg-yale-blue/95 backdrop-blur-sm text-lavender-veil shadow-lg rounded-lg px-3 py-2 text-sm min-w-40 max-w-64"
          style={{
            left: issuesInfo.x,
            top: issuesInfo.y,
            // Above and to the right of click
            transform: "translate(12px, -100%)",
          }}
        >
          <button
            onClick={() => setissuesInfo(null)}
            aria-label="Close room info"
            className="absolute top-1 right-1 w-6 h-6 flex items-center justify-center text-lavender-veil hover:text-white hover:bg-white/10 rounded"
          >
            x
          </button>
          <div className="font-semibold pr-6">Room</div>
          <div className="text-xs opacity-80 break-all">
            {issuesInfo.roomId}
          </div>
          <div className="text-xs opacity-80">Level {issuesInfo.ordinal}</div>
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