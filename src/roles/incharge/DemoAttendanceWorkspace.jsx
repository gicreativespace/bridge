import { useMemo, useState } from "react";
import { readDemoCollection, writeDemoCollection } from "../../shared/data/demoSchoolStore";

const ATTENDANCE_KEY = "bridge-demo-attendance-drafts-v1";
const STATUSES = ["Present", "Absent", "Half Day Leave", "Permission"];
const STATUS_TONES = {
  Submitted: "info",
  "Not Submitted": "muted",
  Present: "success",
  Absent: "danger",
  "Half Day Leave": "warning",
  Permission: "info"
};
const todayKey = () => {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
};
const readDrafts = () => {
  try { return JSON.parse(localStorage.getItem(ATTENDANCE_KEY) || "{}"); }
  catch { return {}; }
};
const saveDrafts = (value) => localStorage.setItem(ATTENDANCE_KEY, JSON.stringify(value));
const keyFor = (date, className, section) => [date, className, section].join("|");
const getStudentId = (student) => student.id || student.studentId || student.studentID;
const getStudentName = (student) => student.studentName || student.name || "Unnamed student";
const getClassNumber = (name) => Number(String(name || "").replace(/[^0-9]/g, "")) || 99;
const countStatuses = (students = []) => ({
  total: students.length,
  present: students.filter((item) => item.status === "Present").length,
  absent: students.filter((item) => item.status === "Absent").length,
  halfDay: students.filter((item) => item.status === "Half Day Leave").length,
  permission: students.filter((item) => item.status === "Permission").length
});
const formatDate = (value) => value ? new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric" }).format(new Date(value + "T00:00:00")) : "";

function StatusTag({ status }) {
  return <span className={`bridge-attendance-tag is-${STATUS_TONES[status] || "muted"}`}>{status}</span>;
}

function SummaryCards({ counts }) {
  return <div className="bridge-attendance-summary">
    <div className="is-total"><strong>{counts.total}</strong><span>Total</span></div>
    <div className="is-present"><strong>{counts.present}</strong><span>Present</span></div>
    <div className="is-absent"><strong>{counts.absent}</strong><span>Absent</span></div>
    <div className="is-half"><strong>{counts.halfDay}</strong><span>Half Day</span></div>
    <div className="is-permission"><strong>{counts.permission}</strong><span>Permission</span></div>
  </div>;
}

