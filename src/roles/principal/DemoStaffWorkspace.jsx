import { useEffect, useMemo, useState } from "react";
import { CLASS_NAMES, getSubjectsForClass } from "../../data/classSubjectCatalog";
import { readDemoCollection, writeDemoCollection } from "../../shared/data/demoSchoolStore";

const ROLES = ["Teacher", "Incharge", "Office Staff"];
const PREFIX = { Teacher: "Teacher", Incharge: "Incharge", "Office Staff": "Office" };
const CLASSES = CLASS_NAMES;
const IMPORTED_CLASS_KEY = "bridge-demo-incharge-classes-v2";
const IMPORTED_STUDENT_KEY = "bridge-demo-incharge-students-v2";
const STAFF_STORAGE_KEY = "bridge-demo-staff-v1";
const COUNTER_STORAGE_KEY = "bridge-demo-staff-id-counters-v1";

function readStored(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key) || "null") ?? fallback; }
  catch { return fallback; }
}

function getAvailableClasses() {
  const configured = readStored(IMPORTED_CLASS_KEY, []).map((item) => item.name).filter(Boolean);
  const imported = readStored(IMPORTED_STUDENT_KEY, []).map((item) => item.className).filter(Boolean);
  const names = [...new Set([...configured, ...imported])];
  return (names.length ? names : CLASS_NAMES).sort((a, b) => Number(a.replace("Class ", "")) - Number(b.replace("Class ", "")));
}
const SECTIONS = ["A", "B", "C", "D"];
const OFFICE_RESPONSIBILITIES = ["School Office", "Admissions & Student Records", "Certificates & Documents", "Fee Records", "General Administration"];

const initialStaff = [
  { id: "Teacher01", name: "Sample Teacher", role: "Teacher", gender: "Female", dob: "1990-08-15", assignments: [{ className: "Class 1", subjects: ["Telugu", "English"] }], responsibility: "", status: "Active" },
  { id: "Incharge01", name: "Sample Incharge", role: "Incharge", gender: "Male", dob: "1988-05-12", assignments: [{ className: "Class 1", sections: ["A"] }], responsibility: "", status: "Active" },
  { id: "Office01", name: "Sample Office Staff", role: "Office Staff", gender: "Female", dob: "1992-11-03", assignments: [], responsibility: "School Office", status: "Active" }
];

const emptyForm = {
  name: "", role: "Teacher", gender: "", dob: "", assignments: [],
  responsibility: "", status: "Active"
};

function formatDobCode(dob) {
  if (!dob) return "";
  const [year, month, day] = dob.split("-");
  if (!year || !month || !day) return "";
  return `${day}${month}${year.slice(-2)}`;
}

function getInitialPassword(dob) {
  const code = formatDobCode(dob);
  if (!code) return "";
  return String(919720 - Number(code)).padStart(6, "0");
}

function getInitialIdCounters(staff, saved = {}) {
  return Object.fromEntries(ROLES.map((role) => {
    const prefix = PREFIX[role];
    const highest = staff.reduce((max, person) => {
      if (person.role !== role) return max;
      const suffix = person.id.startsWith(prefix) ? Number(person.id.slice(prefix.length)) : 0;
      return Number.isFinite(suffix) ? Math.max(max, suffix) : max;
    }, 0);
    return [role, Math.max(highest + 1, Number(saved?.[role]) || 1)];
  }));
}
function assignmentSummary(person) {
  if (person.role === "Teacher") {
    return (person.assignments || []).map((item) => `${item.className}: ${(item.subjects || []).join(", ")}`).join(" · ");
  }
  if (person.role === "Incharge") {
    return (person.assignments || []).map((item) => `${item.className} · Section ${(item.sections || []).join(", ")}`).join(" · ");
  }
  return person.responsibility || "No responsibility selected";
}

