import { useMemo, useState } from "react";
import * as XLSX from "xlsx";
import { CLASS_NAMES } from "../../data/classSubjectCatalog";

const HEADERS = ["Roll No", "Student Name", "Gender", "Section", "Parent Name", "Relation", "DOB of Kid"];
const SECTION_OPTIONS = ["A", "B", "C", "D"];
const ACADEMIC_YEAR_PREFIX = "2026"; // Demo academic-year prefix for 2026–27. Move to School Settings later.

function clean(value) {
  return String(value ?? "").trim();
}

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
  if (match) return `${match[3]}-${match[2].padStart(2, "0")}-${match[1].padStart(2, "0")}`;
  match = text.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  return match ? text : "";
}

function formatDobCode(isoDate) {
  const [year, month, day] = (isoDate || "").split("-");
  return year && month && day ? `${day}${month}${year.slice(-2)}` : "";
}

function createStudentId(classNumber, rollNumber) {
  const roll = String(rollNumber).trim().replace(/\.0$/, "");
  return `${ACADEMIC_YEAR_PREFIX}${String(classNumber).padStart(2, "0")}${roll.padStart(2, "0")}`;
}

function getInitialPin(isoDate) {
  const code = formatDobCode(isoDate);
  return code ? String(919720 - Number(code)).padStart(6, "0") : "";
}

function normaliseHeader(value) {
  return clean(value).toLowerCase().replace(/[^a-z0-9]/g, "");
}

function makeTemplate() {
  const workbook = XLSX.utils.book_new();
  CLASS_NAMES.forEach((className) => {
    const sheet = XLSX.utils.aoa_to_sheet([HEADERS]);
    XLSX.utils.book_append_sheet(workbook, sheet, className);
  });
  XLSX.writeFile(workbook, "BRIDGE_Student_Import_Template.xlsx");
}

function parseWorkbook(workbook) {
  const imported = [];
  const errors = [];
  workbook.SheetNames.forEach((sheetName) => {
    const match = sheetName.match(/^class\s*(\d{1,2})$/i);
    if (!match || Number(match[1]) < 1 || Number(match[1]) > 10) {
      errors.push(`Ignored sheet "${sheetName}". Use sheet names Class 1 to Class 10.`);
      return;
    }
    const classNumber = Number(match[1]);
    const rows = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName], { defval: "", raw: true });
    if (!rows.length) return;
    rows.forEach((row, index) => {
      const values = Object.fromEntries(Object.entries(row).map(([key, value]) => [normaliseHeader(key), value]));
      const get = (header) => values[normaliseHeader(header)];
      const rollNumber = clean(get("Roll No")).replace(/\.0$/, "");
      const studentName = clean(get("Student Name"));
      const gender = clean(get("Gender"));
      const section = clean(get("Section")).toUpperCase();
      const parentName = clean(get("Parent Name"));
      const relation = clean(get("Relation"));
      const dob = parseDob(get("DOB of Kid"));
      const missing = [];
      if (!rollNumber) missing.push("Roll No");
      if (!studentName) missing.push("Student Name");
      if (!gender) missing.push("Gender");
      if (!parentName) missing.push("Parent Name");
      if (!relation) missing.push("Relation");
      if (!dob) missing.push("valid DOB of Kid");
      if (missing.length) {
        errors.push(`${sheetName}, row ${index + 2}: missing or invalid ${missing.join(", ")}.`);
        return;
      }
      if (section && !SECTION_OPTIONS.includes(section)) {
        errors.push(`${sheetName}, row ${index + 2}: Section must be A, B, C or D, or left blank.`);
        return;
      }
      imported.push({
        id: createStudentId(classNumber, rollNumber),
        className: `Class ${classNumber}`,
        rollNumber,
        studentName,
        gender,
        section,
        parentName,
        relation,
        dob,
        parentLoginId: createStudentId(classNumber, rollNumber),
        initialPinReady: Boolean(getInitialPin(dob))
      });
    });
  });
  return { imported, errors };
}

