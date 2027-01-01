import { useMemo, useState } from "react";
import schoolConfig from "../school.config";
import { getRoleQuote } from "../data/roleQuotes";
import ActionCard from "../shared/components/ActionCard";
import PageHeading from "../shared/components/PageHeading";
import roleDashboardConfig from "../roles/roleDashboardConfig";
import SocialRibbon from "../components/SocialRibbon";
import DemoStaffWorkspace from "../roles/principal/DemoStaffWorkspace";
import DemoClassesSubjectsWorkspace from "../roles/principal/DemoClassesSubjectsWorkspace";
import DemoStudentManagementWorkspace from "../roles/principal/DemoStudentManagementWorkspace";
import DemoPrincipalNoticesWorkspace from "../roles/principal/DemoPrincipalNoticesWorkspace";
import DemoReportsWorkspace from "../roles/principal/DemoReportsWorkspace";
import DemoInchargeStudentWorkspace from "../roles/incharge/DemoInchargeStudentWorkspace";
import DemoAttendanceWorkspace from "../roles/incharge/DemoAttendanceWorkspace";
import DemoTeacherWorkspace from "../roles/teacher/DemoTeacherWorkspace";
import DemoTimetableWorkspace from "../shared/components/DemoTimetableWorkspace";
import DemoClassHub from "../shared/components/DemoClassHub";
import { readDemoCollection } from "../shared/data/demoSchoolStore";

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
  Parents: "Your partnership with the school gives your children confidence to learn and grow."
};

