const STORE_KEY = "bridge-demo-school-data-v1";

const LEGACY_KEYS = {
  staff: "bridge-demo-staff-v1",
  students: "bridge-demo-incharge-students-v2",
  inchargeClasses: "bridge-demo-incharge-classes-v2",
  principalClasses: "bridge-demo-principal-classes-v1"
};

function parse(key, fallback) {
  try {
    const value = JSON.parse(localStorage.getItem(key) || "null");
    return value ?? fallback;
  } catch {
    return fallback;
  }
}

function readEnvelope() {
  const saved = parse(STORE_KEY, null);
  if (saved && saved.version === 1 && saved.collections) return saved;
  return {
    version: 1,
    collections: {
      staff: parse(LEGACY_KEYS.staff, null),
      students: parse(LEGACY_KEYS.students, null),
      inchargeClasses: parse(LEGACY_KEYS.inchargeClasses, null),
      principalClasses: parse(LEGACY_KEYS.principalClasses, null),
      alumni: [],
      promotionHistory: []
    },
    updatedAt: null
  };
}

/**
 * Reads one collection from the shared demo-school data envelope.
 * Existing legacy Local Storage keys are used for one-time migration.
 */
export function readDemoCollection(name, fallback = []) {
  const envelope = readEnvelope();
  const value = envelope.collections?.[name];
  return Array.isArray(value) ? value : fallback;
}

/**
 * Updates one collection without overwriting other role data, then mirrors
 * the collection to its legacy key so existing demo screens remain compatible.
 */
export function writeDemoCollection(name, value) {
  const envelope = readEnvelope();
  const collections = { ...envelope.collections, [name]: value };
  const next = {
    version: 1,
    collections,
    updatedAt: new Date().toISOString()
  };
  localStorage.setItem(STORE_KEY, JSON.stringify(next));
  const legacyKey = LEGACY_KEYS[name];
  if (legacyKey) localStorage.setItem(legacyKey, JSON.stringify(value));
  return next;
}

export function readDemoSchoolData() {
  const envelope = readEnvelope();
  return {
    version: 1,
    collections: {
      staff: Array.isArray(envelope.collections.staff) ? envelope.collections.staff : [],
      students: Array.isArray(envelope.collections.students) ? envelope.collections.students : [],
      inchargeClasses: Array.isArray(envelope.collections.inchargeClasses) ? envelope.collections.inchargeClasses : [],
      principalClasses: Array.isArray(envelope.collections.principalClasses) ? envelope.collections.principalClasses : [],
      alumni: Array.isArray(envelope.collections.alumni) ? envelope.collections.alumni : [],
      promotionHistory: Array.isArray(envelope.collections.promotionHistory) ? envelope.collections.promotionHistory : [],
      timetable: Array.isArray(envelope.collections.timetable) ? envelope.collections.timetable : [],
      notices: Array.isArray(envelope.collections.notices) ? envelope.collections.notices : [],
      attendance: Array.isArray(envelope.collections.attendance) ? envelope.collections.attendance : [],
      attendanceCorrectionRequests: Array.isArray(envelope.collections.attendanceCorrectionRequests) ? envelope.collections.attendanceCorrectionRequests : []
    },
    updatedAt: envelope.updatedAt
  };
}
