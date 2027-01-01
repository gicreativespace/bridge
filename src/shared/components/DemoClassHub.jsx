import { useMemo, useState } from "react";
import { CLASS_NAMES, getSubjectsForClass } from "../../data/classSubjectCatalog";
import { readDemoCollection } from "../data/demoSchoolStore";

function makeClassRows(role, staffId = "") {
  const students = readDemoCollection("students", []);
  const inchargeSetup = readDemoCollection("inchargeClasses", []);
  const principalSetup = readDemoCollection("principalClasses", []);
  const setup = role === "Principal" ? principalSetup : inchargeSetup;
  const incharge = role === "Incharges" ? readDemoCollection("staff", []).find((person) => person.id === staffId && person.role === "Incharge" && person.status === "Active") : null;
  const assignments = incharge?.assignments || [];
  const names = role === "Principal" ? CLASS_NAMES : role === "Incharges" ? assignments.map((item) => item.className) : [...new Set([
    ...inchargeSetup.map((item) => item.name),
    ...students.map((item) => item.className)
  ])];
  return names.map((name) => {
    const configured = setup.find((item) => item.name === name);
    const assignment = role === "Incharges" ? assignments.find((item) => item.className === name) : null;
    const classStudents = students.filter((student) => student.className === name && student.status !== "Inactive" && (role !== "Incharges" || (assignment?.sections || []).includes(student.section)));
    const sections = [...new Set([
      ...(configured?.sections || []),
      ...classStudents.map((student) => student.section).filter(Boolean)
    ])];
    return {
      name,
      sections: role === "Incharges" ? (assignment?.sections || []) : sections,
      subjects: configured?.subjects || getSubjectsForClass(name),
      students: classStudents,
      count: classStudents.length
    };
  });
}

