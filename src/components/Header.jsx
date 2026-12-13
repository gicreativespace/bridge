import schoolConfig from "../school.config";

export default function Header({ darkMode, onThemeChange }) {
  return (
    <header className="topbar">
      <div className="school-lockup">
        <img className="header-school-logo" src={schoolConfig.schoolLogo} alt={`${schoolConfig.schoolName} logo`} />
        <div className="school-heading">
          <strong>{schoolConfig.schoolName}</strong>
          <small>{schoolConfig.appName} · {schoolConfig.tagline}</small>
        </div>
      </div>
      <button className="theme-button" onClick={onThemeChange} type="button" aria-label="Change colour theme">
        {darkMode ? "☀ Light" : "☾ Dark"}
      </button>
    </header>
  );
}