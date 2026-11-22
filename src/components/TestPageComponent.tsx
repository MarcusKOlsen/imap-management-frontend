import { Routes, Route, Navigate } from "react-router-dom";
import LoginTestComponent from "./LoginTestComponent";
import RoomTestComponent from "./RoomTestComponent";
import IssueTestComponent from "./IssueTestComponent";

// Helper functions used in IssueTestComponent and RoomTestComponent
  export const _checkIfNumber = (value: string): number | undefined =>
    value.trim() === "" ? undefined : Number(value);

  // "" -> null, otherwise the value
  export const _nullableString = (value: string): string | null =>
    value.trim() === "" ? null : value;
  

  export const _nullableNumber = (value: string): number | null =>
    value.trim() === "" ? null : Number(value);
  
  
  export default function TestPage() {

  return (
    <div className="w-screen min-h-screen overflow-auto p-6">
      <nav className="mb-6 flex gap-4">
        <a href="/test/login">Login test</a>
        <a href="/test/rooms">Room test</a>
        <a href="/test/issue">Issue test</a>
      </nav>

      <Routes>
        <Route path="login" element={<LoginTestComponent />} />
        <Route path="rooms" element={<RoomTestComponent />} />
        <Route path="issue" element={<IssueTestComponent />} />
        <Route path="*" element={<Navigate to="/test/login" replace />} />
      </Routes>
    </div>
  );
}
