import { useEffect, useRef, useState } from "react";
import init, { setLogLevel, MapView } from "@mithe24/map-engine";
import "./App.css";

function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mapRef = useRef<MapView | null>(null);

  const [levels, setLevels] = useState<number[]>([]);
  const [activeLevel, setActiveLevel] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);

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
        if (!res.ok) throw new Error(`Failed to load GeoJSON: ${res.status}`);

        map.setImdf([await res.text()]);
        map.centerOn(0, 0, 220);

        setLevels(Array.from(map.levels()));
        setActiveLevel(map.level());
      } catch (err) {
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
    const t = setTimeout(() => {
      (mapRef.current as any)?.resize?.();
      window.dispatchEvent(new Event("resize"));
    }, 300);
    return () => clearTimeout(t);
  }, [sidebarOpen]);

  function changeLevel(level: number) {
    mapRef.current?.setLevel(level);
    setActiveLevel(level);
  }

  return (
    <div className="w-screen h-screen overflow-hidden bg-lavender-mist flex relative">

      {/* Sidebar */}
      <aside
        className={`bg-white shadow-xl z-40 shrink-0 transition-all duration-300 grid grid-rows-[auto_1fr]
          fixed inset-y-0 left-0 md:relative md:inset-auto md:h-full
          ${sidebarOpen 
            ? "translate-x-0 w-80 md:w-96" 
            : "-translate-x-full md:translate-x-0 w-80 md:w-0 md:overflow-hidden"
          }`}
      >
        <div className="bg-yale-blue text-white flex items-center justify-between w-full px-4 py-5 shrink-0">
          <div className="overflow-hidden">
            <h1 className="font-bold text-xl md:text-2xl truncate">Maintenance Feed</h1>
            <p className="text-sm text-periwinkle truncate mt-1">Active Room Tickets</p>
          </div>
          <button
            onClick={() => setSidebarOpen(false)}
            className="text-lavender-veil hover:text-white p-2 -mr-2 transition"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <div className="w-full overflow-y-auto flex flex-col items-center justify-center p-6 text-center">
          <p className="text-sm font-medium text-yale-blue">No maintenance tickets</p>
        </div>
      </aside>

      {/* Hamburger button */}
      {!sidebarOpen && (
        <button
          onClick={() => setSidebarOpen(true)}
          className="absolute top-4 left-4 z-30 w-12 h-12 bg-yale-blue text-white rounded-full shadow-xl hover:bg-soft-periwinkle flex items-center justify-center text-lg"
          title="Open Sidebar"
        >
          ≡
        </button>
      )}

      {/* Map */}
      <main className="flex-1 w-full h-full relative min-w-0 overflow-hidden grow">
        <canvas ref={canvasRef} className="block w-full h-full touch-none select-none" />

        {/* Levels buttons */}
        {levels.length > 0 && (
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 flex gap-2 p-1.5 bg-yale-blue/95 backdrop-blur-sm rounded-full shadow-2xl">
            {levels.map((level) => {
              const isActive = activeLevel === level;
              return (
                <button
                  key={level}
                  onClick={() => changeLevel(level)}
                  aria-pressed={isActive}
                  className={`px-4 py-1.5 md:px-5 md:py-2 rounded-full text-xs md:text-sm font-semibold transition-colors ${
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
      </main>

      {error && (
        <div className="absolute top-6 right-6 bg-red-100 border border-red-300 text-red-800 px-4 py-2 rounded-lg text-sm z-50">
          {error}
        </div>
      )}
    </div>
  );
}

export default App;