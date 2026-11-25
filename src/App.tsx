import MapComponent from "./components/MapComponent";
import TestPageComponent from "./components/Testing/TestPageComponent";
import ProtectedRouteComponent from "./components/ProtectedRouteComponent";
import ReportPage from "./pages/ReportPage";
import LoginPage from "./pages/LoginPage";
import TrackerPage from "./pages/TrackerPage";
import AdminPage from "./pages/AdminPage";
import "./App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public */}
        <Route path="*" element={<MapComponent />} />
        <Route path="/report/:token?" element={<ReportPage />} />
        <Route path="/track/:token" element={<TrackerPage />} />
        <Route path="/login" element={<LoginPage />} />

        {/* Staff */}
        <Route path="/admin" element={<ProtectedRouteComponent><AdminPage /></ProtectedRouteComponent>} />
        <Route path="/test/*" element={<ProtectedRouteComponent><TestPageComponent /></ProtectedRouteComponent>} />
        
      </Routes>
    </BrowserRouter>
  );
}
