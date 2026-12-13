export default function Header({ darkMode, onThemeChange }) {
  return (
    <header className="topbar">
      <div className="school-lockup">
        <img className="header-school-logo" src="./sri-viswa-logo.webp" alt="Sri Viswa logo" />
        <div className="school-heading">
          <strong>SRI VISWA</strong>
          <small>BRIDGE <span>by GI</span> · DIGITALLY CONNECTING</small>
        </div>
      </div>
      <button className="theme-button" onClick={onThemeChange} type="button" aria-label="Change colour theme">
        {darkMode ? "☀ Light" : "☾ Dark"}
      </button>
    </header>
  );
}