import { useEffect, useState } from "react";
import Header from "./components/Header";
import Footer from "./components/Footer";
import Welcome from "./pages/Welcome";

const roles = ["Principal", "Teachers", "Incharges", "Office Staff", "Parents"];

export default function App() {
  const [darkMode, setDarkMode] = useState(
    () => localStorage.getItem("bridge-theme") === "dark"
  );
  const [selectedRole, setSelectedRole] = useState(
    () => localStorage.getItem("bridge-role") || ""
  );
  const [showSplash, setShowSplash] = useState(true);

  useEffect(() => {
    document.documentElement.dataset.theme = darkMode ? "dark" : "light";
    localStorage.setItem("bridge-theme", darkMode ? "dark" : "light");
  }, [darkMode]);

  useEffect(() => {
    const timer = window.setTimeout(() => setShowSplash(false), 2400);
    return () => window.clearTimeout(timer);
  }, []);

  function chooseRole(role) {
    setSelectedRole(role);
    localStorage.setItem("bridge-role", role);
  }

  function switchRole() {
    setSelectedRole("");
    localStorage.removeItem("bridge-role");
  }

  return (
    <div className="app-shell">
      {showSplash ? (
        <main className="splash-screen" aria-label="Sri Viswa and BRIDGE">
          <img className="splash-school-logo" src="./sri-viswa-logo.webp" alt="Sri Viswa Educational Institutions" />
          <img className="splash-bridge-art" src="./bridge-splash.webp" alt="BRIDGE — Connecting Digitally by Godavari Creative Space" />
        </main>
      ) : (
        <>
          <Header darkMode={darkMode} onThemeChange={() => setDarkMode((value) => !value)} />
          <Welcome
            roles={roles}
            selectedRole={selectedRole}
            onChooseRole={chooseRole}
            onSwitchRole={switchRole}
          />
          <Footer />
        </>
      )}
    </div>
  );
}