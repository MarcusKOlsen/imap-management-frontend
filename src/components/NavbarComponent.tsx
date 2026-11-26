import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { authService } from "../api/services/authService";
import { authStorage } from "../api/authStorage";
import type { Me } from "../api/types/auth";

export default function NavbarComponent() {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const isLoggedIn = useSyncExternalStore(
    authStorage.subscribe,
    authStorage.isLoggedIn,
    () => false,
  );
  const [me, setMe] = useState<Me | null>(null);
  const [meError, setMeError] = useState<string | null>(null);

  useEffect(() => {
    setMe(null);
    setMeError(null);
    setMenuOpen(false);
  }, [isLoggedIn]);
  
  const shouldFetchMe = menuOpen && isLoggedIn && !me && !meError;
  const meLoading = shouldFetchMe;

  const handleLogout = () => {
    authService.logout();
    navigate("/", { replace: true });
  };

  // Click off close
  useEffect(() => {
    if (!menuOpen) return;
    const onClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, [menuOpen]);

  // Escape key close
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  // Load Me data in hamburger menu. I like writing hamburger in code comments
  useEffect(() => {
    if (!shouldFetchMe) return;

    let ignore = false;

    (async () => {
      try {
        const result = await authService.getMe();
        if (!ignore) setMe(result);
      } catch (err) {
        if (!ignore) {
          setMeError(err instanceof Error ? err.message : "Load user failed.");
        }
      }
    })();

    return () => {
      ignore = true;
    };
  }, [shouldFetchMe]);

  const navItemClass = ({ isActive }: { isActive: boolean }) =>
    `rounded px-4 py-1.5 text-sm ${
      isActive
        ? "bg-[#F05B43] text-white"
        : "border border-gray-500 text-gray-800"
    }`;

  return (
    <header className="flex items-center justify-between border-b border-gray-500 px-6 py-3">
      <NavLink to="/" className="text-2xl text-gray-600">
        LOGO
      </NavLink>

      <nav className="flex items-center gap-3">
        {isLoggedIn && (
          <>
            <NavLink to="/admin" className={navItemClass}>
              ADMIN
            </NavLink>
            <NavLink to="/mytickets" className={navItemClass}>
              MY TICKETS
            </NavLink>
          </>
        )}
        <NavLink to="/support" className={navItemClass}>
          SUPPORT
        </NavLink>

        <div className="relative" ref={menuRef}>
          <button
            aria-label="Menu"
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((v) => !v)}
            className="flex flex-col gap-1 px-2 py-2 cursor-pointer"
          >
            <span className="block h-0.5 w-6 bg-gray-800" />
            <span className="block h-0.5 w-6 bg-gray-800" />
            <span className="block h-0.5 w-6 bg-gray-800" />
          </button>
          
          {menuOpen && (
            <div
              role="menu"
              className="absolute right-0 z-10 mt-2 w-56 rounded border border-gray-300 bg-white shadow-md"
            >
              {isLoggedIn ? (
                <>
                  <div className="border-b border-gray-200 px-4 py-2">
                    {meLoading && <p className="text-xs text-gray-500">Loading…</p>}
                    {meError && <p className="text-xs text-red-600">{meError}</p>}
                    {me && (
                      <>
                        <p className="text-sm font-semibold text-gray-800">
                          {me.username}
                        </p>
                        <p className="text-xs capitalize text-gray-500">{me.role}</p>
                      </>
                    )}
                  </div>

                  <button
                    role="menuitem"
                    onClick={handleLogout}
                    className="w-full px-4 py-2 text-left text-sm text-gray-800 hover:bg-gray-100"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <button
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    navigate("/login");
                  }}
                  className="w-full px-4 py-2 text-left text-sm text-gray-800 hover:bg-gray-100"
                >
                  Login
                </button>
              )}
            </div>
          )}
        </div>
      </nav>
    </header>
  );
}
