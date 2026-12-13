import { useMemo } from "react";
import schoolConfig from "../school.config";
import { getRoleQuote } from "../data/roleQuotes";

const roleKeys = { Principal:"principal", Teachers:"teachers", Incharges:"incharges", "Office Staff":"officeStaff", Parents:"parents" };
const profileKey = (role) => `bridge-profile-${role.toLowerCase().replace(/[^a-z]+/g, "-")}`;

function readProfile(role) {
  try { return JSON.parse(localStorage.getItem(profileKey(role)) || "null"); }
  catch { return null; }
}

const welcomeMessages = {
  Principal: "Your leadership helps shape a caring, confident and successful school community.",
  Teachers: "Your dedication inspires curiosity, builds confidence and makes learning meaningful every day.",
  Incharges: "Your coordination and support help every school activity move forward smoothly.",
  "Office Staff": "Your care, accuracy and service keep the school connected and organised.",
  Parents: "Your partnership with the school gives your child the confidence to learn and grow."
};

export default function Dashboard({ role, onBack, onSwitchRole }) {
  const profile = useMemo(() => readProfile(role), [role]);
  const quote = useMemo(() => getRoleQuote(roleKeys[role]), [role]);
  const roleLabel = schoolConfig.roles.find((item) => item.id === role)?.label || role;
  const prefix = profile?.prefix && profile.prefix !== "None" ? `${profile.prefix} ` : "";
  return (
    <main className="welcome-wrap dashboard-wrap">
      <section className="dashboard-page">
        <div className="dashboard-school-name">{schoolConfig.schoolName}</div>
        <div className="dashboard-welcome-hero">
          {profile?.photo ? <img className="dashboard-avatar" src={profile.photo} alt={profile.name || "Profile"} /> : <div className="dashboard-avatar dashboard-avatar-fallback">{profile?.name?.charAt(0)?.toUpperCase() || roleLabel.charAt(0)}</div>}
          <div className="dashboard-welcome-copy">
            <span className="dashboard-namaste">నమస్తే! <span>Namaste!</span></span>
            <h1>Respected {prefix}{profile?.name || roleLabel}</h1>
            <span className="dashboard-role-label">{roleLabel}</span>
          </div>
        </div>
        <div className="dashboard-message">
          <span className="dashboard-kicker">{schoolConfig.schoolName} · SCHOOL FAMILY</span>
          <h2>Namaste, {roleLabel}!</h2>
          <p>{welcomeMessages[role] || "Together, let us make every school day meaningful."}</p>
        </div>
        {quote && <div className="daily-quote-panel dashboard-thought">
          <span className="quote-day">{new Intl.DateTimeFormat("en", { weekday: "long" }).format(new Date())} · TODAY'S THOUGHT</span>
          <h3>{quote.heading}</h3>
          <p>{quote.message}</p>
          <blockquote>“{quote.quote}”</blockquote>
        </div>}
        <div className="dashboard-preview-note">Dashboard design preview · Secure authentication is not connected yet.</div>
        <div className="dashboard-actions">
          <button className="secondary-action-button" type="button" onClick={onBack}>Back to Login</button>
          <button className="text-button" type="button" onClick={onSwitchRole}>Switch Role</button>
        </div>
      </section>
    </main>
  );
}
