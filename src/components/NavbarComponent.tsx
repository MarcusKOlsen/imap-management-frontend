import { NavLink } from "react-router-dom";

export default function Navbar() {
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
        <button aria-label="Menu" className="flex flex-col gap-1 px-2">
          <span className="block h-0.5 w-6 bg-gray-800" />
          <span className="block h-0.5 w-6 bg-gray-800" />
          <span className="block h-0.5 w-6 bg-gray-800" />
        </button>
      </nav>
    </header>
  );
}
