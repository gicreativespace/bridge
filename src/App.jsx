import { useEffect, useState } from "react";
import Header from "./components/Header";
import Footer from "./components/Footer";
import Welcome from "./pages/Welcome";
import schoolConfig from "./school.config";

const roles = ["Principal", "Teachers", "Incharges", "Office Staff", "Parents"];

export default function App() {
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem("bridge-theme") === "dark");
  const [selectedRole, setSelectedRole] = useState(() => localStorage.getItem("bridge-role") || "");
  const [showSplash, setShowSplash] = useState(true);

  useEffect(() => {
    document.documentElement.dataset.theme = darkMode ? "dark" : "light";
    localStorage.setItem("bridge-theme", darkMode ? "dark" : "light");
  }, [darkMode]);

  useEffect(() => {
    const timer = window.setTimeout(() => setShowSplash(false), 2600);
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
      {showSplash && (
        <main className="splash-screen" aria-label={`${schoolConfig.schoolName} and BRIDGE`}>
          <img className="splash-school-logo" src={schoolConfig.schoolLogo} alt={`${schoolConfig.schoolName} logo`} />
          <img className="splash-building-image" src={schoolConfig.buildingImage} alt="Sri Viswa E.M. School building" />
          <img className="splash-bridge-logo" src={schoolConfig.bridgeLogo} alt={`${schoolConfig.appName} logo`} />
        </main>
      )}
      {!showSplash && (
        <>
          <Header darkMode={darkMode} onThemeChange={() => setDarkMode(value => !value)} />
          <Welcome roles={roles} selectedRole={selectedRole} onChooseRole={chooseRole} onSwitchRole={switchRole} />
          <Footer />
        </>
      )}
    </div>
  );
}