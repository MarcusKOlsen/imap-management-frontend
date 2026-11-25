import type { StaffRole } from "../api/types/auth";

export default function AdminPage() {
  // TODO: replace with real role from authService.getMe()
  const role: StaffRole = "superadmin";

  const isSuperadmin = role === "superadmin";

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
        </section>

        {/* WORKERS */}
        <section className="rounded border border-gray-400 bg-gray-50 p-3">
          <h2 className="mb-2 text-center text-lg font-medium">WORKERS</h2>
        </section>

        {/* ROOMS */}
        <section className="rounded border border-gray-400 bg-gray-50 p-3">
          <h2 className="mb-2 text-center text-lg font-medium">ROOMS</h2>
        </section>

        {/* SUPERADMIN (conditional) */}
        {isSuperadmin && (
          <aside className="rounded bg-[#F05B43] p-4 text-white">
            <h2 className="mb-2 text-center text-sm font-medium">
              SUPERADMIN
            </h2>
          </aside>
        )}
      </main>
    </div>
  );
}