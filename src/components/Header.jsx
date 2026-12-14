import schoolConfig from "../school.config";

export default function Header({ darkMode, onThemeChange, isTeluguParent }) {
  return (
    <header className="topbar">
      <div className="school-lockup">
        <img className="header-school-logo" src={schoolConfig.schoolLogo} alt={`${schoolConfig.schoolName} logo`} />
        <div className="school-heading">
          <strong>{schoolConfig.schoolName}</strong>
          <small>{schoolConfig.appName} · {isTeluguParent ? "డిజిటల్ అనుసంధానం" : "CONNECTING DIGITALLY"}</small>
        </div>
      </div>
      <button className="theme-button" onClick={onThemeChange} type="button" aria-label={isTeluguParent ? "రంగుల రూపాన్ని మార్చండి" : "Change colour theme"}>
        {darkMode ? (isTeluguParent ? "☀ వెలుగు" : "☀ Light") : (isTeluguParent ? "☾ చీకటి" : "☾ Dark")}
      </button>
    </header>
  );
}