export default function DemoInchargeStudentWorkspace() {
  const [students, setStudents] = useState([]);
  const [classes, setClasses] = useState([]);
  const [selectedClass, setSelectedClass] = useState(CLASS_NAMES[0]);
  const [sections, setSections] = useState([]);
  const [search, setSearch] = useState("");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState([]);
  const [fileName, setFileName] = useState("");
  const [busy, setBusy] = useState(false);

  const visibleStudents = useMemo(() => students.filter((student) => {
    const text = [student.id, student.studentName, student.parentName, student.className, student.section, student.rollNumber].join(" ").toLowerCase();
    return text.includes(search.toLowerCase());
  }), [students, search]);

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

  async function handleFile(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    setBusy(true);
    setMessage("");
    setErrors([]);
    setFileName(file.name);
    try {
      const buffer = await file.arrayBuffer();
      const workbook = XLSX.read(buffer, { type: "array", cellDates: true });
      const result = parseWorkbook(workbook);
      const existingIds = new Set(students.map((student) => student.id));
      const seen = new Set();
      const unique = [];
      result.imported.forEach((student) => {
        if (existingIds.has(student.id) || seen.has(student.id)) {
          result.errors.push(`Duplicate Student ID ${student.id} (${student.className}, Roll ${student.rollNumber}).`);
          return;
        }
        seen.add(student.id);
        unique.push(student);
      });
      if (unique.length) {
        setStudents((current) => [...current, ...unique]);
        const importedClasses = [...new Set(unique.map((student) => student.className))];
        setClasses((current) => {
          const next = [...current];
          importedClasses.forEach((name) => {
            const sectionsFound = [...new Set(unique.filter((student) => student.className === name && student.section).map((student) => student.section))];
            const existing = next.find((item) => item.name === name);
            if (existing) existing.sections = [...new Set([...existing.sections, ...sectionsFound])];
            else next.push({ name, sections: sectionsFound });
          });
          return next;
        });
        setMessage(`${unique.length} student records imported into this demo. Parent Login ID is each Student ID.`);
      } else {
        setMessage("No valid new student rows were found. Review the import messages below.");
      }
      setErrors(result.errors);
    } catch {
      setMessage("Could not read this workbook. Please upload a valid .xlsx or .xls file.");
    } finally {
      setBusy(false);
      event.target.value = "";
    }
  }

  return (
    <section className="bridge-workspace">
      <div className="bridge-workspace-toolbar">
        <div><span className="bridge-workspace-kicker">DEMO DATA · INCHARGE WORKSPACE</span><h2>Class & Student Records</h2><p>Create class and section setup, then import student lists from one class-wise Excel workbook.</p></div>
        <button className="bridge-workspace-secondary" type="button" onClick={makeTemplate}>↓ Download Excel Template</button>
      </div>

      {message && <p className="bridge-workspace-message" role="status">{message}</p>}

      <div className="bridge-workspace-form bridge-incharge-class-form">
        <div className="bridge-workspace-form-heading"><h3>Class Setup</h3></div>
        <label>Class<select value={selectedClass} onChange={(event) => setSelectedClass(event.target.value)}>{CLASS_NAMES.map((name) => <option key={name}>{name}</option>)}</select></label>
        <div className="bridge-workspace-assignment-group">
          <span className="bridge-workspace-field-label">Sections (optional)</span>
          <div className="bridge-workspace-choice-grid">{SECTION_OPTIONS.map((section) => <label className="bridge-workspace-choice" key={section}><input type="checkbox" checked={sections.includes(section)} onChange={() => toggleSection(section)} />Section {section}</label>)}</div>
        </div>
        <button className="bridge-workspace-primary" type="button" onClick={saveClass}>Save Class Setup</button>
        <p className="bridge-workspace-footnote">Section can remain empty. Student rows can also have a blank Section value.</p>
      </div>

      <div className="bridge-incharge-upload">
        <div><strong>Upload Class-wise Student Excel</strong><p>One workbook · Sheets named Class 1 to Class 10 · Same columns in every sheet.</p></div>
        <label className="bridge-workspace-primary bridge-incharge-upload-button">
          {busy ? "Reading workbook…" : "Choose Excel File"}
          <input type="file" accept=".xlsx,.xls" onChange={handleFile} disabled={busy} />
        </label>
        {fileName && <small>Selected: {fileName}</small>}
        <small>Required columns: Roll No, Student Name, Gender, Section, Parent Name, Relation, DOB of Kid.</small>
      </div>

      {errors.length > 0 && <div className="bridge-workspace-import-errors"><strong>Import review · {errors.length} item(s)</strong><ul>{errors.map((error, index) => <li key={index}>{error}</li>)}</ul></div>}

      <div className="bridge-workspace-filters">
        <input aria-label="Search students" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search Student ID, name, parent or class…" />
      </div>

      <div className="bridge-workspace-summary"><strong>{classes.length}</strong> class setups <span>·</span> <strong>{students.length}</strong> student records</div>
      {classes.length > 0 && <div className="bridge-incharge-class-chips">{classes.map((item) => <span key={item.name}>{item.name} · {item.sections.length ? item.sections.join(", ") : "Section not set"}</span>)}</div>}
      <div className="bridge-staff-list">
        {visibleStudents.length ? visibleStudents.map((student) => (
          <article className="bridge-staff-row" key={student.id}>
            <div className="bridge-staff-avatar" aria-hidden="true">{student.rollNumber}</div>
            <div className="bridge-staff-info"><strong>{student.studentName}</strong><span>{student.id} · {student.className}{student.section ? ` · Section ${student.section}` : " · Section not set"}</span><small>Parent: {student.parentName} ({student.relation}) · DOB: {student.dob}</small><small>Parent Login ID: {student.parentLoginId} · Initial PIN prepared for secure setup</small></div>
          </article>
        )) : <div className="bridge-workspace-empty">No student records imported yet. Upload the class-wise Excel workbook to begin.</div>}
      </div>
      <p className="bridge-workspace-footnote">Demo only: imported records stay in this page session and are not saved to a database. Student IDs use the demo format 2026 + class number + roll number. The DOB-based initial PIN is not displayed or used for real authentication; secure Parent login will be implemented later.</p>
    </section>
  );
}
