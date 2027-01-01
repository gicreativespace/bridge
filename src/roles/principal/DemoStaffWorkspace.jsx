import { useMemo, useState } from "react";

const initialStaff = [
  { id: "Teacher01", name: "Sample Teacher", role: "Teacher", assignment: "Class 1 · Telugu", status: "Active" },
  { id: "Incharge01", name: "Sample Incharge", role: "Incharge", assignment: "Class 1 · Section A", status: "Active" },
  { id: "Office01", name: "Sample Office Staff", role: "Office Staff", assignment: "School Office", status: "Active" }
];

const emptyForm = { id: "", name: "", role: "Teacher", assignment: "", status: "Active" };

export default function DemoStaffWorkspace() {
  const [staff, setStaff] = useState(initialStaff);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState("");
  const [query, setQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [message, setMessage] = useState("");

  const filtered = useMemo(() => staff.filter((person) => {
    const matchesQuery = [person.id, person.name, person.role, person.assignment].join(" ").toLowerCase().includes(query.toLowerCase());
    return matchesQuery && (roleFilter === "All" || person.role === roleFilter);
  }), [staff, query, roleFilter]);

  function startAdd() {
    setForm(emptyForm);
    setEditingId("");
    setMessage("");
    setShowForm(true);
  }

  function startEdit(person) {
    setForm({ ...person });
    setEditingId(person.id);
    setMessage("");
    setShowForm(true);
  }

  function saveStaff(event) {
    event.preventDefault();
    const next = { ...form, id: form.id.trim(), name: form.name.trim(), assignment: form.assignment.trim() };
    if (!next.id || !next.name) {
      setMessage("Staff ID and name are required.");
      return;
    }
    if (staff.some((person) => person.id.toLowerCase() === next.id.toLowerCase() && person.id !== editingId)) {
      setMessage("This Staff ID is already used. Please enter a unique ID.");
      return;
    }
    setStaff((current) => editingId
      ? current.map((person) => person.id === editingId ? next : person)
      : [...current, next]);
    setShowForm(false);
    setForm(emptyForm);
    setEditingId("");
    setMessage(editingId ? "Staff details updated in this demo." : "Staff profile added in this demo.");
  }

  function removeStaff(person) {
    if (!window.confirm(`Delete ${person.name} (${person.id}) from this demo list?`)) return;
    setStaff((current) => current.filter((item) => item.id !== person.id));
    setMessage("Staff profile removed from this demo list.");
  }

  return (
    <section className="bridge-workspace">
      <div className="bridge-workspace-toolbar">
        <div><span className="bridge-workspace-kicker">DEMO DATA</span><h2>Staff Directory</h2><p>Create and maintain staff profiles and role assignments.</p></div>
        <button className="bridge-workspace-primary" type="button" onClick={startAdd}>＋ Add Staff</button>
      </div>

      {message && <p className="bridge-workspace-message" role="status">{message}</p>}

      {showForm && (
        <form className="bridge-workspace-form" onSubmit={saveStaff}>
          <div className="bridge-workspace-form-heading"><h3>{editingId ? "Edit Staff Profile" : "Add Staff Profile"}</h3><button type="button" className="bridge-workspace-text-button" onClick={() => { setShowForm(false); setMessage(""); }}>Cancel</button></div>
          <label>Staff ID<input value={form.id} onChange={(event) => setForm({ ...form, id: event.target.value })} placeholder="e.g. Teacher02" disabled={Boolean(editingId)} required /></label>
          <label>Full Name<input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="Enter staff name" required /></label>
          <label>Role<select value={form.role} onChange={(event) => setForm({ ...form, role: event.target.value })}><option>Teacher</option><option>Incharge</option><option>Office Staff</option></select></label>
          <label>Class / Subject / Responsibility<input value={form.assignment} onChange={(event) => setForm({ ...form, assignment: event.target.value })} placeholder="e.g. Class 2 · Maths" /></label>
          <label>Status<select value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })}><option>Active</option><option>Inactive</option></select></label>
          <button className="bridge-workspace-primary" type="submit">{editingId ? "Save Changes" : "Create Staff Profile"}</button>
        </form>
      )}

      <div className="bridge-workspace-filters">
        <input aria-label="Search staff" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search by name, ID or assignment…" />
        <select aria-label="Filter by role" value={roleFilter} onChange={(event) => setRoleFilter(event.target.value)}><option>All</option><option>Teacher</option><option>Incharge</option><option>Office Staff</option></select>
      </div>

      <div className="bridge-workspace-summary"><strong>{filtered.length}</strong> staff profiles <span>·</span> {staff.filter((person) => person.status === "Active").length} active</div>
      <div className="bridge-staff-list">
        {filtered.length ? filtered.map((person) => (
          <article className="bridge-staff-row" key={person.id}>
            <div className="bridge-staff-avatar" aria-hidden="true">{person.name.charAt(0).toUpperCase()}</div>
            <div className="bridge-staff-info"><strong>{person.name}</strong><span>{person.id} · {person.role}</span><small>{person.assignment || "No assignment added"} · {person.status}</small></div>
            <div className="bridge-staff-actions"><button type="button" onClick={() => startEdit(person)}>Edit</button><button type="button" className="danger" onClick={() => removeStaff(person)}>Delete</button></div>
          </article>
        )) : <div className="bridge-workspace-empty">No staff profiles match your search.</div>}
      </div>
      <p className="bridge-workspace-footnote">Demo only: changes stay in this page session and are not saved to a database.</p>
    </section>
  );
}
