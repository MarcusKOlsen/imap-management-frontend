import MapComponent from "./components/MapComponent";
import TestPageComponent from "./components/Testing/TestPageComponent";
import ProtectedRouteComponent from "./components/ProtectedRouteComponent";
import LayoutComponent from "./components/LayoutComponent";

import ReportPage from "./pages/ReportPage";
import LoginPage from "./pages/LoginPage";
import TrackerPage from "./pages/TrackerPage";
import AdminPage from "./pages/AdminPage";
import SupportPage from "./pages/SupportPage";
import MyTicketsPage from "./pages/MyTicketsPage";
import MapPage from "./pages/MapPage";

import "./App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public with no navbar */}
        <Route path="/report/:token?" element={<ReportPage />} />
        <Route path="/track/:token" element={<TrackerPage />} />
        <Route path="/login" element={<LoginPage />} />

        {/* Navbar */}
        <Route element={<LayoutComponent />}>
          {/* Public */}
          <Route path="/" element={<MapPage />} />

          {/* Staff */}
          <Route
            path="/admin"
            element={
              <ProtectedRouteComponent>
                <AdminPage />
              </ProtectedRouteComponent>
            }
          />
          <Route
            path="/test/*"
            element={
              <ProtectedRouteComponent>
                <TestPageComponent />
              </ProtectedRouteComponent>
            }
          />
          <Route
            path="/mytickets"
            element={
              <ProtectedRouteComponent>
                {" "}
                <MyTicketsPage />{" "}
              </ProtectedRouteComponent>
            }
          />
          <Route
            path="/support"
            element={
              <ProtectedRouteComponent>
                {" "}
                <SupportPage />{" "}
              </ProtectedRouteComponent>
            }
          />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
