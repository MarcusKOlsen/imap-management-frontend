import MapComponent from "./components/MapComponent";
import TestPageComponent from "./components/Testing/TestPageComponent";
import ReportPage from "./pages/ReportPage";
import TrackerPage from "./pages/TrackerPage";
import AdminPage from "./pages/AdminPage";
import "./App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/admin" element={<AdminPage />} />
        <Route path="/track/:token?" element={<TrackerPage />} />
        <Route path="/report/:token?" element={<ReportPage />} />
        <Route path="/test/*" element={<TestPageComponent />} />
        <Route path="*" element={<MapComponent />} />
      </Routes>
    </BrowserRouter>
  );
}
