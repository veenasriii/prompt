import { createId, getList, saveList } from "./storage.js";
import { localDateString, positiveNumber, requiredText } from "./validation.js";

const esc = value => String(value ?? "").replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]));
let editingId = null;

export function renderPlanner() {
  const sessions = getList("sessions").sort((a, b) => a.date.localeCompare(b.date) || String(a.startTime).localeCompare(String(b.startTime)));
  const upcoming = sessions.filter(item => !item.completed);
  const completed = sessions.filter(item => item.completed);
  const today = localDateString();
  return `
    <div class="page-heading"><div><h2>Study planner</h2><p>Give your goals a spot on the calendar.</p></div><button class="button" type="button" data-action="new-session">＋ Plan session</button></div>
    <section class="panel editor" id="session-editor" ${editingId ? "" : "hidden"}>
      <div class="panel-heading"><h3>${editingId ? "Edit study session" : "Plan a study session"}</h3><button class="icon-button" type="button" aria-label="Close editor" data-action="close-session">×</button></div>
      <form id="session-form" data-id="${esc(editingId || "")}">
        <div class="form-grid">
          <label class="field">Session title<input name="topic" maxlength="100" required placeholder="e.g. Revise cell structure"></label>
          <label class="field">Subject<input name="subject" maxlength="60" required placeholder="e.g. Biology"></label>
          <label class="field">Date<input name="date" type="date"${editingId ? "" : ` min="${today}"`} required></label>
          <label class="field">Start time<input name="startTime" type="time" required></label>
          <label class="field">Duration (minutes)<input name="duration" type="number" min="1" max="600" value="45" required></label>
        </div>
        <div class="form-actions"><button class="button secondary" type="button" data-action="close-session">Cancel</button><button class="button" type="submit">Save session</button></div>
      </form>
    </section>
    <section class="panel" style="margin-bottom:15px"><div class="panel-heading"><h3>Upcoming sessions</h3><span class="tag">${upcoming.length} planned</span></div>
      ${upcoming.length ? `<div class="session-list">${upcoming.map(item => `<article class="item-card">
        <div class="session-date"><strong>${new Date(`${item.date}T00:00:00`).getDate()}</strong><small>${new Date(`${item.date}T00:00:00`).toLocaleDateString(undefined,{month:"short"})}</small></div>
        <div class="item-main"><strong class="item-title">${esc(item.topic)}</strong><small class="item-subtitle">${esc(item.subject)} · ${esc(item.startTime)} · ${item.duration} min</small></div>
        <div class="card-actions"><button class="button secondary small" type="button" data-action="complete-session" data-id="${esc(item.id)}">Complete</button><button class="button secondary small" type="button" data-action="edit-session" data-id="${esc(item.id)}">Edit</button><button class="button danger small" type="button" data-action="delete-session" data-id="${esc(item.id)}">Delete</button></div>
      </article>`).join("")}</div>` : `<div class="empty-state"><span>📅</span><strong>Your calendar is open</strong><p>Plan a session and create a little room for learning.</p></div>`}
    </section>
    ${completed.length ? `<section class="panel"><div class="panel-heading"><h3>Completed sessions</h3><span class="tag">${completed.length} done</span></div><div class="session-list">${completed.map(item => `<article class="item-card completed"><span class="item-icon">✓</span><div class="item-main"><strong class="item-title">${esc(item.topic)}</strong><small class="item-subtitle">${esc(item.subject)} · ${new Date(`${item.date}T00:00:00`).toLocaleDateString()} · ${item.duration} min</small></div><div class="card-actions"><button class="button secondary small" type="button" data-action="reopen-session" data-id="${esc(item.id)}">Reopen</button><button class="button danger small" type="button" data-action="delete-session" data-id="${esc(item.id)}">Delete</button></div></article>`).join("")}</div></section>` : ""}`;
}

export function handlePlannerAction(action, id) {
  const sessions = getList("sessions");
  if (action === "new-session") { editingId = null; return "edit"; }
  if (action === "close-session") { editingId = null; return "close"; }
  if (action === "edit-session") { editingId = id; return "edit"; }
  if (action === "complete-session" || action === "reopen-session") {
    saveList("sessions", sessions.map(item => item.id === id ? { ...item, completed: action === "complete-session" } : item)); return "saved";
  }
  if (action === "delete-session") {
    if (!confirm("Delete this study session? This cannot be undone.")) return "unchanged";
    saveList("sessions", sessions.filter(item => item.id !== id)); return "saved";
  }
  return "unchanged";
}

export function saveSession(form) {
  const data = new FormData(form);
  const topic = requiredText(data.get("topic"), "Session title", 100);
  const subject = requiredText(data.get("subject"), "Subject", 60);
  const date = requiredText(data.get("date"), "Date", 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error("Choose a valid date.");
  const startTime = requiredText(data.get("startTime"), "Start time", 5);
  const duration = positiveNumber(data.get("duration"), "Duration", 600);
  const sessions = getList("sessions");
  const id = form.dataset.id;
  const item = { topic, subject, date, startTime, duration };
  if (id) {
    const index = sessions.findIndex(session => session.id === id);
    if (index < 0) throw new Error("This session no longer exists. Refresh and try again.");
    if (date < localDateString() && date !== sessions[index].date) throw new Error("Choose today or a future date.");
    sessions[index] = { ...sessions[index], ...item };
  } else {
    if (date < localDateString()) throw new Error("Choose today or a future date.");
    sessions.push({ id: createId(), ...item, completed: false, createdAt: new Date().toISOString() });
  }
  saveList("sessions", sessions);
  editingId = null;
}

export function getSessionEditingId() { return editingId; }
