import { useEffect } from "react";
import "./App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Toaster } from "sonner";
import Dashboard from "./pages/Dashboard";
import Investigation from "./pages/Investigation";
import History from "./pages/History";
import Scanlines from "./components/Scanlines";
import Header from "./components/Header";

function App() {
  useEffect(() => {
    document.title = "NEXUS-OSINT // Ontario Investigation Console";
  }, []);

  return (
    <div className="App min-h-screen relative">
      <Scanlines />
      <BrowserRouter>
        <Header />
        <main className="relative z-10 pb-12">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/investigation/:id" element={<Investigation />} />
            <Route path="/history" element={<History />} />
          </Routes>
        </main>
      </BrowserRouter>
      <Toaster
        theme="dark"
        position="top-right"
        toastOptions={{
          style: {
            background: "rgba(5,6,15,0.95)",
            border: "1px solid rgba(0,240,255,0.4)",
            color: "#00F0FF",
            fontFamily: "JetBrains Mono, monospace",
            borderRadius: 0,
          },
        }}
      />
    </div>
  );
}

export default App;
