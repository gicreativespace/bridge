// Shared class-wise subject catalogue based on the supplied Summative Assessment 1 timetable.
// COSD is intentionally excluded. Class 10 reuses the complete Class 9 subject list.
const classSubjects = {
  "Class 1": ["Telugu", "Hindi", "English", "Maths", "EVS", "Computers"],
  "Class 2": ["Telugu", "Hindi", "English", "Maths", "EVS", "Computers"],
  "Class 3": ["Telugu", "Hindi", "English", "Maths", "GS", "Social", "Computers"],
  "Class 4": ["Telugu", "Hindi", "English", "Maths", "GS", "Social", "Computers"],
  "Class 5": ["Telugu", "Hindi", "English", "Maths", "GS", "Social", "Computers"],
  "Class 6": ["Telugu", "Hindi", "English", "Maths", "GS", "Social"],
  "Class 7": ["Telugu", "Hindi", "English", "Maths", "GS", "Social"],
  "Class 8": ["Telugu", "Hindi", "English", "Maths", "Social", "Biology", "Physics"],
  "Class 9": ["Telugu", "Hindi", "English", "Maths", "Social", "Biology", "Physics"]
};

classSubjects["Class 10"] = [...classSubjects["Class 9"]];

export const CLASS_NAMES = Array.from({ length: 10 }, (_, index) => `Class ${index + 1}`);
export const CLASS_SUBJECTS = classSubjects;
export const getSubjectsForClass = (className) => CLASS_SUBJECTS[className] || [];

export default CLASS_SUBJECTS;