export default function Dashboard({ role, onBack }) {
  const profile = useMemo(() => readProfile(role), [role]);
  const quote = useMemo(() => getRoleQuote(roleKeys[role]), [role]);
  const [activeModule, setActiveModule] = useState(null);
  const isTeluguParent = role === "Parents" && localStorage.getItem("bridge-parent-language") === "తెలుగు";
  const roleLabel = schoolConfig.roles.find((item) => item.id === role)?.label || role;
  const prefix = profile?.prefix && profile.prefix !== "None" ? `${profile.prefix} ` : "";
  const today = new Intl.DateTimeFormat("en-IN", { weekday:"long", day:"numeric", month:"long", year:"numeric" }).format(new Date());
  const dashboard = roleDashboardConfig[role] || { subtitle:"School workspace", overview:[], modules:[] };
  const modules = [["🏫", "Classes", "Explore class details based on your role", ["View available classes", "Open sections and subjects", "See permitted class information"]], ...dashboard.modules];

  return (
    <main className="welcome-wrap dashboard-wrap">
      <section className="bridge-dashboard">
        <div className="bridge-dashboard-topbar">
          <button className="bridge-dashboard-back" type="button" onClick={onBack}>← Back</button>
          <span className="bridge-dashboard-date">{today}</span>
        </div>
        <div className="bridge-dashboard-brand"><div className="bridge-dashboard-school">{schoolConfig.schoolName}</div></div>
        <section className="bridge-dashboard-hero" aria-label="Dashboard welcome">
          <div className="bridge-dashboard-identity">
            {profile?.photo ? <img className="dashboard-avatar" src={profile.photo} alt={profile.name || "Profile"} /> : <div className="dashboard-avatar dashboard-avatar-fallback">{profile?.name?.charAt(0)?.toUpperCase() || roleLabel.charAt(0)}</div>}
            <div className="dashboard-welcome-copy">
              <span className="dashboard-namaste">నమస్తే! <span>Namaste!</span></span>
              <h1>{prefix}{profile?.name || roleLabel}</h1>
              <span className="dashboard-role-label">{roleLabel}</span>
            </div>
          </div>
          <p className="bridge-dashboard-message">{welcomeMessages[role] || "Together, let us make every school day meaningful."}</p>
          {["Incharges", "Teachers"].includes(role) && <div className="bridge-dashboard-staff-id">Staff ID · <strong>{profile?.staffId || "Not linked"}</strong></div>}
        </section>
        {!activeModule ? (
          <>
            <PageHeading eyebrow={`${schoolConfig.schoolName} · ${roleLabel.toUpperCase()}`} title={role === "Principal" ? "Principal Dashboard" : "Your Dashboard"} description={dashboard.subtitle} />
            <section className="bridge-dashboard-overview" aria-label="Role overview">
              {dashboard.overview.map(([icon, title, description]) => <div className="bridge-overview-tile" key={title}><span aria-hidden="true">{icon}</span><div><strong>{title}</strong><small>{description}</small></div></div>)}
            </section>
            <section className="bridge-dashboard-modules" aria-label={`${roleLabel} dashboard sections`}>
              <div className="bridge-dashboard-section-heading"><h2>Quick Access</h2><span>{modules.length} sections</span></div>
              <div className="bridge-card-grid">
                {modules.map(([icon, title, description, items, badge]) => <ActionCard key={title} icon={icon} title={title} description={description} badge={badge} onClick={() => setActiveModule({ icon, title, description, items })} />)}
              </div>
            </section>
          </>
        ) : (
          <section className="bridge-module-preview">
            <button className="bridge-dashboard-back" type="button" onClick={() => setActiveModule(null)}>← Back to Dashboard</button>
            <PageHeading eyebrow={roleLabel.toUpperCase()} title={activeModule.title} description={activeModule.description} />
            {activeModule.title === "Classes"
              ? <DemoClassHub role={role} profileName={profile?.name || ""} staffId={profile?.staffId || ""} />
              : role === "Principal" && activeModule.title === "Staff & Roles"
                ? <DemoStaffWorkspace />
                : role === "Principal" && activeModule.title === "Classes & Subjects"
                  ? <DemoClassesSubjectsWorkspace />
                  : role === "Principal" && activeModule.title === "Timetable Setup"
                    ? <DemoTimetableWorkspace mode="principal" />
                    : role === "Principal" && activeModule.title === "Student Management"
                      ? <DemoStudentManagementWorkspace />
                      : role === "Principal" && activeModule.title === "Notices & Circulars"
                        ? <DemoPrincipalNoticesWorkspace />
                        : role === "Principal" && activeModule.title === "Reports & Insights"
                          ? <DemoReportsWorkspace />
                        : role === "Teachers" && activeModule.title === "My Timetable"
                        ? <DemoTimetableWorkspace mode="teacher" staffId={profile?.staffId || ""} />
                        : role === "Teachers" && ["Homework", "Notices"].includes(activeModule.title)
                          ? <DemoTeacherWorkspace moduleTitle={activeModule.title} staffId={profile?.staffId || ""} />
                          : role === "Incharges" && activeModule.title === "Attendance"
                            ? <DemoAttendanceWorkspace mode="incharge" staffId={profile?.staffId || ""} />
                            : role === "Principal" && activeModule.title === "Attendance Overview"
                              ? <DemoAttendanceWorkspace mode="principal" />
                              : role === "Parents" && activeModule.title === "Attendance"
                                ? <DemoAttendanceWorkspace mode="parent" profile={profile} />
                                : role === "Incharges" && ["Assigned Classes", "Student Records"].includes(activeModule.title)
                                  ? <DemoInchargeStudentWorkspace assignedStaffId={profile?.staffId || ""} />
                            : <div className="bridge-preview-panel"><span className="bridge-preview-label">DEMO MODULE PREVIEW</span><h2>What this section will include</h2><ul>{activeModule.items.map((item) => <li key={item}>{item}</li>)}</ul><p>Sample preview only. School records and actions will be enabled after secure authentication and database setup.</p></div>}
          </section>
        )}
        {quote && !activeModule && <section className="daily-quote-panel dashboard-thought"><span className="quote-day">{new Intl.DateTimeFormat("en", { weekday: "long" }).format(new Date())} · TODAY'S THOUGHT</span><h3>{quote.heading}</h3><p>{quote.message}</p><blockquote>“{quote.quote}”</blockquote></section>}
        <p className="bridge-dashboard-demo-note">DEMO MODE · Sample records are stored locally in this browser only. No cloud database is connected.</p>
        {!activeModule && <SocialRibbon isTeluguParent={isTeluguParent} />}
      </section>
    </main>
  );
}
