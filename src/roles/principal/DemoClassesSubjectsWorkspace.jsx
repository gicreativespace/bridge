import { useEffect, useMemo, useState } from "react";
import { CLASS_NAMES, getSubjectsForClass } from "../../data/classSubjectCatalog";
import { readDemoCollection, writeDemoCollection } from "../../shared/data/demoSchoolStore";

const SECTIONS = ["A", "B", "C", "D"];
const STORAGE_KEY = "bridge-demo-principal-classes-v1";
const initialClasses = CLASS_NAMES.map((name) => ({
  name,
  sections: ["A"],
  subjects: [...getSubjectsForClass(name)]
}));

export default function DemoClassesSubjectsWorkspace() {
  const [classes, setClasses] = useState(() => { try { return readDemoCollection("principalClasses", JSON.parse(localStorage.getItem(STORAGE_KEY) || "null") || initialClasses); } catch { return initialClasses; } });
  useEffect(() => { writeDemoCollection("principalClasses", classes); }, [classes]);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(null);
  const [query, setQuery] = useState("");
  const [message, setMessage] = useState("");

  const visible = useMemo(() => classes.filter((item) =>
    `${item.name} ${item.incharge} ${item.sections.join(" ")} ${item.subjects.join(" ")}`.toLowerCase().includes(query.toLowerCase())
  ), [classes, query]);

  function openEdit(item) {
    setEditing(item.name);
    setForm({ ...item, sections: [...item.sections], subjects: [...item.subjects] });
    setMessage("");
  }

  function save(event) {
    event.preventDefault();
    if (!form.sections.length || !form.subjects.length) {
      setMessage("Select at least one section and one subject.");
      return;
    }
    setClasses((current) => current.map((item) => item.name === editing ? form : item));
    setEditing(null);
    setForm(null);
    setMessage(`${editing} setup updated in this demo.`);
  }

  function toggle(field, value) {
    setForm((current) => ({
      ...current,
      [field]: current[field].includes(value)
        ? current[field].filter((item) => item !== value)
        : [...current[field], value]
    }));
  }

  return (
    <section className="bridge-workspace">
      <div className="bridge-workspace-toolbar">
        <div><span className="bridge-workspace-kicker">DEMO DATA</span><h2>Classes & Subjects</h2><p>Manage class sections and class-wise subjects. Incharge class responsibility is assigned during Incharge profile creation.</p></div>
      </div>
      {message && <p className="bridge-workspace-message" role="status">{message}</p>}
      {form && (
        <form className="bridge-workspace-form" onSubmit={save}>
          <div className="bridge-workspace-form-heading"><h3>{editing} Setup</h3><button type="button" className="bridge-workspace-text-button" onClick={() => { setForm(null); setEditing(null); }}>Cancel</button></div>
          <label>Class<input value={form.name} readOnly /></label>
          <div className="bridge-workspace-assignment-group">
            <strong>Sections</strong>
            <div className="bridge-workspace-choice-grid">{SECTIONS.map((section) => <label className="bridge-workspace-choice" key={section}><input type="checkbox" checked={form.sections.includes(section)} onChange={() => toggle("sections", section)} />Section {section}</label>)}</div>
          </div>
          <div className="bridge-workspace-assignment-group">
            <strong>Subjects linked to {form.name}</strong>
            <div className="bridge-workspace-choice-grid">{getSubjectsForClass(form.name).map((subject) => <label className="bridge-workspace-choice" key={subject}><input type="checkbox" checked={form.subjects.includes(subject)} onChange={() => toggle("subjects", subject)} />{subject}</label>)}</div>
            {form.name === "Class 10" && <small className="bridge-workspace-footnote">Class 10 uses the complete Class 9 subject list.</small>}
          </div>
          <button className="bridge-workspace-primary" type="submit">Save Class Setup</button>
        </form>
      )}
      <div className="bridge-workspace-filters">
        <input aria-label="Search classes" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search class, section, subject or Incharge…" />
      </div>
      <div className="bridge-workspace-summary"><strong>{visible.length}</strong> classes configured</div>
      <div className="bridge-staff-list">
        {visible.map((item) => (
          <article className="bridge-staff-row" key={item.name}>
            <div className="bridge-staff-avatar" aria-hidden="true">{item.name.replace("Class ", "")}</div>
            <div className="bridge-staff-info">
              <strong>{item.name}</strong>
              <span>Sections: {item.sections.length ? item.sections.join(", ") : "Not set"}</span>
              <small>Incharge assignment: Set during Incharge profile creation · Subjects: {item.subjects.join(", ")}</small>
            </div>
            <div className="bridge-staff-actions"><button type="button" onClick={() => openEdit(item)}>Edit</button></div>
          </article>
        ))}
      </div>
      <p className="bridge-workspace-footnote">Demo only. These edits remain in the current page session. Incharge and teacher profiles are not yet connected to a shared database.</p>
    </section>
  );
}
