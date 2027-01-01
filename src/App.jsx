import { useEffect, useState } from "react";
import Header from "./components/Header";
import Footer from "./components/Footer";
import SocialRibbon from "./components/SocialRibbon";
import Welcome from "./pages/Welcome";
import Dashboard from "./pages/Dashboard";
import schoolConfig from "./school.config";

const roles = schoolConfig.roles.map((role) => role.id);

export default function App() {
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem("bridge-theme") === "dark");
  const [selectedRole, setSelectedRole] = useState(() => localStorage.getItem("bridge-role") || "");
  const [parentLanguage, setParentLanguage] = useState(() => localStorage.getItem("bridge-parent-language") || "English");
  const isTeluguParent = selectedRole === "Parents" && parentLanguage === "తెలుగు";
  const [showSplash, setShowSplash] = useState(true);
  const [demoDashboardRole, setDemoDashboardRole] = useState("");
  const [installPrompt, setInstallPrompt] = useState(null);
  const [isAppInstalled, setIsAppInstalled] = useState(false);

  useEffect(() => {
    document.title = schoolConfig.appName;
  }, []);

  useEffect(() => {
    const standalone = window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
    setIsAppInstalled(standalone);
    const handleBeforeInstallPrompt = (event) => {
      event.preventDefault();
      setInstallPrompt(event);
    };
    const handleAppInstalled = () => {
      setIsAppInstalled(true);
      setInstallPrompt(null);
    };
    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener("appinstalled", handleAppInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, []);

  async function handleInstallApp() {
    if (!installPrompt) return;
    const promptEvent = installPrompt;
    setInstallPrompt(null);
    await promptEvent.prompt();
    const choice = await promptEvent.userChoice;
    if (choice?.outcome === "accepted") setIsAppInstalled(true);
  }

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
    setDemoDashboardRole("");
    setSelectedRole("");
    localStorage.removeItem("bridge-role");
  }

  return (
    <div className="app-shell" lang={isTeluguParent ? "te" : "en"}>
      {showSplash && (
        <main className="splash-screen" aria-label={`${schoolConfig.schoolName} and BRIDGE`}>
          <div className="splash-glow splash-glow-one" />
          <div className="splash-glow splash-glow-two" />
          <div className="splash-topline">
            <span className="splash-eyebrow">A SMART SCHOOL EXPERIENCE</span>
            <span className="splash-live-dot" aria-hidden="true" />
          </div>
          <section className="splash-identity">
            <div className="splash-crest-wrap">
              <img className="splash-school-logo" src={schoolConfig.schoolLogo} alt={`${schoolConfig.schoolName} logo`} />
            </div>
            <p className="splash-welcome-label">WELCOME TO</p>
            <h1 className="splash-school-name">{schoolConfig.schoolName}</h1>
            <p className="splash-school-caption">A place to learn, grow & shine</p>
          </section>
          <div className="splash-building-frame">
            <div className="splash-image-shine" />
            <img className="splash-building-image" src={schoolConfig.buildingImage} alt={`${schoolConfig.schoolName} school building`} />
          </div>
          <div className="splash-bottom">
            <div className="splash-divider"><span /></div>
            <img className="splash-bridge-logo" src={schoolConfig.bridgeLogo} alt={`${schoolConfig.appName} logo`} />
            <p className="splash-tagline">{schoolConfig.tagline}</p>
            <span className="splash-powered">POWERED BY GODAVARI CREATIVE SPACE</span>
          </div>
        </main>
      )}
      {!showSplash && (
        <>
          <Header darkMode={darkMode} onThemeChange={() => setDarkMode(value => !value)} isTeluguParent={isTeluguParent} canInstall={!isAppInstalled && Boolean(installPrompt)} onInstall={handleInstallApp} />
          {demoDashboardRole ? <Dashboard role={demoDashboardRole} onBack={() => setDemoDashboardRole("")} onSwitchRole={switchRole} /> : <Welcome roles={roles} selectedRole={selectedRole} onChooseRole={chooseRole} onSwitchRole={switchRole} onDemoLogin={setDemoDashboardRole} parentLanguage={parentLanguage} onParentLanguageChange={(language) => { setParentLanguage(language); localStorage.setItem("bridge-parent-language", language); }} />}
          <SocialRibbon isTeluguParent={isTeluguParent} />
          <Footer isTeluguParent={isTeluguParent} />
        </>
      )}
    </div>
  );
}