export default function DemoAttendanceWorkspace({ mode, staffId = "", profile = null }) {
  const [date, setDate] = useState(todayKey);
  const [students] = useState(() => readDemoCollection("students", []));
  const [staff] = useState(() => readDemoCollection("staff", []));
  const [records, setRecords] = useState(() => readDemoCollection("attendance", []));
  const [requests, setRequests] = useState(() => readDemoCollection("attendanceCorrectionRequests", []));
  const [drafts, setDrafts] = useState(readDrafts);
  const [className, setClassName] = useState("");
  const [section, setSection] = useState("");
  const [message, setMessage] = useState("");
  const [reason, setReason] = useState("");
  const [correctionTarget, setCorrectionTarget] = useState(null);
  const [correctionStatus, setCorrectionStatus] = useState("Present");
  const [view, setView] = useState("today");

  const incharge = staff.find((person) => person.id === staffId && person.role === "Incharge" && person.status === "Active");
  const assignments = incharge?.assignments || [];
  const assignedStudents = useMemo(() => students.filter((student) =>
    assignments.some((assignment) => assignment.className === student.className && (assignment.sections || []).includes(student.section))
  ), [students, assignments]);
  const classOptions = [...new Set(assignedStudents.map((student) => student.className))].sort((a, b) => getClassNumber(a) - getClassNumber(b));
  const selectedAssignment = assignments.find((item) => item.className === className);
  const sectionOptions = selectedAssignment?.sections || [];
  const roster = assignedStudents.filter((student) => student.className === className && student.section === section)
    .sort((a, b) => Number(a.rollNumber || a.roll || 0) - Number(b.rollNumber || b.roll || 0));
  const recordKey = keyFor(date, className, section);
  const submittedRecord = records.find((item) => item.key === recordKey);
  const draft = drafts[recordKey] || roster.map((student) => ({ studentId: getStudentId(student), studentName: getStudentName(student), rollNumber: student.rollNumber || student.roll || "", status: "Present" }));
  const draftCounts = countStatuses(draft);
  const visibleRecords = records.filter((item) => item.date === date);
  const overallCounts = visibleRecords.reduce((total, item) => {
    const counts = countStatuses(item.students || []);
    return Object.fromEntries(Object.keys(total).map((key) => [key, total[key] + counts[key]]));
  }, { total: 0, present: 0, absent: 0, halfDay: 0, permission: 0 });
  const selectedStudentId = profile?.studentId || profile?.studentID || profile?.childId || "";
  const linkedIds = profile?.linkedStudentIds || (selectedStudentId ? [selectedStudentId] : []);
  const parentRecords = records.map((record) => ({ ...record, students: (record.students || []).filter((student) => linkedIds.includes(student.studentId)) }))
    .filter((record) => record.students.length).sort((a, b) => b.date.localeCompare(a.date));

  function updateDraft(studentId, status) {
    const next = { ...drafts, [recordKey]: draft.map((item) => item.studentId === studentId ? { ...item, status } : item) };
    setDrafts(next);
    saveDrafts(next);
  }

  function submitAttendance() {
    if (!className || !section || !roster.length) { setMessage("Select an assigned class and section with students."); return; }
    if (submittedRecord) { setMessage("Attendance is already submitted. Request a correction if needed."); return; }
    const nextRecord = {
      key: recordKey, date, className, section, inchargeStaffId: staffId,
      status: "Submitted", submittedAt: new Date().toISOString(),
      students: draft.map((item) => ({ ...item }))
    };
    const next = [...records.filter((item) => item.key !== recordKey), nextRecord];
    writeDemoCollection("attendance", next);
    setRecords(next);
    const nextDrafts = { ...drafts };
    delete nextDrafts[recordKey];
    setDrafts(nextDrafts);
    saveDrafts(nextDrafts);
    setMessage("Attendance submitted for this class and section.");
  }

  function requestCorrection() {
    if (!correctionTarget || !reason.trim()) { setMessage("Choose a student and enter a correction reason."); return; }
    const next = [...requests, {
      id: `correction-${Date.now()}`, recordKey, date, className, section,
      studentId: correctionTarget.studentId, studentName: correctionTarget.studentName,
      currentStatus: correctionTarget.status, requestedStatus: correctionStatus,
      reason: reason.trim(), requestedBy: staffId, requestedAt: new Date().toISOString(), status: "Pending"
    }];
    writeDemoCollection("attendanceCorrectionRequests", next);
    setRequests(next);
    setReason("");
    setCorrectionTarget(null);
    setMessage("Correction request sent to Principal.");
  }

  function reviewRequest(request, decision) {
    const next = requests.map((item) => item.id === request.id ? { ...item, status: decision, reviewedAt: new Date().toISOString() } : item);
    writeDemoCollection("attendanceCorrectionRequests", next);
    setRequests(next);
    setMessage(decision === "Approved" ? "Correction approved. Incharge can now apply it." : "Correction request rejected.");
  }

  function applyApprovedCorrection(request) {
    const record = records.find((item) => item.key === request.recordKey);
    if (!record) return;
    const nextRecords = records.map((item) => item.key !== request.recordKey ? item : {
      ...item,
      students: item.students.map((student) => student.studentId === request.studentId ? { ...student, status: request.requestedStatus } : student),
      corrections: [...(item.corrections || []), {
        studentId: request.studentId, from: request.currentStatus, to: request.requestedStatus,
        reason: request.reason, approvedBy: request.reviewedBy || "Principal", appliedBy: staffId,
        appliedAt: new Date().toISOString()
      }]
    });
    writeDemoCollection("attendance", nextRecords);
    const nextRequests = requests.map((item) => item.id === request.id ? { ...item, status: "Applied", appliedAt: new Date().toISOString() } : item);
    writeDemoCollection("attendanceCorrectionRequests", nextRequests);
    setRecords(nextRecords);
    setRequests(nextRequests);
    setMessage("Approved correction applied and audit details saved.");
  }

  if (mode === "principal") {
    const pending = requests.filter((item) => item.status === "Pending");
    const sectionRoster = [...new Map(students.filter((student) => student.className && student.section).map((student) => [`${student.className}|${student.section}`, { className: student.className, section: student.section, total: students.filter((item) => item.className === student.className && item.section === student.section).length }])).values()];
    const classGroups = [...new Set([...sectionRoster.map((item) => item.className), ...visibleRecords.map((item) => item.className)])].sort((a, b) => getClassNumber(a) - getClassNumber(b));
    return <section className="bridge-attendance-workspace">
      <div className="bridge-attendance-toolbar"><div><span className="bridge-workspace-kicker">SCHOOL-WIDE VIEW</span><h2>Attendance Overview</h2><p>One consolidated view of submitted class attendance.</p></div><label>Attendance date<input type="date" value={date} onChange={(event) => setDate(event.target.value)} /></label></div>
      <div className="bridge-attendance-total"><div><strong>{overallCounts.total}</strong><span>Students recorded</span></div><div><strong>{visibleRecords.length}</strong><span>Sections submitted</span></div><div><strong>{pending.length}</strong><span>Correction requests</span></div></div>
      <SummaryCards counts={overallCounts} />
      <div className="bridge-attendance-section-heading"><h3>Class & Section Details</h3><span>{visibleRecords.length} submitted sections</span></div>
      {classGroups.length ? classGroups.map((name) => <div className="bridge-attendance-class-group" key={name}><h4>{name}</h4>{[...new Set([...sectionRoster.filter((item) => item.className === name).map((item) => item.section), ...visibleRecords.filter((item) => item.className === name).map((item) => item.section)])].sort().map((sectionName) => {
        const record = visibleRecords.find((item) => item.className === name && item.section === sectionName);
        const counts = record ? countStatuses(record.students || []) : { total: sectionRoster.find((item) => item.className === name && item.section === sectionName)?.total || 0, present: 0, absent: 0, halfDay: 0, permission: 0 };
        return <div className="bridge-attendance-record-row" key={sectionName}><div><strong>Section {sectionName}</strong><small>{record ? `${counts.total} students · ${counts.present} present · ${counts.absent} absent · ${counts.halfDay} half day · ${counts.permission} permission` : `${counts.total} students · Awaiting submission`}</small></div><StatusTag status={record ? "Submitted" : "Not Submitted"} /></div>;
      })}</div>) : <div className="bridge-workspace-empty">No submitted attendance records for this date.</div>}
      <div className="bridge-attendance-section-heading"><h3>Correction Requests</h3><span>{pending.length} pending</span></div>
      {requests.filter((item) => item.status !== "Applied").slice().reverse().map((request) => <div className="bridge-attendance-request" key={request.id}><div><strong>{request.studentName} · {request.className} {request.section}</strong><small>{request.currentStatus} → {request.requestedStatus} · {request.reason}</small><small>{request.status}</small></div>{request.status === "Pending" && <div className="bridge-staff-actions"><button type="button" onClick={() => reviewRequest(request, "Approved")}>Approve</button><button className="danger" type="button" onClick={() => reviewRequest(request, "Rejected")}>Reject</button></div>}</div>)}
    </section>;
  }

  if (mode === "parent") {
    return <section className="bridge-attendance-workspace"><div className="bridge-attendance-toolbar"><div><span className="bridge-workspace-kicker">FAMILY VIEW</span><h2>Attendance History</h2><p>Only attendance records for your linked child are shown.</p></div></div>{parentRecords.length ? parentRecords.map((record) => <div className="bridge-attendance-parent-record" key={record.key}><strong>{formatDate(record.date)} · {record.className} {record.section}</strong>{record.students.map((student) => <div key={student.studentId}><span>{student.studentName}</span><StatusTag status={student.status} /></div>)}</div>) : <div className="bridge-workspace-empty">No linked child attendance is available in this demo yet.</div>}</section>;
  }

  return <section className="bridge-attendance-workspace">
    <div className="bridge-attendance-toolbar"><div><span className="bridge-workspace-kicker">INCHARGE WORKSPACE</span><h2>Daily Attendance</h2><p>All students start as Present. Update changes during the school day, then submit at day end.</p></div><label>Date<input type="date" value={date} onChange={(event) => setDate(event.target.value)} /></label></div>
    {!incharge ? <div className="bridge-workspace-empty">Your active Incharge profile could not be found. Please return and select your Staff ID.</div> : <>
      <div className="bridge-attendance-selectors"><label>Class<select value={className} onChange={(event) => { setClassName(event.target.value); setSection(""); setMessage(""); }}><option value="">Select class</option>{classOptions.map((name) => <option key={name}>{name}</option>)}</select></label><label>Section<select value={section} onChange={(event) => { setSection(event.target.value); setMessage(""); }} disabled={!className}><option value="">Select section</option>{sectionOptions.map((name) => <option key={name}>{name}</option>)}</select></label></div>
      {className && section && <><div className="bridge-attendance-record-heading"><div><strong>{className} · Section {section}</strong><small>{formatDate(date)}</small></div>{submittedRecord ? <StatusTag status="Submitted" /> : <StatusTag status="Not Submitted" />}</div>
        <SummaryCards counts={submittedRecord ? countStatuses(submittedRecord.students) : draftCounts} />
        {submittedRecord ? <><div className="bridge-workspace-message">Attendance submitted. Changes require Principal approval.</div>{submittedRecord.students.map((student) => <div className="bridge-attendance-student" key={student.studentId}><div><strong>{student.rollNumber ? `#${student.rollNumber} · ` : ""}{student.studentName}</strong><small>{student.studentId}</small></div><StatusTag status={student.status} /></div>)}
          <div className="bridge-attendance-correction"><h3>Request a correction</h3><p>Select a student, choose the correct status and provide a reason.</p><select value={correctionTarget?.studentId || ""} onChange={(event) => setCorrectionTarget(submittedRecord.students.find((item) => item.studentId === event.target.value) || null)}><option value="">Select student</option>{submittedRecord.students.map((item) => <option key={item.studentId} value={item.studentId}>{item.studentName}</option>)}</select><select value={correctionStatus} onChange={(event) => setCorrectionStatus(event.target.value)}>{STATUSES.map((status) => <option key={status}>{status}</option>)}</select><textarea value={reason} onChange={(event) => setReason(event.target.value)} placeholder="Reason for correction" /><button className="bridge-workspace-primary" type="button" onClick={requestCorrection}>Send correction request</button></div>
        </> : <><div className="bridge-attendance-student-list">{draft.map((student) => <div className="bridge-attendance-student" key={student.studentId}><div><strong>{student.rollNumber ? `#${student.rollNumber} · ` : ""}{student.studentName}</strong><small>{student.studentId}</small></div><select aria-label={`Attendance status for ${student.studentName}`} value={student.status} onChange={(event) => updateDraft(student.studentId, event.target.value)}>{STATUSES.map((status) => <option key={status}>{status}</option>)}</select></div>)}</div><button className="bridge-workspace-primary bridge-attendance-submit" type="button" onClick={submitAttendance}>Submit final attendance</button><p className="bridge-workspace-footnote">Your draft is saved on this device. It is not visible to Principal or Parents until submitted.</p></>}
      </>}
      {message && <p className="bridge-workspace-message" role="status">{message}</p>}
      <div className="bridge-attendance-section-heading"><h3>Approved correction requests</h3></div>
      {requests.filter((item) => item.requestedBy === staffId && item.status === "Approved").map((item) => <div className="bridge-attendance-request" key={item.id}><div><strong>{item.studentName}</strong><small>{item.currentStatus} → {item.requestedStatus}</small></div><button type="button" className="bridge-workspace-secondary" onClick={() => applyApprovedCorrection(item)}>Apply correction</button></div>)}
    </>}
  </section>;
}
