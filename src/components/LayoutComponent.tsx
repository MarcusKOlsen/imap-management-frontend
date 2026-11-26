// src/components/Layout.tsx
import { Outlet } from "react-router-dom";
import NavbarComponent from "./NavbarComponent";

export default function Layout() {
  return (
    <div className="min-h-screen bg-white text-gray-800">
      <NavbarComponent />
      <Outlet />
    </div>
  );
}
