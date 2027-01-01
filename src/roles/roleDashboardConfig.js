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
      ["🎓", "Student Management", "Manage admissions and student information", ["Register new student admissions", "Create student IDs using the school ID format", "Assign class, section and roll number", "View and update student profiles", "Maintain parent and guardian details"]],
      ["📊", "Reports & Insights", "Understand attendance and academic progress", ["Review class-wise attendance summaries", "View student and class progress", "Review staff and school activity summaries", "Prepare school reports"]],
      ["📢", "Notices & Circulars", "Share important information with the school community", ["Create notices for the whole school or selected classes", "Publish circulars and important dates", "Review and manage published announcements"], { count: 3, tone: "new", label: "new notices" }],
      ["⚙️", "School Settings", "Manage school identity and academic preferences", ["Update school profile and contact information", "Set academic year and school calendar", "Review app preferences and school configuration"]]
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
    subtitle: "Create class groups, organise sections and maintain class-wise student records",
    overview: [
      ["🏫", "Class Setup", "Create classes and sections"],
      ["📄", "Excel Import", "Upload class-wise student lists"],
      ["👨‍👩‍👧", "Parent Linking", "Prepare student-based parent access"]
    ],
    modules: [
      ["🏫", "Assigned Classes", "Create and organise class and section setup", ["Create class setup", "Add sections when needed", "Review class-wise student counts"]],
      ["👥", "Student Records", "Import and maintain class-wise student lists", ["Upload one Excel workbook with one sheet per class", "Review student IDs and class details", "Prepare parent linking using each Student ID"], { count: 0, tone: "new", label: "student records" }],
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
