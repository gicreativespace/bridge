import { useMemo } from "react";
import schoolConfig from "../school.config";
import { getRoleQuote } from "../data/roleQuotes";
import ActionCard from "../shared/components/ActionCard";
import PageHeading from "../shared/components/PageHeading";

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

const roleModules = {
  Principal: [
    ["🏫", "School Overview", "School profile, daily activity and key updates"],
    ["👥", "Staff & Roles", "Staff directory, role access and responsibilities"],
    ["📚", "Classes & Subjects", "Class structure, sections and subject setup"],
    ["📊", "Reports & Insights", "Attendance, academics and school summaries"],
    ["📢", "Notices & Circulars", "School-wide announcements and communication"],
    ["⚙️", "School Settings", "School configuration and preferences"]
  ],
  Teachers: [
    ["🗓️", "My Timetable", "Daily periods and teaching schedule"],
    ["🏫", "My Classes", "Assigned classes and student lists"],
    ["📝", "Attendance", "Class attendance and daily records"],
    ["📖", "Learning & Homework", "Lessons, classwork and homework"],
    ["📊", "Student Progress", "Learning progress and assessment records"],
    ["📢", "Notices", "School updates and teacher communication"]
  ],
  Incharges: [
    ["🏫", "Assigned Classes", "Classes and sections under your care"],
    ["👥", "Student Records", "Student information and class lists"],
    ["📝", "Attendance Review", "Review class attendance status"],
    ["📚", "Academic Coordination", "Class activities and academic follow-up"],
    ["📢", "Notices", "Important school and class updates"]
  ],
  "Office Staff": [
    ["🗂️", "Student Administration", "Admissions and student records"],
    ["👩‍🏫", "Staff Directory", "Staff information and contact records"],
    ["📄", "Certificates & Documents", "School document requests and records"],
    ["💳", "Fee Records", "Fee entries and payment status"],
    ["📢", "Notices", "Office announcements and updates"]
  ],
  Parents: [
    ["👧", "My Children", "View linked children and their school details"],
    ["📝", "Attendance", "View attendance updates"],
    ["📖", "Learning Diary", "Homework, learning activities and updates"],
    ["📢", "School Notices", "Read important school announcements"],
    ["✉️", "Leave Requests", "View and submit leave requests"]
  ]
};

export default function Dashboard({ role, onBack, onSwitchRole }) {
  const profile = useMemo(() => readProfile(role), [role]);
  const quote = useMemo(() => getRoleQuote(roleKeys[role]), [role]);
  const roleLabel = schoolConfig.roles.find((item) => item.id === role)?.label || role;
  const prefix = profile?.prefix && profile.prefix !== "None" ? `${profile.prefix} ` : "";
  const today = new Intl.DateTimeFormat("en-IN", { weekday:"long", day:"numeric", month:"long", year:"numeric" }).format(new Date());
  const modules = roleModules[role] || [];
  return (
    <main className="welcome-wrap dashboard-wrap">
      <section className="bridge-dashboard">
        <div className="bridge-dashboard-brand">
          <div className="bridge-dashboard-school">{schoolConfig.schoolName}</div>
          <span className="bridge-dashboard-date">{today}</span>
        </div>

        <section className="bridge-dashboard-hero" aria-label="Dashboard welcome">
          <div className="bridge-dashboard-identity">
            {profile?.photo
              ? <img className="dashboard-avatar" src={profile.photo} alt={profile.name || "Profile"} />
              : <div className="dashboard-avatar dashboard-avatar-fallback">{profile?.name?.charAt(0)?.toUpperCase() || roleLabel.charAt(0)}</div>}
            <div className="dashboard-welcome-copy">
              <span className="dashboard-namaste">నమస్తే! <span>Namaste!</span></span>
              <h1>{prefix}{profile?.name || roleLabel}</h1>
              <span className="dashboard-role-label">{roleLabel}</span>
            </div>
          </div>
          <p className="bridge-dashboard-message">{welcomeMessages[role] || "Together, let us make every school day meaningful."}</p>
        </section>

        <PageHeading
          eyebrow={`${schoolConfig.schoolName} · ${roleLabel.toUpperCase()}`}
          title="Your Dashboard"
          description="Choose a section to view the tools planned for your role."
        />

        <section className="bridge-dashboard-modules" aria-label={`${roleLabel} dashboard sections`}>
          <div className="bridge-card-grid">
            {modules.map(([icon, title, description]) => (
              <ActionCard key={title} icon={icon} title={title} description={description} disabled ariaLabel={`${title} — coming soon`} />
            ))}
          </div>
        </section>

        {quote && <section className="daily-quote-panel dashboard-thought">
          <span className="quote-day">{new Intl.DateTimeFormat("en", { weekday: "long" }).format(new Date())} · TODAY'S THOUGHT</span>
          <h3>{quote.heading}</h3>
          <p>{quote.message}</p>
          <blockquote>“{quote.quote}”</blockquote>
        </section>}

        <p className="bridge-dashboard-demo-note">Demo preview · These sections are visual placeholders. Authentication, Firestore and module actions are not connected.</p>
        <div className="dashboard-actions bridge-dashboard-actions">
          <button className="secondary-action-button" type="button" onClick={onBack}>Back to Login</button>
          <button className="text-button" type="button" onClick={onSwitchRole}>Switch Role</button>
        </div>
      </section>
    </main>
  );
}
