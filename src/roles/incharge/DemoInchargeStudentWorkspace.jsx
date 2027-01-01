import { useEffect, useMemo, useState } from "react";
import * as XLSX from "xlsx";
import { CLASS_NAMES } from "../../data/classSubjectCatalog";
import { readDemoCollection, writeDemoCollection } from "../../shared/data/demoSchoolStore";

const HEADERS = ["Roll No", "Student Name", "Gender", "Section", "Parent Name", "Relation", "DOB of Kid"];
const ACADEMIC_YEAR_KEY = "bridge-demo-academic-year-v1";

function getCurrentAcademicYear() { return localStorage.getItem(ACADEMIC_YEAR_KEY) || "2026-27"; }
function getAcademicYearPrefix() { return getCurrentAcademicYear().slice(0, 4); }
const STORAGE_KEY = "bridge-demo-incharge-students-v2";
const CLASS_STORAGE_KEY = "bridge-demo-incharge-classes-v2";
const HISTORY_STORAGE_KEY = "bridge-demo-incharge-import-history-v2";

function clean(value) { return String(value ?? "").trim(); }

function parseDob(value) {
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return `${value.getFullYear()}-${String(value.getMonth() + 1).padStart(2, "0")}-${String(value.getDate()).padStart(2, "0")}`;
  }
  if (typeof value === "number") {
    const parsed = XLSX.SSF.parse_date_code(value);
    if (parsed) return `${parsed.y}-${String(parsed.m).padStart(2, "0")}-${String(parsed.d).padStart(2, "0")}`;
  }
  const text = clean(value);
  let match = text.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})$/);
  if (match) {
    const iso = `${match[3]}-${match[2].padStart(2, "0")}-${match[1].padStart(2, "0")}`;
    return isValidIsoDate(iso) ? iso : "";
  }
  match = text.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  return match && isValidIsoDate(text) ? text : "";
}

function isValidIsoDate(value) {
  const date = new Date(`${value}T00:00:00`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function formatDobCode(isoDate) {
  const [year, month, day] = (isoDate || "").split("-");
  return year && month && day ? `${day}${month}${year.slice(-2)}` : "";
}

function createStudentId(classNumber, rollNumber, yearPrefix) {
  return `${yearPrefix}${String(classNumber).padStart(2, "0")}${String(rollNumber).padStart(2, "0")}`;
}

function getInitialPin(isoDate) {
  const code = formatDobCode(isoDate);
  return code ? String(919720 - Number(code)).padStart(6, "0") : "";
}

function normaliseHeader(value) {
  return clean(value).toLowerCase().replace(/[^a-z0-9]/g, "");
}

function readStored(key, fallback) {
  try {
    const value = JSON.parse(localStorage.getItem(key) || "null");
    return value ?? fallback;
  } catch { return fallback; }
}

function makeTemplate() {
  const workbook = XLSX.utils.book_new();
  CLASS_NAMES.forEach((className) => XLSX.utils.book_append_sheet(workbook, XLSX.utils.aoa_to_sheet([HEADERS]), className));
  XLSX.writeFile(workbook, "BRIDGE_Student_Import_Template.xlsx");
}

function parseWorkbook(workbook, yearPrefix, academicYear) {
  const imported = [];
  const errors = [];
  const seenInWorkbook = new Set();
  workbook.SheetNames.forEach((sheetName) => {
    const match = sheetName.match(/^class\s*(\d{1,2})$/i);
    if (!match || Number(match[1]) < 1 || Number(match[1]) > 10) {
      errors.push(`Ignored sheet "${sheetName}". Use sheet names Class 1 to Class 10.`);
      return;
    }
    const classNumber = Number(match[1]);
    const rows = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName], { defval: "", raw: true });
    rows.forEach((row, index) => {
      const values = Object.fromEntries(Object.entries(row).map(([key, value]) => [normaliseHeader(key), value]));
      const get = (header) => values[normaliseHeader(header)];
      const rawRoll = clean(get("Roll No")).replace(/\.0$/, "");
      const studentName = clean(get("Student Name"));
      const gender = clean(get("Gender"));
      const section = clean(get("Section"));
      const parentName = clean(get("Parent Name"));
      const relation = clean(get("Relation"));
      const dob = parseDob(get("DOB of Kid"));
      const rowLabel = `${sheetName}, row ${index + 2}`;
      const missing = [];
      if (!rawRoll) missing.push("Roll No");
      if (!studentName) missing.push("Student Name");
      if (!gender) missing.push("Gender");
      if (!parentName) missing.push("Parent Name");
      if (!relation) missing.push("Relation");
      if (!dob) missing.push("valid DOB of Kid");
      if (missing.length) {
        errors.push(`${rowLabel}: missing or invalid ${missing.join(", ")}.`);
        return;
      }
      if (!/^\d+$/.test(rawRoll) || Number(rawRoll) < 1 || Number(rawRoll) > 99) {
        errors.push(`${rowLabel}: Roll No must be a whole number from 1 to 99.`);
        return;
      }
      if (section.length > 20) {
        errors.push(`${rowLabel}: Section name must be 20 characters or fewer.`);
        return;
      }
      const rollNumber = String(Number(rawRoll)).padStart(2, "0");
      const id = createStudentId(classNumber, rollNumber, yearPrefix);
      if (seenInWorkbook.has(id)) {
        errors.push(`${rowLabel}: duplicate Student ID ${id} appears more than once in this workbook.`);
        return;
      }
      seenInWorkbook.add(id);
      imported.push({
        id, className: `Class ${classNumber}`, rollNumber, studentName, gender, section,
        parentName, relation, dob, parentLoginId: id, academicYear,
        initialPinReady: Boolean(getInitialPin(dob)), status: "Active"
      });
    });
  });
  return { imported, errors };
}

