import MapComponent from "./components/MapComponent";
import TestPageComponent from "./components/Testing/TestPageComponent";
import "./App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/test/*" element={<TestPageComponent />} />
        <Route path="*" element={<MapComponent />} />
      </Routes>
    </BrowserRouter>
  );
}
