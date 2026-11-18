
import MapComponent from "./components/MapComponent";
import LoginTestComponent from "./components/LoginTestComponent";
import "./App.css";

function App() {
  return (
    <div className="w-screen h-screen overflow-hidden">
      <LoginTestComponent />
      <MapComponent />
    </div>
  );
}

export default App;
