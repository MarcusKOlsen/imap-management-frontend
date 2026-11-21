import { Routes, Route, Navigate } from "react-router-dom";
import LoginTestComponent from "./LoginTestComponent";
import RoomTestComponent from "./RoomTestComponent";

export default function TestPage() {
  return (
    <div className="w-screen min-h-screen overflow-auto p-6">
      <nav className="mb-6 flex gap-4">
        <a href="/test/login">Login test</a>
        <a href="/test/rooms">Room test</a>
      </nav>

      <Routes>
        <Route path="login" element={<LoginTestComponent />} />
        <Route path="rooms" element={<RoomTestComponent />} />
        <Route path="*" element={<Navigate to="/test/login" replace />} />
      </Routes>
    </div>
  );
}