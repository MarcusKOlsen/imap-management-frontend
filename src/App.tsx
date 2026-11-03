import { useEffect, useRef, useState } from "react";
import init, { setLogLevel, MapView } from "@mithe24/map-engine";
import "./App.css";

function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mapRef = useRef<MapView | null>(null);

  const [levels, setLevels] = useState<number[]>([]);
  const [activeLevel, setActiveLevel] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function initializeMap() {
      try {
        await init();

        if (cancelled || !canvasRef.current) return;

        setLogLevel("trace");

        const map = await MapView.create(canvasRef.current);

        if (cancelled) {
          return;
        }

        mapRef.current = map;

        const response = await fetch("/maps/dust2/map.geojson");

        if (!response.ok) {
          throw new Error(`Failed to load GeoJSON: ${response.status}`);
        }

        const geojson = await response.text();

        if (cancelled) return;

        map.setImdf([geojson]);
        map.centerOn(0, 0, 220);

        const availableLevels = Array.from(map.levels());

        setLevels(availableLevels);
        setActiveLevel(map.level());
      } catch (err) {
        console.error("Map initialization failed:", err);
        setError(err instanceof Error ? err.message : "Unknown error");
      }
    }

    initializeMap();

    return () => {
      cancelled = true;
      mapRef.current = null;
    };
  }, []);

  const levelChange = (level: number) => {
    if (!mapRef.current) return;

    mapRef.current.setLevel(level);
    setActiveLevel(level);
  };

  return (
    <div className="flex flex-col h-[100dvh] w-full overflow-hidden">
      <div className="flex-1 relative overflow-hidden">
        <canvas
          ref={canvasRef}
          id="map"
          className="block w-full h-full touch-none select-none"
        />
      </div>

      <div
        className="flex justify-center items-center gap-5 h-12 bg-[#2c313a] shrink-0 z-10"
        id="levels"
      >
        {levels.map((level) => (
          <button
            key={level}
            type="button"
            className={activeLevel === level ? "active" : ""}
            onClick={() => levelChange(level)}
          >
            Level {level}
          </button>
        ))}
      </div>

      {error && <div className="map-error">{error}</div>}
    </div>
  );
}

export default App;
