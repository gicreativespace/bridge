import { useMemo, useState } from "react";
import { readDemoCollection, writeDemoCollection } from "../../shared/data/demoSchoolStore";

const AUDIENCES = ["All School", "Teachers", "Incharges", "Office Staff", "Parents"];

function todayValue() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

export default function DemoPrincipalNoticesWorkspace() {
  const [notices, setNotices] = useState(() => readDemoCollection("notices", []));
  const [editingId, setEditingId] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [message, setMessage] = useState("");
  const [form, setForm] = useState({ title: "", message: "", audience: "All School", publishDate: todayValue(), status: "Draft" });
  const published = useMemo(() => notices.filter((item) => item.status === "Published"), [notices]);

  function persist(next) {
    setNotices(next);
    writeDemoCollection("notices", next);
  }

  function resetForm() {
    setForm({ title: "", message: "", audience: "All School", publishDate: todayValue(), status: "Draft" });
    setEditingId("");
    setShowForm(false);
  }

  function editNotice(item) {
    setForm({ title: item.title || "", message: item.message || "", audience: item.audience || "All School", publishDate: item.publishDate || todayValue(), status: item.status || "Draft" });
    setEditingId(item.id);
    setShowForm(true);
    setMessage("");
  }

  function saveNotice(event) {
    event.preventDefault();
    if (!form.title.trim() || !form.message.trim()) {
      setMessage("Enter a notice title and message.");
      return;
    }
    const existing = notices.find((item) => item.id === editingId);
    const item = {
      ...(existing || {}),
      id: existing?.id || `NOTICE-${Date.now()}`,
      title: form.title.trim(),
      message: form.message.trim(),
      audience: form.audience,
      publishDate: form.publishDate || todayValue(),
      status: form.status,
      createdAt: existing?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    persist(existing ? notices.map((row) => row.id === item.id ? item : row) : [item, ...notices]);
    resetForm();
    setMessage(item.status === "Published" ? "Notice published in this demo school workspace." : "Draft saved in this demo school workspace.");
  }

  function deleteNotice(item) {
    if (!window.confirm("Delete this notice?")) return;
    persist(notices.filter((row) => row.id !== item.id));
    if (editingId === item.id) resetForm();
    setMessage("Notice deleted.");
  }

  function togglePublish(item) {
    const nextStatus = item.status === "Published" ? "Draft" : "Published";
    persist(notices.map((row) => row.id === item.id ? { ...row, status: nextStatus, updatedAt: new Date().toISOString() } : row));
    setMessage(nextStatus === "Published" ? "Notice published." : "Notice moved back to draft.");
  }

  return (
    <section className="bridge-workspace bridge-notices-workspace">
      <div className="bridge-workspace-toolbar">
        <div><span className="bridge-workspace-kicker">PRINCIPAL WORKSPACE · DEMO</span><h2>Notices & Circulars</h2><p>Create school announcements and choose who can see them.</p></div>
        <button className="bridge-workspace-primary" type="button" onClick={() => { resetForm(); setShowForm(true); setMessage(""); }}>＋ Create Notice</button>
      </div>
      {message && <p className="bridge-workspace-message" role="status">{message}</p>}
      {showForm && <form className="bridge-workspace-form" onSubmit={saveNotice}>
        <div className="bridge-workspace-form-heading"><h3>{editingId ? "Edit Notice" : "New Notice"}</h3><button type="button" className="bridge-workspace-text-button" onClick={resetForm}>Cancel</button></div>
        <label className="bridge-notice-full">Notice Title<input value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} placeholder="Enter notice title" required /></label>
        <label className="bridge-notice-full">Message<textarea value={form.message} onChange={(event) => setForm({ ...form, message: event.target.value })} rows="4" placeholder="Write the notice details" required /></label>
        <label>Audience<select value={form.audience} onChange={(event) => setForm({ ...form, audience: event.target.value })}>{AUDIENCES.map((audience) => <option key={audience}>{audience}</option>)}</select></label>
        <label>Publish Date<input type="date" value={form.publishDate} onChange={(event) => setForm({ ...form, publishDate: event.target.value })} /></label>
        <label>Status<select value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })}><option>Draft</option><option>Published</option></select></label>
        <button className="bridge-workspace-primary bridge-notice-full" type="submit">{editingId ? "Update Notice" : "Save Notice"}</button>
      </form>}
      <div className="bridge-teacher-section-title"><h3>Published Notices</h3><span>{published.length} published</span></div>
      {published.length ? <div className="bridge-teacher-list">{published.map((item) => <article className="bridge-teacher-list-item" key={item.id}><div><strong>{item.title}</strong><span>{item.audience} · {item.publishDate || "No date"}</span><p>{item.message}</p></div><div className="bridge-staff-actions"><button type="button" onClick={() => editNotice(item)}>Edit</button><button type="button" onClick={() => togglePublish(item)}>Unpublish</button><button type="button" className="danger" onClick={() => deleteNotice(item)}>Delete</button></div></article>)}</div> : <div className="bridge-workspace-empty">No notices have been published yet. Create a notice and set its status to Published.</div>}
      <div className="bridge-teacher-section-title"><h3>Draft Notices</h3><span>{notices.filter((item) => item.status !== "Published").length} drafts</span></div>
      {notices.some((item) => item.status !== "Published") ? <div className="bridge-teacher-list">{notices.filter((item) => item.status !== "Published").map((item) => <article className="bridge-teacher-list-item" key={item.id}><div><strong>{item.title}</strong><span>{item.audience} · Draft</span><p>{item.message}</p></div><div className="bridge-staff-actions"><button type="button" onClick={() => editNotice(item)}>Edit</button><button type="button" onClick={() => togglePublish(item)}>Publish</button><button type="button" className="danger" onClick={() => deleteNotice(item)}>Delete</button></div></article>)}</div> : <div className="bridge-workspace-empty">No draft notices.</div>}
      <p className="bridge-workspace-footnote">Demo only: notices are saved in this browser's shared demo-school data. Published notices are visible to the selected audience in connected role screens.</p>
    </section>
  );
}