export default function DemoStaffWorkspace() {
  const [availableClasses] = useState(() => getAvailableClasses());
  const [staff, setStaff] = useState(() => readDemoCollection("staff", readStored(STAFF_STORAGE_KEY, initialStaff)));
  const [idCounters, setIdCounters] = useState(() => getInitialIdCounters(readStored(STAFF_STORAGE_KEY, initialStaff), readStored(COUNTER_STORAGE_KEY, {})));

  useEffect(() => { writeDemoCollection("staff", staff); }, [staff]);
  useEffect(() => { localStorage.setItem(COUNTER_STORAGE_KEY, JSON.stringify(idCounters)); }, [idCounters]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState("");
  const [query, setQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [message, setMessage] = useState("");

  const generatedId = editingId || `${PREFIX[form.role]}${String(idCounters[form.role] || 1).padStart(2, "0")}`;
  const initialPassword = getInitialPassword(form.dob);

  const filtered = useMemo(() => staff.filter((person) => {
    const searchable = [person.id, person.name, person.role, assignmentSummary(person)].join(" ").toLowerCase();
    return searchable.includes(query.toLowerCase()) && (roleFilter === "All" || person.role === roleFilter);
  }), [staff, query, roleFilter]);

  function startAdd() {
    setForm({ ...emptyForm, role: "Teacher" });
    setEditingId("");
    setMessage("");
    setShowForm(true);
  }

  function startEdit(person) {
    setForm({
      ...emptyForm,
      ...person,
      assignments: (person.assignments || []).map((item) => ({ ...item, subjects: [...(item.subjects || [])], sections: [...(item.sections || [])] }))
    });
    setEditingId(person.id);
    setMessage("");
    setShowForm(true);
  }

  function updateRole(role) {
    setForm({ ...emptyForm, role, status: form.status });
  }

  function updateAssignment(index, changes) {
    setForm((current) => ({
      ...current,
      assignments: current.assignments.map((item, itemIndex) => itemIndex === index ? { ...item, ...changes } : item)
    }));
  }

  function addAssignment() {
    const assigned = new Set(form.assignments.map((item) => item.className));
    const nextClass = availableClasses.find((className) => !assigned.has(className));
    if (!nextClass) { setMessage("All imported classes are already assigned to this staff profile."); return; }
    setForm((current) => ({
      ...current,
      assignments: [...current.assignments, current.role === "Teacher"
        ? { className: nextClass, subjects: [] }
        : { className: nextClass, sections: [] }]
    }));
    setMessage("");
  }

  function removeAssignment(index) {
    setForm((current) => ({ ...current, assignments: current.assignments.filter((_, itemIndex) => itemIndex !== index) }));
  }

  function toggleListValue(index, field, value) {
    const currentValues = form.assignments[index][field] || [];
    updateAssignment(index, { [field]: currentValues.includes(value)
      ? currentValues.filter((item) => item !== value)
      : [...currentValues, value] });
  }

  function saveStaff(event) {
    event.preventDefault();
    const name = form.name.trim();
    if (!name || !form.gender || !form.dob) {
      setMessage("Please complete the name, gender and date of birth.");
      return;
    }
    if (form.role !== "Office Staff" && !form.assignments.length) {
      setMessage("Add at least one class assignment for this role.");
      return;
    }
    if (form.role === "Teacher" && form.assignments.some((item) => !item.subjects?.length)) {
      setMessage("Choose at least one subject for every Teacher class assignment.");
      return;
    }
    if (form.role === "Incharge" && form.assignments.some((item) => !item.sections?.length)) {
      setMessage("Choose at least one section for every Incharge class assignment.");
      return;
    }
    if (form.role === "Office Staff" && !form.responsibility) {
      setMessage("Choose an office responsibility.");
      return;
    }

    const next = {
      ...form,
      id: generatedId,
      name,
      assignments: form.assignments.map((item) => ({ ...item, subjects: [...(item.subjects || [])], sections: [...(item.sections || [])] }))
    };
    setStaff((current) => editingId
      ? current.map((person) => person.id === editingId ? next : person)
      : [...current, next]);
    if (!editingId) setIdCounters((current) => ({ ...current, [form.role]: (current[form.role] || 1) + 1 }));
    setShowForm(false);
    setForm(emptyForm);
    setEditingId("");
    setMessage(editingId ? "Staff details updated in this demo." : `Staff profile ${generatedId} created in this demo.`);
  }

  function removeStaff(person) {
    if (!window.confirm(`Delete ${person.name} (${person.id}) from this demo list?`)) return;
    setStaff((current) => current.filter((item) => item.id !== person.id));
    setMessage("Staff profile removed from this demo list.");
  }

  return (
    <section className="bridge-workspace">
      <div className="bridge-workspace-toolbar">
        <div><span className="bridge-workspace-kicker">DEMO DATA</span><h2>Staff Directory</h2><p>Create and maintain Teacher, Incharge and Office Staff profiles.</p></div>
        <button className="bridge-workspace-primary" type="button" onClick={startAdd}>＋ Add Staff</button>
      </div>

      {message && <p className="bridge-workspace-message" role="status">{message}</p>}

      {showForm && (
        <form className="bridge-workspace-form" onSubmit={saveStaff}>
          <div className="bridge-workspace-form-heading"><h3>{editingId ? "Edit Staff Profile" : "Add Staff Profile"}</h3><button type="button" className="bridge-workspace-text-button" onClick={() => { setShowForm(false); setMessage(""); }}>Cancel</button></div>

          <label>Staff Role
            <select value={form.role} onChange={(event) => updateRole(event.target.value)} disabled={Boolean(editingId)}>
              {ROLES.map((role) => <option key={role}>{role}</option>)}
            </select>
          </label>
          <div className="bridge-workspace-generated-id"><span>Automatically generated Staff ID</span><strong>{generatedId}</strong></div>

          <label>Full Name<input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="Enter full name" required /></label>
          <label>Gender<select value={form.gender} onChange={(event) => setForm({ ...form, gender: event.target.value })} required><option value="">Select gender</option><option>Female</option><option>Male</option><option>Other</option></select></label>
          <label>Date of Birth<input type="date" value={form.dob} onChange={(event) => setForm({ ...form, dob: event.target.value })} required /></label>

          {form.role === "Teacher" && (
            <div className="bridge-workspace-assignment-group">
              <div className="bridge-workspace-assignment-heading"><strong>Class & Subject Assignments</strong><button type="button" className="bridge-workspace-text-button" onClick={addAssignment}>＋ Add Class</button></div>
              {form.assignments.map((item, index) => (
                <div className="bridge-workspace-assignment" key={index}>
                  <div className="bridge-workspace-assignment-heading"><strong>{`Class Assignment ${index + 1}`}</strong><button type="button" className="bridge-workspace-text-button" onClick={() => removeAssignment(index)}>Remove</button></div>
                  <label>Class<select value={item.className} onChange={(event) => updateAssignment(index, { className: event.target.value, subjects: [] })}>{[...new Set([...availableClasses, item.className])].filter((className) => className === item.className || !form.assignments.some((other, otherIndex) => otherIndex !== index && other.className === className)).map((className) => <option key={className}>{className}</option>)}</select></label>
                  <span className="bridge-workspace-field-label">Subjects for this class</span>
                  <div className="bridge-workspace-choice-grid">{getSubjectsForClass(item.className).map((subject) => <label className="bridge-workspace-choice" key={subject}><input type="checkbox" checked={(item.subjects || []).includes(subject)} onChange={() => toggleListValue(index, "subjects", subject)} />{subject}</label>)}</div>
                </div>
              ))}
            </div>
          )}

          {form.role === "Incharge" && (
            <div className="bridge-workspace-assignment-group">
              <div className="bridge-workspace-assignment-heading"><strong>Class & Section Assignments</strong><button type="button" className="bridge-workspace-text-button" onClick={addAssignment}>＋ Add Class</button></div>
              {form.assignments.map((item, index) => (
                <div className="bridge-workspace-assignment" key={index}>
                  <div className="bridge-workspace-assignment-heading"><strong>{`Class Assignment ${index + 1}`}</strong><button type="button" className="bridge-workspace-text-button" onClick={() => removeAssignment(index)}>Remove</button></div>
                  <label>Class<select value={item.className} onChange={(event) => updateAssignment(index, { className: event.target.value })}>{[...new Set([...availableClasses, item.className])].map((className) => <option key={className}>{className}</option>)}</select></label>
                  <span className="bridge-workspace-field-label">Sections handled</span>
                  <div className="bridge-workspace-choice-grid">{SECTIONS.map((section) => <label className="bridge-workspace-choice" key={section}><input type="checkbox" checked={(item.sections || []).includes(section)} onChange={() => toggleListValue(index, "sections", section)} />Section {section}</label>)}</div>
                </div>
              ))}
            </div>
          )}

          {form.role === "Office Staff" && (
            <label>Office Responsibility<select value={form.responsibility} onChange={(event) => setForm({ ...form, responsibility: event.target.value })}><option value="">Select responsibility</option>{OFFICE_RESPONSIBILITIES.map((item) => <option key={item}>{item}</option>)}</select></label>
          )}

          <div className="bridge-workspace-password"><span>Initial Login Password · 919720 − DDMMYY</span><strong>{initialPassword || "Enter date of birth to generate"}</strong><small>Demo preview of the agreed password formula. This is not connected to authentication.</small></div>
          <label>Status<select value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })}><option>Active</option><option>Inactive</option></select></label>
          <button className="bridge-workspace-primary" type="submit">{editingId ? "Save Changes" : "Create Staff Profile"}</button>
        </form>
      )}

      <div className="bridge-workspace-filters">
        <input aria-label="Search staff" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search by name, ID or assignment…" />
        <select aria-label="Filter by role" value={roleFilter} onChange={(event) => setRoleFilter(event.target.value)}><option>All</option>{ROLES.map((role) => <option key={role}>{role}</option>)}</select>
      </div>

      <div className="bridge-workspace-summary"><strong>{filtered.length}</strong> staff profiles <span>·</span> {staff.filter((person) => person.status === "Active").length} active</div>
      <div className="bridge-staff-list">
        {filtered.length ? filtered.map((person) => (
          <article className="bridge-staff-row" key={person.id}>
            <div className="bridge-staff-avatar" aria-hidden="true">{person.name.charAt(0).toUpperCase()}</div>
            <div className="bridge-staff-info"><strong>{person.name}</strong><span>{person.id} · {person.role}</span><small>{assignmentSummary(person)} · {person.status}</small></div>
            <div className="bridge-staff-actions"><button type="button" onClick={() => startEdit(person)}>Edit</button><button type="button" className="danger" onClick={() => removeStaff(person)}>Delete</button></div>
          </article>
        )) : <div className="bridge-workspace-empty">No staff profiles match your search.</div>}
      </div>
      <p className="bridge-workspace-footnote">Demo only: staff profiles and assignments are saved in this browser on this device, not in a database. The same demo assignments are shared with the Teacher Classes view. Secure login and server-enforced permissions will be added after role workflows are complete.</p>
    </section>
  );
}
