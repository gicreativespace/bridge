import schoolConfig from "../school.config";

export default function Header({ darkMode, onThemeChange, isTeluguParent, canInstall, onInstall }) {
  return (
    <header className="topbar">
      <div className="school-lockup">
        <img className="header-school-logo" src={schoolConfig.schoolLogo} alt={`${schoolConfig.schoolName} logo`} />
        <div className="school-heading">
          <strong>{schoolConfig.schoolName}</strong>
          <small>{schoolConfig.appName} · {isTeluguParent ? "డిజిటల్ అనుసంధానం" : schoolConfig.tagline}</small>
        </div>
      </div>
      {canInstall && <button className="install-button" onClick={onInstall} type="button" aria-label={isTeluguParent ? "యాప్‌ను ఇన్‌స్టాల్ చేయండి" : "Install app"}><span aria-hidden="true">↓</span> {isTeluguParent ? "ఇన్‌స్టాల్" : "Install"}</button>}
      <button className="theme-button" onClick={onThemeChange} type="button" aria-label={isTeluguParent ? "రంగుల రూపాన్ని మార్చండి" : "Change colour theme"}>
        {darkMode ? (isTeluguParent ? "☀ వెలుగు" : "☀ Light") : (isTeluguParent ? "☾ చీకటి" : "☾ Dark")}
      </button>
    </header>
  );
}