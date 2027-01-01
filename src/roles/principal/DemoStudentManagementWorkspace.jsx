import { useEffect, useMemo, useState } from "react";
import { readDemoCollection, writeDemoCollection } from "../../shared/data/demoSchoolStore";

const ACADEMIC_YEAR_KEY = "bridge-demo-academic-year-v1";
const DEFAULT_ACADEMIC_YEAR = "2026-27";

function getNextAcademicYear(value) {
  const start = Number(String(value).slice(0, 4));
  return Number.isFinite(start) ? `${start + 1}-${String((start + 2) % 100).padStart(2, "0")}` : "2027-28";
}

function classNumber(value) {
  const match = String(value || "").match(/^Class\s+(\d{1,2})$/i);
  return match ? Number(match[1]) : 0;
}

function readYear() {
  try { return localStorage.getItem(ACADEMIC_YEAR_KEY) || DEFAULT_ACADEMIC_YEAR; }
  catch { return DEFAULT_ACADEMIC_YEAR; }
}

export default function DemoStudentManagementWorkspace() {
  const [students, setStudents] = useState(() => readDemoCollection("students", []));
  const [alumni, setAlumni] = useState(() => readDemoCollection("alumni", []));
  const [history, setHistory] = useState(() => readDemoCollection("promotionHistory", []));
  const [currentYear, setCurrentYear] = useState(readYear);
  const [message, setMessage] = useState("");
  const nextYear = getNextAcademicYear(currentYear);

  useEffect(() => { writeDemoCollection("students", students); }, [students]);
  useEffect(() => { writeDemoCollection("alumni", alumni); }, [alumni]);
  useEffect(() => { writeDemoCollection("promotionHistory", history); }, [history]);

  const activeStudents = useMemo(
    () => students.filter((student) => student.status !== "Inactive" && classNumber(student.className) >= 1 && classNumber(student.className) <= 10),
    [students]
  );
  const counts = useMemo(() => Array.from({ length: 10 }, (_, index) => {
    const name = `Class ${index + 1}`;
    return { name, count: activeStudents.filter((student) => student.className === name).length };
  }), [activeStudents]);
  const completedClass10 = activeStudents.filter((student) => student.className === "Class 10").length;
  const promotedBefore = history.some((item) => item.fromYear === currentYear);
  const alumniYears = [...new Set(alumni.map((item) => item.alumniYear).filter(Boolean))].sort().reverse();

  function confirmPromotion() {
    if (promotedBefore) {
      setMessage(`Promotion for ${currentYear} has already been completed.`);
      return;
    }
    if (!activeStudents.length) {
      setMessage("There are no active student records to promote.");
      return;
    }
    const approved = window.confirm(
      `Promote all active students for ${currentYear} to ${nextYear}? Class 10 students will move to Alumni (${currentYear}). This action is recorded in this demo.`
    );
    if (!approved) return;

    const now = new Date().toISOString();
    const activeIds = new Set(activeStudents.map((student) => student.id));
    const remaining = students.filter((student) => !activeIds.has(student.id));
    const promoted = [];
    const graduating = [];

    activeStudents.forEach((student) => {
      const number = classNumber(student.className);
      const historyEntry = {
        academicYear: currentYear,
        className: student.className,
        section: student.section || "",
        rollNumber: student.rollNumber || ""
      };
      if (number === 10) {
        graduating.push({
          id: student.id,
          studentId: student.id,
          studentName: student.studentName,
          gender: student.gender || "",
          dob: student.dob || "",
          lastClass: "Class 10",
          lastSection: student.section || "",
          lastRollNumber: student.rollNumber || "",
          alumniYear: currentYear,
          status: "Alumni",
          graduatedAt: now
        });
      } else {
        promoted.push({
          ...student,
          className: `Class ${number + 1}`,
          academicYear: nextYear,
          classHistory: [...(student.classHistory || []), historyEntry],
          updatedAt: now
        });
      }
    });

    setStudents([...remaining, ...promoted]);
    setAlumni((current) => {
      const existing = new Set(current.map((item) => item.id));
      return [...current, ...graduating.filter((item) => !existing.has(item.id))];
    });
    setHistory((current) => [...current, {
      id: `promotion-${currentYear}`,
      fromYear: currentYear,
      toYear: nextYear,
      promoted: promoted.length,
      graduated: graduating.length,
      completedAt: now
    }]);
    localStorage.setItem(ACADEMIC_YEAR_KEY, nextYear);
    setCurrentYear(nextYear);
    setMessage(`Promotion complete: ${promoted.length} students moved to the next class and ${graduating.length} students added to Alumni for ${currentYear}. New Class 1 is ready for fresh admissions.`);
  }

  return (
    <section className="bridge-workspace">
      <div className="bridge-workspace-toolbar">
        <div>
          <span className="bridge-workspace-kicker">DEMO DATA · PRINCIPAL WORKSPACE</span>
          <h2>Student Management</h2>
          <p>Review active student records, complete annual class promotion and maintain year-wise Alumni records.</p>
        </div>
      </div>

      {message && <p className="bridge-workspace-message" role="status">{message}</p>}

      <div className="bridge-workspace-summary">
        <strong>{currentYear}</strong> current academic year
        <span>·</span>
        <strong>{activeStudents.length}</strong> active students
        <span>·</span>
        <strong>{alumni.length}</strong> alumni
      </div>

      <div className="bridge-workspace-form">
        <div className="bridge-workspace-form-heading">
          <h3>Annual Class Promotion</h3>
          <span className="bridge-workspace-field-label">{currentYear} → {nextYear}</span>
        </div>
        <p>One confirmation moves all active students to the next class. Class 10 students are added to Alumni under the year they completed Class 10.</p>
        <div className="bridge-staff-list">
          {counts.map((item) => (
            <article className="bridge-staff-row" key={item.name}>
              <div className="bridge-staff-avatar" aria-hidden="true">{item.name.replace("Class ", "")}</div>
              <div className="bridge-staff-info">
                <strong>{item.name}</strong>
                <span>{item.count} active student(s)</span>
                <small>{item.name === "Class 10" ? `→ Alumni · ${currentYear}` : `→ Class ${classNumber(item.name) + 1} · ${nextYear}`}</small>
              </div>
            </article>
          ))}
        </div>
        <div className="bridge-workspace-summary">
          <strong>{activeStudents.length - completedClass10}</strong> students to promote
          <span>·</span>
          <strong>{completedClass10}</strong> Class 10 students to Alumni
        </div>
        <button className="bridge-workspace-primary" type="button" onClick={confirmPromotion} disabled={promotedBefore || activeStudents.length === 0}>
          {promotedBefore ? `Promotion Completed for ${currentYear}` : `Confirm Promotion to ${nextYear}`}
        </button>
        <p className="bridge-workspace-footnote">Student IDs remain unchanged during promotion. Class and academic-year details are updated in the shared demo records. New Class 1 admissions can be added after promotion.</p>
      </div>

      <div className="bridge-workspace-form">
        <div className="bridge-workspace-form-heading">
          <h3>Alumni Directory</h3>
          <strong>{alumni.length} records</strong>
        </div>
        <p>Class 10 graduates are grouped by the academic year in which they completed Class 10. Alumni records have no Parent Login ID or Parent access.</p>
        {alumniYears.length ? alumniYears.map((year) => {
          const entries = alumni.filter((item) => item.alumniYear === year);
          return (
            <div className="bridge-incharge-history" key={year}>
              <h3>{year} · Alumni</h3>
              {entries.map((item) => (
                <div key={item.id}>
                  <strong>{item.studentName}</strong>
                  <span>{item.studentId} · Class 10{item.lastSection ? ` · Section ${item.lastSection}` : ""}{item.lastRollNumber ? ` · Roll ${item.lastRollNumber}` : ""}</span>
                </div>
              ))}
            </div>
          );
        }) : <div className="bridge-workspace-empty">No Alumni records yet. Class 10 students will appear here after annual promotion.</div>}
      </div>

      {history.length > 0 && (
        <div className="bridge-incharge-history">
          <h3>Promotion History</h3>
          {history.slice().reverse().map((item) => (
            <div key={item.id}>
              <strong>{item.fromYear} → {item.toYear}</strong>
              <span>{item.promoted} promoted · {item.graduated} added to Alumni · {new Date(item.completedAt).toLocaleString("en-IN")}</span>
            </div>
          ))}
        </div>
      )}
      <p className="bridge-workspace-footnote">Demo only: records are stored in this browser on this device. Promotion is not yet connected to Firebase or a live school database. Use sample records only.</p>
    </section>
  );
}
