const KEYS = {
  notes: "asa.notes.v1",
  tasks: "asa.tasks.v1",
  sessions: "asa.sessions.v1",
  profile: "asa.profile.v1",
  quizHistory: "asa.quiz-history.v1"
};

function read(key, fallback, isValid) {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    const value = JSON.parse(raw);
    return isValid(value) ? value : fallback;
  } catch (error) {
    console.error(`Could not read ${key} from localStorage.`, error);
    return fallback;
  }
}

export function getList(name) {
  return read(KEYS[name], [], Array.isArray);
}

export function saveList(name, value) {
  if (!Array.isArray(value)) throw new TypeError(`${name} must be an array.`);
  try {
    localStorage.setItem(KEYS[name], JSON.stringify(value));
  } catch (error) {
    console.error(`Could not save ${name} to localStorage.`, error);
    throw new Error("Your browser could not save this change. Check available storage and try again.");
  }
}

export function getProfile() {
  return read(KEYS.profile, null, value => value && typeof value === "object" && !Array.isArray(value));
}

export function saveProfile(value) {
  try {
    localStorage.setItem(KEYS.profile, JSON.stringify(value));
  } catch (error) {
    console.error("Could not save profile to localStorage.", error);
    throw new Error("Your browser could not save your profile. Check available storage and try again.");
  }
}

export function createId() {
  return globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}
