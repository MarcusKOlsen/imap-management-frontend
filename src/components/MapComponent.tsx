import { useEffect, useRef, useState } from "react";
import init, { setLogLevel, MapView } from "@mithe24/map-engine";

export default function MapComponent() {
  const ZOOMFACTOR = 0.1;

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mapRef = useRef<MapView | null>(null);

  const [levels, setLevels] = useState<number[]>([]);
  const [activeLevel, setActiveLevel] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Initialize map
  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        await init();

        if (cancelled || !canvasRef.current) return;

        setLogLevel("trace");

        const map = await MapView.create(canvasRef.current);

        if (cancelled) return;

        mapRef.current = map;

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
      mapRef.current = null;
    };
  }, []);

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
    console.log("zoom zoom zoom in");
    mapRef.current?.setZoom?.(1 + ZOOMFACTOR);
    // Resize needed for zoom to take effect, otherwise it waits until next update
    mapRef.current?.resize?.();
  }

  function zoomOut() {
    console.log("zoom zoom zoom zoom out");
    mapRef.current?.setZoom?.(1 - ZOOMFACTOR);
    // Resize needed for zoom to take effect, otherwise it waits until next update
    mapRef.current?.resize?.();
  }

  return (
    <main className="relative w-full h-full min-w-0 min-h-0 overflow-hidden">
      <canvas
        ref={canvasRef}
        className="block w-full h-full touch-none select-none"
      />

      {/* Desktop zoom buttons> */}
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
