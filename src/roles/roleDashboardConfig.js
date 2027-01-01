const roleDashboardConfig = {
  Principal: {
    subtitle: "School leadership and administration",
    overview: [
      ["🏫", "School Overview", "A central view of school operations"],
      ["👥", "People & Roles", "Manage staff responsibilities and access"],
      ["📊", "Reports", "Review school-wide information"]
    ],
    modules: [
      ["🏫", "School Overview", "School profile, daily activity and key updates", ["School profile and academic year", "Daily school summary", "Important pending updates"], { count: 2, tone: "new", label: "new updates" }],
      ["👥", "Staff & Roles", "Staff directory, role access and responsibilities", ["Create and update staff profiles", "Assign teacher and incharge roles", "Review staff access"], { count: 1, tone: "urgent", label: "pending items" }],
      ["📚", "Classes & Subjects", "Class structure, sections and subject setup", ["Create classes and sections", "Assign class incharges", "Map subjects and teachers"]],
      ["📊", "Reports & Insights", "Attendance, academics and school summaries", ["Attendance summaries", "Academic progress overview", "School reports"]],
      ["📢", "Notices & Circulars", "School-wide announcements and communication", ["Create school notices", "Share circulars", "Review published notices"], { count: 3, tone: "new", label: "new notices" }],
      ["⚙️", "School Settings", "School configuration and preferences", ["School information", "Academic year settings", "App preferences"]]
    ]
  },
  Teachers: {
    subtitle: "Teaching, learning and student progress",
    overview: [
      ["🗓️", "Timetable", "Your teaching schedule"],
      ["📝", "Attendance", "Daily class attendance"],
      ["📖", "Learning", "Lessons and homework"]
    ],
    modules: [
      ["🗓️", "My Timetable", "Daily periods and teaching schedule", ["View daily and weekly periods", "See class and subject details", "Review timetable changes"]],
      ["🏫", "My Classes", "Assigned classes and student lists", ["View assigned classes", "Open class student lists", "View subject assignments"]],
      ["📝", "Attendance", "Class attendance and daily records", ["Mark student attendance", "Review daily attendance", "Submit attendance for review"], { count: 2, tone: "urgent", label: "pending submissions" }],
      ["📖", "Learning & Homework", "Lessons, classwork and homework", ["Share lesson details", "Create homework tasks", "Review learning activity"]],
      ["📊", "Student Progress", "Learning progress and assessment records", ["Record assessment observations", "Review student progress", "Identify learning support needs"]],
      ["📢", "Notices", "School updates and teacher communication", ["Read school notices", "View class announcements", "Check staff updates"], { count: 4, tone: "new", label: "new notices" }]
    ]
  },
  Incharges: {
    subtitle: "Class coordination and academic follow-up",
    overview: [
      ["🏫", "Assigned Classes", "Your class responsibilities"],
      ["📝", "Attendance Review", "Class attendance status"],
      ["📚", "Coordination", "Academic follow-up"]
    ],
    modules: [
      ["🏫", "Assigned Classes", "Classes and sections under your care", ["View assigned classes and sections", "See class teacher details", "Review class information"]],
      ["👥", "Student Records", "Student information and class lists", ["View student lists", "Review student profile details", "Track record updates"]],
      ["📝", "Attendance Review", "Review class attendance status", ["Check daily attendance submissions", "Identify missing submissions", "Follow up with class teachers"], { count: 3, tone: "urgent", label: "pending reviews" }],
      ["📚", "Academic Coordination", "Class activities and academic follow-up", ["Coordinate academic activities", "Review class progress", "Share follow-up notes"]],
      ["📢", "Notices", "Important school and class updates", ["Read school notices", "View assigned-class updates", "Review coordination messages"], { count: 2, tone: "new", label: "new notices" }]
    ]
  },
  "Office Staff": {
    subtitle: "School office and administrative services",
    overview: [
      ["🗂️", "Administration", "Student administration"],
      ["📄", "Documents", "Certificates and records"],
      ["💳", "Fee Records", "Fee administration"]
    ],
    modules: [
      ["🗂️", "Student Administration", "Admissions and student records", ["Register student details", "Update approved student records", "Review admission information"], { count: 1, tone: "urgent", label: "pending records" }],
      ["👩‍🏫", "Staff Directory", "Staff information and contact records", ["View staff directory", "Maintain permitted contact details", "Review staff records"]],
      ["📄", "Certificates & Documents", "School document requests and records", ["Track certificate requests", "Prepare document records", "Review request status"], { count: 2, tone: "new", label: "new requests" }],
      ["💳", "Fee Records", "Fee entries and payment status", ["View fee structure", "Record authorised fee payments", "Review payment status"]],
      ["📢", "Notices", "Office announcements and updates", ["Read office notices", "View school circulars", "Review administrative updates"]]
    ]
  },
  Parents: {
    subtitle: "Your children’s school journey in one place",
    overview: [
      ["👧", "My Children", "Linked child profiles"],
      ["📝", "Attendance", "Attendance updates"],
      ["📖", "Learning Diary", "Learning and homework"]
    ],
    modules: [
      ["👧", "My Children", "View linked children and their school details", ["View linked child profiles", "Switch between children", "Review class and school details"]],
      ["📝", "Attendance", "View attendance updates", ["View daily attendance", "Review attendance history", "See school-shared attendance notes"], { count: 1, tone: "new", label: "new updates" }],
      ["📖", "Learning Diary", "Homework, learning activities and updates", ["View homework and classwork", "Read teacher learning updates", "Follow school learning activities"]],
      ["📢", "School Notices", "Read important school announcements", ["View school notices", "Read class announcements", "Keep track of important dates"], { count: 3, tone: "new", label: "new notices" }],
      ["✉️", "Leave Requests", "View and submit leave requests", ["Submit a leave request", "View request status", "Review school responses"]]
    ]
  }
};

export default roleDashboardConfig;