export default function DemoInchargeStudentWorkspace({ assignedStaffId = "" }) {
  const [students, setStudents] = useState(() => readDemoCollection("students", readStored(STORAGE_KEY, [])));
  const [classes, setClasses] = useState(() => readDemoCollection("inchargeClasses", readStored(CLASS_STORAGE_KEY, [])));
  const [history, setHistory] = useState(() => readStored(HISTORY_STORAGE_KEY, []));
  const [selectedClass, setSelectedClass] = useState(CLASS_NAMES[0]);
  const [sections, setSections] = useState(() => readStored(CLASS_STORAGE_KEY, []).find((item) => item.name === CLASS_NAMES[0])?.sections || []);
  const [newSection, setNewSection] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [message, setMessage] = useState("");
  const [fileName, setFileName] = useState("");
  const [busy, setBusy] = useState(false);
  const [preview, setPreview] = useState(null);
  const [editing, setEditing] = useState(null);
  const assignedProfile = readDemoCollection("staff", []).find((person) => person.id === assignedStaffId && person.role === "Incharge" && person.status === "Active");
  const assignedScopes = assignedProfile?.assignments || [];
  const isScoped = true;
  const scopeAllows = (student) => Boolean(assignedProfile && assignedScopes.some((item) => item.className === student.className && (item.sections || []).includes(student.section)));
  const scopedClasses = isScoped ? classes.filter((item) => assignedScopes.some((assignment) => assignment.className === item.name)) : classes;


  useEffect(() => { writeDemoCollection("students", students); }, [students]);
  useEffect(() => { writeDemoCollection("inchargeClasses", classes); }, [classes]);
  useEffect(() => { localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history)); }, [history]);

  const visibleStudents = useMemo(() => students.filter((student) => scopeAllows(student)).filter((student) => {
    const text = [student.id, student.studentName, student.parentName, student.className, student.section, student.rollNumber].join(" ").toLowerCase();
    return text.includes(search.toLowerCase()) && (statusFilter === "All" || student.status === statusFilter);
  }), [students, search, statusFilter, assignedStaffId, assignedScopes]);

  function toggleSection(section) {
    setSections((current) => current.includes(section) ? current.filter((item) => item !== section) : [...current, section]);
  }

  function saveClass() {
    setClasses((current) => {
      const existing = current.find((item) => item.name === selectedClass);
      if (existing) return current.map((item) => item.name === selectedClass ? { ...item, sections } : item);
      return [...current, { name: selectedClass, sections }];
    });
    setMessage(`${selectedClass} class setup saved in this demo.`);
  }

  function addSection() {
    const value = clean(newSection);
    if (!value) return;
    if (sections.some((item) => item.toLowerCase() === value.toLowerCase())) {
      setMessage("This section already exists in the selected class.");
      return;
    }
    setSections((current) => [...current, value]);
    setNewSection("");
  }

  async function handleFile(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    setBusy(true);
    setMessage("");
    setFileName(file.name);
    try {
      const buffer = await file.arrayBuffer();
      const workbook = XLSX.read(buffer, { type: "array", cellDates: true });
      const result = parseWorkbook(workbook, getAcademicYearPrefix(), getCurrentAcademicYear());
      const existingById = new Map(students.map((student) => [student.id, student]));
      const items = result.imported.map((student) => ({
        ...student,
        duplicate: existingById.has(student.id),
        decision: existingById.has(student.id) ? "skip" : "new"
      }));
      setPreview({ items, errors: result.errors, source: file.name });
      setMessage(`Preview ready: ${items.length} valid row(s), ${result.errors.length} issue(s). Nothing has been saved yet.`);
    } catch {
      setMessage("Could not read this workbook. Please upload a valid .xlsx or .xls file.");
      setPreview(null);
    } finally {
      setBusy(false);
      event.target.value = "";
    }
  }

  function setDuplicateDecision(id, decision) {
    setPreview((current) => ({
      ...current,
      items: current.items.map((item) => item.id === id && item.duplicate ? { ...item, decision } : item)
    }));
  }

  function setAllDuplicateDecisions(decision) {
    setPreview((current) => ({
      ...current,
      items: current.items.map((item) => item.duplicate ? { ...item, decision } : item)
    }));
  }

  function confirmImport() {
    if (!preview) return;
    const toAdd = preview.items.filter((item) => !item.duplicate);
    const toUpdate = preview.items.filter((item) => item.duplicate && item.decision === "update");
    const skipped = preview.items.filter((item) => item.duplicate && item.decision !== "update");
    const now = new Date().toISOString();
    setStudents((current) => {
      const map = new Map(current.map((student) => [student.id, student]));
      toAdd.forEach((item) => map.set(item.id, { ...item, status: "Active" }));
      toUpdate.forEach((item) => {
        const old = map.get(item.id);
        map.set(item.id, { ...old, ...item, status: old?.status || "Active", updatedAt: now });
      });
      return [...map.values()];
    });
    const addedClassNames = [...new Set(preview.items.map((item) => item.className))];
    setClasses((current) => {
      const next = [...current];
      addedClassNames.forEach((name) => {
        const foundSections = [...new Set(preview.items.filter((item) => item.className === name && item.section).map((item) => item.section))];
        const index = next.findIndex((item) => item.name === name);
        if (index >= 0) next[index] = { ...next[index], sections: [...new Set([...(next[index].sections || []), ...foundSections])] };
        else next.push({ name, sections: foundSections });
      });
      return next;
    });
    setHistory((current) => [{
      id: `${Date.now()}-${current.length}`, fileName: preview.source, date: now,
      added: toAdd.length, updated: toUpdate.length, skipped: skipped.length, errors: preview.errors.length
    }, ...current].slice(0, 20));
    setMessage(`Import complete: ${toAdd.length} added, ${toUpdate.length} updated, ${skipped.length} skipped, ${preview.errors.length} issue(s).`);
    setPreview(null);
  }

  function saveStudentEdit(event) {
    event.preventDefault();
    if (!editing) return;
    setStudents((current) => current.map((item) => item.id === editing.id ? { ...item, studentName: editing.studentName.trim(), gender: editing.gender, section: editing.section.trim(), parentName: editing.parentName.trim(), relation: editing.relation.trim(), dob: editing.dob, initialPinReady: Boolean(getInitialPin(editing.dob)), updatedAt: new Date().toISOString() } : item));
    setEditing(null);
    setMessage("Student record updated in this demo.");
  }

  function toggleStudentStatus(student) {
    const nextStatus = student.status === "Inactive" ? "Active" : "Inactive";
    setStudents((current) => current.map((item) => item.id === student.id ? { ...item, status: nextStatus } : item));
    setMessage(`${student.id} marked ${nextStatus.toLowerCase()}.`);
  }

  return (
    <section className="bridge-workspace">
      <div className="bridge-workspace-toolbar">
        <div><span className="bridge-workspace-kicker">DEMO DATA · INCHARGE WORKSPACE</span><h2>Class & Student Records</h2><p>Create class and section setup, then preview and confirm class-wise Excel imports.</p></div>
        <button className="bridge-workspace-secondary" type="button" onClick={makeTemplate}>↓ Download Excel Template</button>
      </div>
      {message && <p className="bridge-workspace-message" role="status">{message}</p>}

      {!isScoped && <div className="bridge-workspace-form bridge-incharge-class-form">
        <div className="bridge-workspace-form-heading"><h3>Class Setup</h3></div>
        <label>Class<select value={selectedClass} onChange={(event) => { setSelectedClass(event.target.value); setSections(classes.find((item) => item.name === event.target.value)?.sections || []); }}>{CLASS_NAMES.map((name) => <option key={name}>{name}</option>)}</select></label>
        <div className="bridge-workspace-assignment-group">
          <span className="bridge-workspace-field-label">Sections (optional)</span>
          <div className="bridge-workspace-choice-grid">{sections.map((section) => <label className="bridge-workspace-choice" key={section}><input type="checkbox" checked onChange={() => toggleSection(section)} />{section}</label>)}</div>
          <div className="bridge-incharge-add-section"><input value={newSection} onChange={(event) => setNewSection(event.target.value)} placeholder="Add section name (e.g. E or Blue)" maxLength={20} /><button type="button" className="bridge-workspace-secondary" onClick={addSection}>Add Section</button></div>
        </div>
        <button className="bridge-workspace-primary" type="button" onClick={saveClass}>Save Class Setup</button>
        <p className="bridge-workspace-footnote">Section names are flexible and optional. Student rows may leave Section blank.</p>
      </div>}

      {!isScoped && <div className="bridge-incharge-upload">
        <div><strong>Upload Class-wise Student Excel</strong><p>One workbook · Sheets named Class 1 to Class 10 · Same columns in every sheet.</p></div>
        <label className="bridge-workspace-primary bridge-incharge-upload-button">{busy ? "Reading workbook…" : "Choose Excel File"}<input type="file" accept=".xlsx,.xls" onChange={handleFile} disabled={busy} /></label>
        {fileName && <small>Selected: {fileName}</small>}
        <small>Required columns: Roll No, Student Name, Gender, Parent Name, Relation, DOB of Kid. Section is optional.</small>
      </div>}
      {!isScoped && preview && <div className="bridge-workspace-import-preview">
        <div className="bridge-workspace-form-heading"><h3>Review Import · {preview.source}</h3><button type="button" className="bridge-workspace-text-button" onClick={() => setPreview(null)}>Cancel</button></div>
        <p>{preview.items.length} valid row(s) ready. Existing Student IDs need a decision. Invalid rows will not be imported.</p>
        {preview.items.some((item) => item.duplicate) && <div className="bridge-incharge-duplicate-tools"><strong>Duplicate handling</strong><button type="button" onClick={() => setAllDuplicateDecisions("update")}>Update all duplicates</button><button type="button" onClick={() => setAllDuplicateDecisions("skip")}>Skip all duplicates</button></div>}
        <div className="bridge-incharge-preview-list">{preview.items.map((item) => <article key={item.id} className="bridge-incharge-preview-row"><div><strong>{item.studentName}</strong><span>{item.id} · {item.className} · Roll {item.rollNumber}{item.section ? ` · Section ${item.section}` : ""}</span><small>{item.parentName} · {item.relation}</small></div>{item.duplicate ? <div className="bridge-incharge-duplicate-choice"><strong>Duplicate</strong><label><input type="radio" name={`decision-${item.id}`} checked={item.decision === "update"} onChange={() => setDuplicateDecision(item.id, "update")} />Update</label><label><input type="radio" name={`decision-${item.id}`} checked={item.decision === "skip"} onChange={() => setDuplicateDecision(item.id, "skip")} />Skip</label></div> : <span className="bridge-incharge-new-tag">New</span>}</article>)}</div>
        {preview.errors.length > 0 && <div className="bridge-workspace-import-errors"><strong>Validation issues · {preview.errors.length}</strong><ul>{preview.errors.map((error, index) => <li key={index}>{error}</li>)}</ul></div>}
        <button className="bridge-workspace-primary" type="button" onClick={confirmImport} disabled={!preview.items.length}>Confirm Import</button>
      </div>}

      {editing && <form className="bridge-workspace-form" onSubmit={saveStudentEdit}>
        <div className="bridge-workspace-form-heading"><h3>Edit Student · {editing.id}</h3><button type="button" className="bridge-workspace-text-button" onClick={() => setEditing(null)}>Cancel</button></div>
        <label>Student Name<input required value={editing.studentName} onChange={(event) => setEditing({ ...editing, studentName: event.target.value })} /></label>
        <label>Gender<select value={editing.gender} onChange={(event) => setEditing({ ...editing, gender: event.target.value })}><option>Male</option><option>Female</option><option>Other</option></select></label>
        <label>Section (optional)<input value={editing.section} onChange={(event) => setEditing({ ...editing, section: event.target.value })} maxLength={20} /></label>
        <label>Parent Name<input required value={editing.parentName} onChange={(event) => setEditing({ ...editing, parentName: event.target.value })} /></label>
        <label>Relation<input required value={editing.relation} onChange={(event) => setEditing({ ...editing, relation: event.target.value })} /></label>
        <label>DOB of Kid<input type="date" required value={editing.dob} onChange={(event) => setEditing({ ...editing, dob: event.target.value })} /></label>
        <button className="bridge-workspace-primary" type="submit">Save Student Changes</button>
      </form>}

      <div className="bridge-workspace-filters">
        <input aria-label="Search students" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search Student ID, name, parent or class…" />
        <select aria-label="Filter student status" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}><option>All</option><option>Active</option><option>Inactive</option></select>
      </div>
      <div className="bridge-workspace-summary"><strong>{scopedClasses.length}</strong> assigned classes <span>·</span> <strong>{visibleStudents.length}</strong> visible student records</div>
      {scopedClasses.length > 0 && <div className="bridge-incharge-class-chips">{scopedClasses.map((item) => { const assignment = assignedScopes.find((entry) => entry.className === item.name); return <span key={item.name}>{item.name} · {isScoped ? (assignment?.sections || []).join(", ") : (item.sections?.length ? item.sections.join(", ") : "Section not set")}</span>; })}</div>}
      {isScoped && assignedProfile && <p className="bridge-workspace-footnote">Showing only classes and sections assigned to {assignedProfile.name} ({assignedProfile.id}). Class setup and bulk Excel import are managed outside this scoped view.</p>}
      {assignedStaffId && !assignedProfile && <p className="bridge-workspace-message" role="alert">This Incharge ID is not active or could not be found. Please return to login and select a valid ID.</p>}
      <div className="bridge-staff-list">
        {visibleStudents.length ? visibleStudents.map((student) => <article className="bridge-staff-row" key={student.id}>
          <div className="bridge-staff-avatar" aria-hidden="true">{student.rollNumber}</div>
          <div className="bridge-staff-info"><strong>{student.studentName} {student.status === "Inactive" ? "· Inactive" : ""}</strong><span>{student.id} · {student.className}{student.section ? ` · Section ${student.section}` : " · Section not set"}</span><small>Parent: {student.parentName} ({student.relation}) · DOB: {student.dob}</small><small>Parent Login ID: {student.parentLoginId} · Initial PIN prepared for future secure setup</small></div>
          <div className="bridge-staff-actions"><button type="button" onClick={() => setEditing({ ...student })}>Edit</button><button type="button" onClick={() => toggleStudentStatus(student)}>{student.status === "Inactive" ? "Activate" : "Deactivate"}</button></div>
        </article>) : <div className="bridge-workspace-empty">No student records match this view.</div>}
      </div>
      {history.length > 0 && <div className="bridge-incharge-history"><h3>Recent Import History</h3>{history.map((item) => <div key={item.id}><strong>{item.fileName}</strong><span>{new Date(item.date).toLocaleString("en-IN")} · {item.added} added · {item.updated} updated · {item.skipped} skipped · {item.errors} issue(s)</span></div>)}</div>}
      <p className="bridge-workspace-footnote">Demo only: use fictional/sample records, not real student personal information. Records are stored in this browser on this device using local storage, not in a school database. Clearing browser data will remove them. New Student IDs use the current academic-year prefix + class number + two-digit roll number. Parent authentication and class-level permissions will be connected after the demo workflows are finalised.</p>
    </section>
  );
}
