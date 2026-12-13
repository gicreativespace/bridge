export default function Header({ darkMode, onThemeChange }) {
  return (
    <header className="topbar">
      <div className="brand-lockup">
        <div className="brand-symbol" aria-hidden="true">B</div>
        <div>
          <strong>BRIDGE <span>by GI</span></strong>
          <small>DIGITALLY CONNECTING</small>
        </div>
      </div>
      <button className="theme-button" onClick={onThemeChange} type="button">
        {darkMode ? "☀ Light" : "☾ Dark"}
      </button>
    </header>
  );
}