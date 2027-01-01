import { useMemo, useState } from "react";
import { readDemoCollection, writeDemoCollection } from "../../shared/data/demoSchoolStore";

const KEY = "bridge-demo-timetable-v1";
const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const EMPTY = { day: "Monday", period: "1", startTime: "09:00", endTime: "09:45", className: "", subject: "", teacherId: "" };

function readTimetable() {
  const shared = readDemoCollection("timetable", null);
  if (Array.isArray(shared)) return shared;
  try {
    const legacy = JSON.parse(localStorage.getItem(KEY) || "[]");
    return Array.isArray(legacy) ? legacy : [];
  } catch { return []; }
}

export default function DemoTimetableWorkspace({ mode = "teacher", staffId = "" }) {
  const staff = useMemo(() => readDemoCollection("staff", []), []);
  const teachers = staff.filter((person) => person.role === "Teacher" && person.status === "Active");
  const [entries, setEntries] = useState(readTimetable);
  const [form, setForm] = useState(EMPTY);
  const [editingId, setEditingId] = useState("");
  const [message, setMessage] = useState("");
  const teacher = teachers.find((person) => person.id === staffId);
  const visible = mode === "principal" ? entries : entries.filter((item) => item.teacherId === staffId);

  function persist(next) {
    setEntries(next);
    writeDemoCollection("timetable", next);
    localStorage.setItem(KEY, JSON.stringify(next));
  }

  function reset() { setForm(EMPTY); setEditingId(""); }

  function save(event) {
    event.preventDefault();
    if (!form.className || !form.subject || !form.teacherId) {
      setMessage("Choose an assigned class, subject and teacher.");
      return;
    }
    const duplicate = entries.some((item) => item.id !== editingId && item.teacherId === form.teacherId && item.day === form.day && item.period === form.period);
    if (duplicate) {
      setMessage("That teacher already has a timetable entry for this day and period.");
      return;
    }
    const selectedTeacher = teachers.find((person) => person.id === form.teacherId);
    const assignment = (selectedTeacher?.assignments || []).find((item) => item.className === form.className);
    if (!assignment || !(assignment.subjects || []).includes(form.subject)) {
      setMessage("The selected class and subject are not assigned to this teacher. Update Staff & Roles first.");
      return;
    }
    const record = { ...form, id: editingId || `TT-${Date.now()}`, teacherName: selectedTeacher.name };
    persist(editingId ? entries.map((item) => item.id === editingId ? record : item) : [...entries, record]);
    setMessage("Timetable entry saved in this demo.");
    reset();
  }

  function edit(item) {
    setForm({ day: item.day, period: item.period, startTime: item.startTime, endTime: item.endTime, className: item.className, subject: item.subject, teacherId: item.teacherId });
    setEditingId(item.id);
    setMessage("");
  }

  const selectedTeacher = teachers.find((person) => person.id === form.teacherId);
  const assignments = selectedTeacher?.assignments || [];
  const subjects = assignments.find((item) => item.className === form.className)?.subjects || [];
  const sorted = [...visible].sort((a, b) => DAYS.indexOf(a.day) - DAYS.indexOf(b.day) || Number(a.period) - Number(b.period));

  return (
    <section className="bridge-workspace bridge-timetable-workspace">
      <div className="bridge-workspace-toolbar"><div><span className="bridge-workspace-kicker">DEMO DATA</span><h2>{mode === "principal" ? "School Timetable Setup" : "My Weekly Timetable"}</h2><p>{mode === "principal" ? "Create period entries using active Teacher class and subject assignments." : `${teacher?.name || "Teacher"} · ${staffId}`}</p></div></div>
      {message && <p className="bridge-workspace-message" role="status">{message}</p>}
      {mode === "principal" && <form className="bridge-workspace-form" onSubmit={save}>
        <div className="bridge-workspace-form-heading"><h3>{editingId ? "Edit Period" : "Add Period"}</h3>{editingId && <button type="button" className="bridge-workspace-text-button" onClick={reset}>Cancel edit</button>}</div>
        <label>Day<select value={form.day} onChange={(e) => setForm({ ...form, day: e.target.value })}>{DAYS.map((day) => <option key={day}>{day}</option>)}</select></label>
        <label>Period<input type="number" min="1" max="12" value={form.period} onChange={(e) => setForm({ ...form, period: e.target.value })} required /></label>
        <label>Start Time<input type="time" value={form.startTime} onChange={(e) => setForm({ ...form, startTime: e.target.value })} required /></label>
        <label>End Time<input type="time" value={form.endTime} onChange={(e) => setForm({ ...form, endTime: e.target.value })} required /></label>
        <label>Teacher<select value={form.teacherId} onChange={(e) => { const person = teachers.find((p) => p.id === e.target.value); const first = person?.assignments?.[0]; setForm({ ...form, teacherId: e.target.value, className: first?.className || "", subject: first?.subjects?.[0] || "" }); }} required><option value="">Select teacher</option>{teachers.map((person) => <option key={person.id} value={person.id}>{person.id} · {person.name}</option>)}</select></label>
        <label>Assigned Class<select value={form.className} onChange={(e) => { const next = assignments.find((item) => item.className === e.target.value); setForm({ ...form, className: e.target.value, subject: next?.subjects?.[0] || "" }); }} required><option value="">Select class</option>{assignments.map((item) => <option key={item.className}>{item.className}</option>)}</select></label>
        <label className="bridge-teacher-full">Subject<select value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} required><option value="">Select subject</option>{subjects.map((subject) => <option key={subject}>{subject}</option>)}</select></label>
        <button className="bridge-workspace-primary bridge-teacher-full" type="submit">{editingId ? "Update Period" : "Save Period"}</button>
      </form>}
      {sorted.length ? <div className="bridge-teacher-list">{sorted.map((item) => <article className="bridge-teacher-list-item" key={item.id}><div><strong>{item.day} · Period {item.period}</strong><span>{item.startTime}–{item.endTime} · {item.className} · {item.subject}</span><p>{item.teacherName || item.teacherId}</p></div>{mode === "principal" && <div className="bridge-staff-actions"><button type="button" onClick={() => edit(item)}>Edit</button><button type="button" className="danger" onClick={() => { persist(entries.filter((row) => row.id !== item.id)); setMessage("Timetable entry removed."); }}>Delete</button></div>}</article>)}</div> : <div className="bridge-workspace-empty">{mode === "principal" ? "No timetable periods configured yet. Add the first period above." : "Your weekly timetable has not been published yet. Please check with the Principal."}</div>}
      <p className="bridge-workspace-footnote">Demo only. Timetable entries are stored in this browser. Teacher view is read-only and filtered by the selected Staff ID.</p>
    </section>
  );
}
