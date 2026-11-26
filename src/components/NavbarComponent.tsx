import { useEffect, useRef, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { authService } from "../api/services/authService";

export default function NavbarComponent() {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(
    () => !!localStorage.getItem("accessToken")
  );
  const menuRef = useRef<HTMLDivElement>(null);

  const handleLogout = () => {
    authService.logout();
    setIsLoggedIn(false);
    setMenuOpen(false);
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
        <NavLink to="/admin" className={navItemClass}>
          ADMIN
        </NavLink>
        <NavLink to="/mytickets" className={navItemClass}>
          MY TICKETS
        </NavLink>
        <NavLink to="/support" className={navItemClass}>
          SUPPORT
        </NavLink>

        <div className="relative" ref={menuRef}>
          <button
            aria-label="Menu"
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((v) => !v)}
            className="flex flex-col gap-1 px-2 py-2"
          >
            <span className="block h-0.5 w-6 bg-gray-800" />
            <span className="block h-0.5 w-6 bg-gray-800" />
            <span className="block h-0.5 w-6 bg-gray-800" />
          </button>

          {menuOpen && (
            <div
              role="menu"
              className="absolute right-0 z-10 mt-2 w-40 rounded border border-gray-300 bg-white shadow-md"
            >
              { isLoggedIn && 
              <button
                role="menuitem"
                onClick={handleLogout}
                className="w-full px-4 py-2 text-left text-sm text-gray-800 hover:bg-gray-100"
              >
                Logout
              </button>
              }
            </div>
          )}
        </div>
      </nav>
    </header>
  );
}