import { useMemo, useState } from "react";
import { readDemoCollection } from "../../shared/data/demoSchoolStore";

const HOMEWORK_KEY = "bridge-demo-teacher-homework-v1";
const currentMonth = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
};
const readLocalList = (key) => {
  try {
    const value = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(value) ? value : [];
  } catch { return []; }
};
const classNumber = (value) => Number(String(value || "").replace(/[^0-9]/g, "")) || 99;
const safe = (value) => String(value ?? "").replace(/"/g, '""');
const csvCell = (value) => `"${safe(value)}"`;

function countStatuses(records) {
  return records.reduce((total, record) => {
    (record.students || []).forEach((student) => {
      total.total += 1;
      if (student.status === "Present") total.present += 1;
      else if (student.status === "Absent") total.absent += 1;
      else if (student.status === "Half Day Leave") total.halfDay += 1;
      else if (student.status === "Permission") total.permission += 1;
    });
    return total;
  }, { total: 0, present: 0, absent: 0, halfDay: 0, permission: 0 });
}

function Metric({ label, value, note, tone = "neutral" }) {
  return <article className={`bridge-report-metric is-${tone}`}><strong>{value}</strong><span>{label}</span>{note && <small>{note}</small>}</article>;
}

export default function DemoReportsWorkspace() {
  const [month, setMonth] = useState(currentMonth);
  const students = readDemoCollection("students", []);
  const staff = readDemoCollection("staff", []);
  const attendance = readDemoCollection("attendance", []);
  const corrections = readDemoCollection("attendanceCorrectionRequests", []);
  const timetable = readDemoCollection("timetable", []);
  const notices = readDemoCollection("notices", []);
  const homework = readLocalList(HOMEWORK_KEY);

  const activeStudents = students.filter((item) => item.status !== "Inactive");
  const activeStaff = staff.filter((item) => item.status === "Active");
  const classNames = [...new Set([
    ...students.map((item) => item.className),
    ...readDemoCollection("principalClasses", []).map((item) => item.name),
    ...readDemoCollection("inchargeClasses", []).map((item) => item.name)
  ].filter(Boolean))].sort((a, b) => classNumber(a) - classNumber(b));
  const monthlyRecords = attendance.filter((item) => item.status === "Submitted" && String(item.date || "").slice(0, 7) === month);
  const monthlyCounts = countStatuses(monthlyRecords);
  const publishedNotices = notices.filter((item) => item.status === "Published");
  const pendingCorrections = corrections.filter((item) => item.status === "Pending").length;

  const classRows = useMemo(() => classNames.map((name) => {
    const classStudents = activeStudents.filter((student) => student.className === name);
    const sections = [...new Set(classStudents.map((student) => student.section).filter(Boolean))].sort();
    const classRecords = monthlyRecords.filter((record) => record.className === name);
    const counts = countStatuses(classRecords);
    return { name, students: classStudents.length, sections: sections.length, submissions: classRecords.length, ...counts };
  }), [classNames.join("|"), activeStudents.length, monthlyRecords.length, month]);

  const reportRows = classRows.map((row) => [
    row.name, row.sections, row.students, row.submissions, row.total, row.present, row.absent, row.halfDay, row.permission
  ]);

  function exportCsv() {
    const headings = ["Class", "Sections", "Active Students", "Submitted Sections", "Recorded Students", "Present", "Absent", "Half Day Leave", "Permission"];
    const csv = [headings, ...reportRows].map((row) => row.map(csvCell).join(",")).join("\r\n");
    const blob = new Blob(["\\uFEFF", csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `BRIDGE-attendance-report-${month}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  return <section className="bridge-reports-workspace">
    <div className="bridge-reports-toolbar">
      <div><span className="bridge-workspace-kicker">PRINCIPAL WORKSPACE · DEMO DATA</span><h2>Reports & Insights</h2><p>A consolidated snapshot of students, staff, attendance and school activity.</p></div>
      <div className="bridge-reports-actions"><label>Attendance month<input type="month" value={month} onChange={(event) => setMonth(event.target.value)} /></label><button type="button" className="bridge-workspace-secondary" onClick={exportCsv}>Export CSV</button><button type="button" className="bridge-workspace-secondary" onClick={() => window.print()}>Print</button></div>
    </div>

    <div className="bridge-reports-section-heading"><h3>School Overview</h3><span>Current demo records</span></div>
    <div className="bridge-reports-metrics">
      <Metric label="Active Students" value={activeStudents.length} note={`${students.length - activeStudents.length} inactive`} tone="blue" />
      <Metric label="Active Staff" value={activeStaff.length} note={`${staff.length} staff profiles`} tone="violet" />
      <Metric label="Classes" value={classNames.length} note="Classes with setup or student records" tone="green" />
      <Metric label="Timetable Periods" value={timetable.length} note="Configured entries" tone="amber" />
    </div>

    <div className="bridge-reports-section-heading"><h3>Attendance Report</h3><span>{month}</span></div>
    <div className="bridge-reports-metrics">
      <Metric label="Recorded" value={monthlyCounts.total} note={`${monthlyRecords.length} submitted sections`} tone="blue" />
      <Metric label="Present" value={monthlyCounts.present} tone="green" />
      <Metric label="Absent" value={monthlyCounts.absent} tone="red" />
      <Metric label="Half Day" value={monthlyCounts.halfDay} tone="amber" />
      <Metric label="Permission" value={monthlyCounts.permission} tone="blue" />
    </div>
    {monthlyRecords.length ? <div className="bridge-reports-table-wrap"><table className="bridge-reports-table"><thead><tr><th>Class</th><th>Sections submitted</th><th>Recorded</th><th>Present</th><th>Absent</th><th>Half Day</th><th>Permission</th></tr></thead><tbody>{classRows.filter((row) => row.submissions).map((row) => <tr key={row.name}><th>{row.name}</th><td>{row.submissions}</td><td>{row.total}</td><td>{row.present}</td><td>{row.absent}</td><td>{row.halfDay}</td><td>{row.permission}</td></tr>)}</tbody></table></div> : <div className="bridge-workspace-empty">No submitted attendance records for this month yet. Attendance figures will appear after Incharges submit their daily records.</div>}

    <div className="bridge-reports-section-heading"><h3>Class Strength</h3><span>{classRows.length} classes</span></div>
    {classRows.length ? <div className="bridge-reports-class-list">{classRows.map((row) => <article className="bridge-reports-class-row" key={row.name}><div><strong>{row.name}</strong><small>{row.sections} sections · {row.submissions} attendance submissions this month</small></div><div className="bridge-reports-class-count"><strong>{row.students}</strong><small>Active students</small></div></article>)}</div> : <div className="bridge-workspace-empty">No class or student records are available in this demo yet.</div>}

    <div className="bridge-reports-section-heading"><h3>School Activity</h3><span>Current totals</span></div>
    <div className="bridge-reports-metrics">
      <Metric label="Homework Items" value={homework.length} note="Teacher-created demo tasks" tone="violet" />
      <Metric label="Published Notices" value={publishedNotices.length} note="Visible school notices" tone="blue" />
      <Metric label="Pending Corrections" value={pendingCorrections} note="Attendance requests awaiting review" tone={pendingCorrections ? "amber" : "green"} />
    </div>

    <div className="bridge-reports-section-heading"><h3>Staff Distribution</h3><span>Active profiles by role</span></div>
    <div className="bridge-reports-staff-list">{["Teacher", "Incharge", "Office Staff"].map((roleName) => {
      const count = activeStaff.filter((person) => person.role === roleName).length;
      return <div key={roleName}><span>{roleName}</span><strong>{count}</strong></div>;
    })}</div>
    <p className="bridge-workspace-footnote">Demo report only. Data is read from this browser's local demo store. No Firestore connection or live multi-device reporting is active yet. Attendance totals include submitted records only.</p>
  </section>;
}
