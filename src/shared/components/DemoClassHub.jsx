import { useMemo, useState } from "react";
import { CLASS_NAMES, getSubjectsForClass } from "../data/classSubjectCatalog";

const STUDENT_KEY = "bridge-demo-incharge-students-v2";
const INCHARGE_CLASS_KEY = "bridge-demo-incharge-classes-v2";
const PRINCIPAL_CLASS_KEY = "bridge-demo-principal-classes-v1";

function read(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key) || "null") ?? fallback; }
  catch { return fallback; }
}

function makeClassRows(role) {
  const students = read(STUDENT_KEY, []);
  const inchargeSetup = read(INCHARGE_CLASS_KEY, []);
  const principalSetup = read(PRINCIPAL_CLASS_KEY, []);
  const setup = role === "Principal" ? principalSetup : inchargeSetup;
  const names = role === "Principal" ? CLASS_NAMES : [...new Set([
    ...inchargeSetup.map((item) => item.name),
    ...students.map((item) => item.className)
  ])];
  return names.map((name) => {
    const configured = setup.find((item) => item.name === name);
    const classStudents = students.filter((student) => student.className === name && student.status !== "Inactive");
    const sections = [...new Set([
      ...(configured?.sections || []),
      ...classStudents.map((student) => student.section).filter(Boolean)
    ])];
    return {
      name,
      sections,
      subjects: configured?.subjects || getSubjectsForClass(name),
      students: classStudents,
      count: classStudents.length
    };
  });
}

export default function DemoClassHub({ role }) {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(null);
  const rows = useMemo(() => makeClassRows(role), [role]);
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
    return <section className="bridge-class-hub">
      <div className="bridge-class-hub-intro"><span className="bridge-workspace-kicker">TEACHING WORKSPACE · DEMO VIEW</span><h2>My Classes</h2><p>Only classes assigned to your teacher profile will be displayed.</p></div>
      <div className="bridge-class-empty"><span>📚</span><strong>No class assignment connected yet</strong><p>Teacher-to-class and subject assignments will appear here after the Staff & Roles assignment data is connected.</p></div>
    </section>;
  }

  return <section className="bridge-class-hub">
    <div className="bridge-class-hub-intro"><span className="bridge-workspace-kicker">{role.toUpperCase()} · DEMO VIEW</span><h2>{role === "Principal" ? "School Classes" : role === "Incharges" ? "Managed Classes" : "Class Directory"}</h2><p>{role === "Principal" ? "School-wide class overview, sections, subjects and student records." : role === "Incharges" ? "Classes available in the current demo setup and imported student workbook." : "Class directory and high-level student strength for office administration."}</p></div>
    <label className="bridge-class-search"><span>⌕</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search class…" aria-label="Search classes" /></label>
    {rows.length === 0 ? <div className="bridge-class-empty"><span>🏫</span><strong>No classes added yet</strong><p>Use Assigned Classes to create class setup or upload the class-wise Excel workbook. Imported classes will appear here automatically.</p></div> : <>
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
