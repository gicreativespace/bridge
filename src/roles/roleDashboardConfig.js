const roleDashboardConfig = {
  Principal: {
    subtitle: "A clear overview of school operations, people and academic activity",
    overview: [
      ["🏫", "School Overview", "Daily school operations and key information"],
      ["👥", "Staff & Roles", "People, responsibilities and access"],
      ["🎓", "Students", "Admissions, class lists and student records"]
    ],
    modules: [
      ["🏫", "School Overview", "A quick view of the school's daily operations", ["Review the school profile and academic year", "See important school updates", "Track pending administrative tasks"], { count: 2, tone: "new", label: "new updates" }],
      ["👥", "Staff & Roles", "Create staff profiles and organise responsibilities", ["Add and update teacher, incharge and office staff profiles", "Assign staff IDs and role access", "Assign teachers to classes and subjects", "Review staff responsibilities"], { count: 1, tone: "urgent", label: "pending items" }],
      ["📚", "Classes & Subjects", "Set up classes, sections and subject allocations", ["Create classes and sections", "Assign an incharge to each class or section", "Set up subjects for each class", "Assign subject teachers and review allocations"]],
      ["🗓️", "Timetable Setup", "Create teacher-wise weekly period schedules", ["Assign day, period and timings", "Select an active teacher and their assigned class and subject", "Publish a timetable for teachers"]],
      ["🎓", "Student Management", "Manage admissions and student information", ["Register new student admissions", "Create student IDs using the school ID format", "Assign class, section and roll number", "View and update student profiles", "Maintain parent and guardian details"]],
      ["📊", "Reports & Insights", "Understand attendance and academic progress", ["Review class-wise attendance summaries", "View student and class progress", "Review staff and school activity summaries", "Prepare school reports"]],
      ["📝", "Attendance Overview", "Review submitted school attendance and correction requests", ["View school-wide attendance totals", "Inspect class and section summaries", "Review attendance correction requests"]],
      ["📢", "Notices & Circulars", "Share important information with the school community", ["Create notices for the whole school or selected classes", "Publish circulars and important dates", "Review and manage published announcements"], { count: 3, tone: "new", label: "new notices" }],
      ["⚙️", "School Settings", "Manage school identity and academic preferences", ["Update school profile and contact information", "Set academic year and school calendar", "Review app preferences and school configuration"]]
    ]
  },
  Teachers: {
    subtitle: "Your classes, teaching schedule and school updates",
    overview: [["🗓️", "Timetable", "Your teaching schedule"], ["🏫", "My Classes", "Assigned classes and subjects"], ["📖", "Homework", "Simple class learning tasks"]],
    modules: [
      ["🗓️", "My Timetable", "View your teaching schedule", ["View assigned periods and class timings"]],
      ["📖", "Homework", "Share homework with your assigned classes", ["Create and share homework", "View previously shared homework"]],
      ["📢", "Notices", "Read school announcements and updates", ["Read school notices and important updates"]]
    ]
  },
  Incharges: {
    subtitle: "Manage your assigned classes, student records and daily attendance",
    overview: [["🏫", "Assigned Classes", "View your assigned classes"], ["👥", "Student Records", "Maintain assigned student records"], ["📝", "Attendance", "Submit daily class attendance"]],
    modules: [
      ["🏫", "Assigned Classes", "View your assigned classes and sections", ["View assigned classes and sections", "Review class-wise student counts"]],
      ["👥", "Student Records", "Import and maintain class-wise student lists", ["Upload one Excel workbook with one sheet per class", "Review student IDs and class details", "Prepare parent linking using each Student ID"], { count: 0, tone: "new", label: "student records" }],
      ["📝", "Attendance", "Mark and submit daily attendance for assigned classes", ["Select an assigned class and section", "Record daily student attendance", "Submit and review attendance history"]],
      ["📚", "Academic Coordination", "Class activities and academic follow-up", ["Coordinate academic activities", "Review class progress", "Share follow-up notes"]],
      ["📢", "Notices", "Important school and class updates", ["Read school notices", "View assigned-class updates", "Review coordination messages"], { count: 2, tone: "new", label: "new notices" }]
    ]
  },
  "Office Staff": {
    subtitle: "School office and administrative services",
    overview: [["🗂️", "Administration", "Student administration"], ["📄", "Documents", "Certificates and records"], ["💳", "Fee Records", "Fee administration"]],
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
    overview: [["👧", "My Children", "Linked child profiles"], ["📝", "Attendance", "Attendance updates"], ["📖", "Learning Diary", "Learning and homework"]],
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
