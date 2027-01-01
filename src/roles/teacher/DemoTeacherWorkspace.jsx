import { useMemo, useState } from "react";
import { readDemoCollection } from "../../shared/data/demoSchoolStore";

const HOMEWORK_KEY = "bridge-demo-teacher-homework-v1";

function readList(key, fallback = []) {
  try {
    const value = JSON.parse(localStorage.getItem(key) || "null");
    return Array.isArray(value) ? value : fallback;
  } catch {
    return fallback;
  }
}

function saveList(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function todayValue() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

export default function DemoTeacherWorkspace({ moduleTitle, staffId }) {
  const staff = useMemo(() => readDemoCollection("staff", []), []);
  const teacher = staff.find((person) => person.id === staffId && person.role === "Teacher" && person.status === "Active");
  const assignments = teacher?.assignments || [];
  const [homework, setHomework] = useState(() => readList(HOMEWORK_KEY));
  const [notices] = useState(() => readDemoCollection("notices", []));
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState("");
  const [message, setMessage] = useState("");
  const [form, setForm] = useState({ className: assignments[0]?.className || "", subject: assignments[0]?.subjects?.[0] || "", title: "", details: "", dueDate: "" });

  const selectedAssignment = assignments.find((item) => item.className === form.className);
  const subjects = selectedAssignment?.subjects || [];
  const visibleHomework = homework.filter((item) => assignments.some((assignment) => assignment.className === item.className && (assignment.subjects || []).includes(item.subject)));
  const visibleNotices = notices.filter((notice) => notice.status === "Published" && ["All School", "Teachers"].includes(notice.audience)).sort((a, b) => (b.publishDate || "").localeCompare(a.publishDate || ""));

  function changeClass(className) {
    const next = assignments.find((item) => item.className === className);
    setForm((current) => ({ ...current, className, subject: next?.subjects?.[0] || "" }));
  }

  function resetHomeworkForm() {
    setForm({ className: assignments[0]?.className || "", subject: assignments[0]?.subjects?.[0] || "", title: "", details: "", dueDate: "" });
    setEditingId("");
    setShowForm(false);
  }

  function createHomework(event) {
    event.preventDefault();
    if (!form.className || !form.subject || !form.title.trim()) {
      setMessage("Choose a class and subject, then enter a homework title.");
      return;
    }
    const existing = homework.find((item) => item.id === editingId && item.teacherId === staffId);
    if (editingId && !existing) {
      setMessage("This homework item is no longer available to edit.");
      resetHomeworkForm();
      return;
    }
    const next = {
      ...(existing || {}),
      id: existing?.id || `HW-${Date.now()}`,
      className: form.className,
      subject: form.subject,
      title: form.title.trim(),
      details: form.details.trim(),
      dueDate: form.dueDate,
      teacherId: staffId,
      teacherName: teacher?.name || "",
      createdAt: existing?.createdAt || new Date().toISOString(),
      updatedAt: existing ? new Date().toISOString() : undefined
    };
    const updated = existing ? homework.map((item) => item.id === existing.id ? next : item) : [next, ...homework];
    setHomework(updated);
    saveList(HOMEWORK_KEY, updated);
    resetHomeworkForm();
    setMessage(existing ? "Homework updated in this demo." : "Homework saved in this demo and shown in the teacher shared list.");
  }

  function editHomework(item) {
    if (item.teacherId !== staffId) return;
    setForm({ className: item.className, subject: item.subject, title: item.title || "", details: item.details || "", dueDate: item.dueDate || "" });
    setEditingId(item.id);
    setShowForm(true);
    setMessage("");
  }

  function deleteHomework(item) {
    if (item.teacherId !== staffId) return;
    if (!window.confirm("Delete this homework item?")) return;
    const updated = homework.filter((row) => row.id !== item.id);
    setHomework(updated);
    saveList(HOMEWORK_KEY, updated);
    if (editingId === item.id) resetHomeworkForm();
    setMessage("Homework deleted from this demo.");
  }

  if (!teacher) {
    return <div className="bridge-workspace-empty">No active Teacher profile is linked to this Staff ID. Ask the Principal to check Staff & Roles assignments.</div>;
  }

  return (
    <section className="bridge-workspace bridge-teacher-workspace">
      <div className="bridge-workspace-toolbar">
        <div><span className="bridge-workspace-kicker">TEACHER WORKSPACE · DEMO</span><h2>{moduleTitle}</h2><p>{teacher.name} · {staffId}</p></div>
        {moduleTitle === "Homework" && <button className="bridge-workspace-primary" type="button" onClick={() => { setShowForm((value) => !value); setMessage(""); }}>＋ Add Homework</button>}
      </div>
      {message && <p className="bridge-workspace-message" role="status">{message}</p>}

      {moduleTitle === "My Timetable" && (
        <>
          <div className="bridge-teacher-section-title"><h3>My Teaching Assignments</h3><span>{assignments.length} classes</span></div>
          {assignments.length ? <div className="bridge-teacher-assignment-grid">
            {assignments.map((item) => <article className="bridge-teacher-assignment" key={item.className}><span>CLASS ASSIGNMENT</span><strong>{item.className}</strong><p>{(item.subjects || []).join(" · ") || "No subjects assigned"}</p></article>)}
          </div> : <div className="bridge-workspace-empty">No classes or subjects are assigned to this Teacher profile yet.</div>}
          <div className="bridge-teacher-note"><strong>Period timetable</strong><p>Class and subject assignments are connected. Period-wise days and timings will appear here after the school timetable is configured by the Principal.</p></div>
        </>
      )}

      {moduleTitle === "Homework" && (
        <>
          {showForm && <form className="bridge-workspace-form bridge-teacher-form" onSubmit={createHomework}>
            <div className="bridge-workspace-form-heading"><h3>{editingId ? "Edit Homework" : "Create Homework"}</h3><button type="button" className="bridge-workspace-text-button" onClick={resetHomeworkForm}>Cancel</button></div>
            <label>Assigned Class<select value={form.className} onChange={(event) => changeClass(event.target.value)} required>{assignments.map((item) => <option key={item.className} value={item.className}>{item.className}</option>)}</select></label>
            <label>Subject<select value={form.subject} onChange={(event) => setForm({ ...form, subject: event.target.value })} required>{subjects.map((subject) => <option key={subject}>{subject}</option>)}</select></label>
            <label className="bridge-teacher-full">Homework Title<input value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} placeholder="Enter homework title" required /></label>
            <label className="bridge-teacher-full">Instructions / Details<textarea value={form.details} onChange={(event) => setForm({ ...form, details: event.target.value })} rows="3" placeholder="Add learning task details (optional)" /></label>
            <label>Due Date<input type="date" min={todayValue()} value={form.dueDate} onChange={(event) => setForm({ ...form, dueDate: event.target.value })} /></label>
            <button className="bridge-workspace-primary bridge-teacher-full" type="submit">{editingId ? "Update Homework" : "Save Homework"}</button>
          </form>}
          <div className="bridge-teacher-section-title"><h3>Shared Homework</h3><span>{visibleHomework.length} items</span></div>
          {visibleHomework.length ? <div className="bridge-teacher-list">{visibleHomework.map((item) => <article className="bridge-teacher-list-item" key={item.id}><div><strong>{item.title}</strong><span>{item.className} · {item.subject}{item.dueDate ? ` · Due ${item.dueDate}` : ""}</span>{item.details && <p>{item.details}</p>}</div><div className="bridge-teacher-homework-actions"><small>{item.teacherName || "Teacher"}</small>{item.teacherId === staffId && <div className="bridge-staff-actions"><button type="button" onClick={() => editHomework(item)}>Edit</button><button type="button" className="danger" onClick={() => deleteHomework(item)}>Delete</button></div>}</div></article>)}</div> : <div className="bridge-workspace-empty">No homework has been created for your assigned classes yet.</div>}
        </>
      )}

      {moduleTitle === "Notices" && (
        <>
          <div className="bridge-teacher-section-title"><h3>School Notices</h3><span>{visibleNotices.length} notices</span></div>
          {visibleNotices.length ? <div className="bridge-teacher-list">{visibleNotices.map((notice) => <article className="bridge-teacher-list-item" key={notice.id}><div><strong>{notice.title}</strong><span>{notice.audience} · {notice.publishDate || "School announcement"}</span><p>{notice.message}</p></div><span className="bridge-notice-published-tag">Published</span></article>)}</div> : <div className="bridge-workspace-empty">No published school notices are available for Teachers yet.</div>}
        </>
      )}}

      <p className="bridge-workspace-footnote">Demo only: homework is stored in this browser. Teachers can edit or delete only homework they created. Timetable and notices remain view-only until connected to school administration workflows. Teacher access is limited in this interface to the active Staff ID assignments.</p>
    </section>
  );
}