export default function DemoClassHub({ role, profileName = "", staffId = "" }) {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(null);
  const rows = useMemo(() => makeClassRows(role, staffId), [role, staffId]);
  const filtered = rows.filter((item) => item.name.toLowerCase().includes(query.toLowerCase()));
  const canSeeStudents = role === "Principal" || role === "Incharges";
  const isParent = role === "Parents";
  const isTeacher = role === "Teachers";
  const isOffice = role === "Office Staff";

  if (isParent) {
    return <section className="bridge-class-hub">
      <div className="bridge-class-hub-intro"><span className="bridge-workspace-kicker">MY FAMILY · DEMO VIEW</span><h2>Children's Classes</h2><p>Only classes connected to your verified parent profile will appear here.</p></div>
      <div className="bridge-class-empty"><span>👨‍👩‍👧</span><strong>No linked child in this demo</strong><p>Parent profile linking will populate your children's class, section and roll details here. Other students' records are never shown.</p></div>
    </section>;
  }

  if (isTeacher) {
    const normaliseName = (value) => String(value || "").trim().toLocaleLowerCase();
    const teacherProfiles = readDemoCollection("staff", []).filter((person) =>
      person.role === "Teacher" && person.status === "Active" &&
      normaliseName(person.name) === normaliseName(profileName)
    );
    const assignmentMap = new Map();
    teacherProfiles.forEach((person) => (person.assignments || []).forEach((assignment) => {
      const current = assignmentMap.get(assignment.className) || { name: assignment.className, subjects: [] };
      current.subjects = [...new Set([...current.subjects, ...(assignment.subjects || [])])];
      assignmentMap.set(assignment.className, current);
    }));
    const teacherRows = [...assignmentMap.values()].sort((a, b) =>
      Number(a.name.replace("Class ", "")) - Number(b.name.replace("Class ", ""))
    );
    return <section className="bridge-class-hub">
      <div className="bridge-class-hub-intro"><span className="bridge-workspace-kicker">TEACHING WORKSPACE · DEMO VIEW</span><h2>My Classes</h2><p>Classes and subjects assigned to {profileName || "your teacher profile"}.</p></div>
      {teacherRows.length ? <>
        <div className="bridge-class-hub-summary"><strong>{teacherRows.length}</strong><span>assigned classes</span><span className="bridge-class-total">{teacherRows.reduce((sum, item) => sum + item.subjects.length, 0)} subject assignments</span></div>
        <div className="bridge-class-grid">
          {teacherRows.map((item, index) => <button type="button" className={selected?.name === item.name ? "bridge-class-card is-selected" : "bridge-class-card"} key={item.name} onClick={() => setSelected(item)}>
            <span className="bridge-class-card-icon">{["📘","📗","📙","📕","📒"][index % 5]}</span><strong>{item.name}</strong>
            <span>{item.subjects.length ? item.subjects.join(" · ") : "No subjects assigned"}</span>
            <small>{item.subjects.length} subjects</small>
          </button>)}
        </div>
        {selected && teacherRows.some((item) => item.name === selected.name) && <section className="bridge-class-detail">
          <div className="bridge-class-detail-heading"><div><span className="bridge-workspace-kicker">MY TEACHING ASSIGNMENT</span><h3>{selected.name}</h3></div><button type="button" onClick={() => setSelected(null)} aria-label="Close class details">✕</button></div>
          <div className="bridge-class-detail-block"><strong>Assigned Subjects</strong><p>{selected.subjects?.length ? selected.subjects.join(" · ") : "No subjects assigned"}</p></div>
        </section>}
      </> : <div className="bridge-class-empty"><span>📚</span><strong>No class assignment found</strong><p>{profileName ? "Check that your Teacher profile name matches the name entered by the Principal in Staff & Roles, and that the profile is Active." : "Complete your teacher profile first. Your assigned classes and subjects will appear here."}</p></div>}
      <p className="bridge-workspace-footnote">Demo view only. Assignments are read from the shared staff data saved on this device. Final access will be linked to verified staff identity and server permissions.</p>
    </section>;
  }

  return <section className="bridge-class-hub">
    <div className="bridge-class-hub-intro"><span className="bridge-workspace-kicker">{role.toUpperCase()} · DEMO VIEW</span><h2>{role === "Principal" ? "School Classes" : role === "Incharges" ? "Managed Classes" : "Class Directory"}</h2><p>{role === "Principal" ? "School-wide class overview, sections, subjects and student records." : role === "Incharges" ? "Only the classes and sections assigned to your selected Incharge Staff ID." : "Class directory and high-level student strength for office administration."}</p></div>
    <label className="bridge-class-search"><span>⌕</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search class…" aria-label="Search classes" /></label>
    {rows.length === 0 ? <div className="bridge-class-empty"><span>🏫</span><strong>No classes added yet</strong><p>Ask the Principal to assign classes and sections to your Incharge Staff ID. Only assigned records will appear here.</p></div> : <>
      <div className="bridge-class-hub-summary"><strong>{filtered.length}</strong><span>classes {query ? "found" : "available"}</span><span className="bridge-class-total">{rows.reduce((sum, item) => sum + item.count, 0)} active students in demo</span></div>
      <div className="bridge-class-grid">
        {filtered.map((item, index) => <button type="button" className={selected?.name === item.name ? "bridge-class-card is-selected" : "bridge-class-card"} key={item.name} onClick={() => setSelected(item)}>
          <span className="bridge-class-card-icon">{["📘","📗","📙","📕","📒"][index % 5]}</span><strong>{item.name}</strong>
          <span>{item.sections.length ? `Sections ${item.sections.join(", ")}` : "Sections not set"}</span>
          <small>{item.count} active students</small>
        </button>)}
      </div>
    </>}
    {selected && <section className="bridge-class-detail">
      <div className="bridge-class-detail-heading"><div><span className="bridge-workspace-kicker">CLASS OVERVIEW</span><h3>{selected.name}</h3></div><button type="button" onClick={() => setSelected(null)} aria-label="Close class details">✕</button></div>
      <div className="bridge-class-detail-stats"><div><strong>{selected.sections.length}</strong><span>Sections</span></div><div><strong>{selected.count}</strong><span>Active students</span></div><div><strong>{selected.subjects.length}</strong><span>Subjects</span></div></div>
      <div className="bridge-class-detail-block"><strong>Sections</strong><p>{selected.sections.length ? selected.sections.join(" · ") : "No sections configured"}</p></div>
      <div className="bridge-class-detail-block"><strong>Subjects</strong><p>{selected.subjects.length ? selected.subjects.join(" · ") : "No subjects configured"}</p></div>
      {canSeeStudents && <div className="bridge-class-detail-block"><strong>Student list</strong>{selected.students.length ? <div className="bridge-class-student-list">{selected.students.map((student) => <div key={student.id}><span>{student.rollNumber}</span><div><strong>{student.studentName}</strong><small>{student.id}{student.section ? ` · Section ${student.section}` : ""}</small></div><small>{student.status}</small></div>)}</div> : <p>No student records imported for this class yet.</p>}</div>}
      {isOffice && <p className="bridge-class-permission-note">Office view shows class-level totals only. Student details are available only through authorised student-administration workflows.</p>}
    </section>}
    <p className="bridge-workspace-footnote">Demo data is stored on this device only. Role-based assignments and secure access controls will be enforced when authentication and the school database are connected.</p>
  </section>;
}
