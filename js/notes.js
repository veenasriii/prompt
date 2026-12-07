import { createId, getList, saveList } from "./storage.js";
import { requiredText } from "./validation.js";

const esc = value => String(value ?? "").replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]));
let query = "";
let subject = "All subjects";
let editingId = null;

export function renderNotes() {
  const notes = getList("notes");
  const subjects = [...new Set(notes.map(note => note.subject).filter(Boolean))].sort();
  const filtered = notes.filter(note => (!query || `${note.title} ${note.content} ${note.subject}`.toLowerCase().includes(query.toLowerCase())) && (subject === "All subjects" || note.subject === subject));
  return `
    <div class="page-heading"><div><h2>My notes</h2><p>Capture the ideas you want to remember.</p></div><button class="button" type="button" data-action="new-note">＋ Create note</button></div>
    <section class="panel editor" id="note-editor" ${editingId ? "" : "hidden"}>
      <div class="panel-heading"><h3>${editingId ? "Edit note" : "Create a note"}</h3><button class="icon-button" type="button" aria-label="Close editor" data-action="close-note">×</button></div>
      <form id="note-form" data-id="${esc(editingId || "")}">
        <div class="form-grid">
          <label class="field">Title<input name="title" maxlength="100" required placeholder="e.g. Cell biology — lecture 4"></label>
          <label class="field">Subject<input name="subject" maxlength="60" placeholder="e.g. Biology"></label>
          <label class="field full">Your notes<textarea name="content" maxlength="5000" required placeholder="Write down key ideas, questions, or reminders..."></textarea></label>
        </div>
        <div class="form-actions"><button class="button secondary" type="button" data-action="close-note">Cancel</button><button class="button" type="submit">Save note</button></div>
      </form>
    </section>
    <div class="toolbar" style="margin-bottom:15px">
      <label class="search-field"><input id="note-search" type="search" value="${esc(query)}" placeholder="Search notes..." aria-label="Search notes"></label>
      <select id="note-filter" aria-label="Filter by subject"><option>All subjects</option>${subjects.map(item => `<option${item === subject ? " selected" : ""}>${esc(item)}</option>`).join("")}</select>
    </div>
    <section class="note-list" aria-live="polite">
      ${filtered.length ? filtered.map(note => `<article class="item-card note-card">
        <div style="width:100%">
          <div class="note-top"><h3>${esc(note.title)}</h3><div class="card-actions"><button class="button secondary small" type="button" data-action="edit-note" data-id="${esc(note.id)}">Edit</button><button class="button danger small" type="button" data-action="delete-note" data-id="${esc(note.id)}">Delete</button></div></div>
          <p>${esc(note.content)}</p><div class="note-meta"><span class="tag">${esc(note.subject || "General")}</span><span>${new Date(note.updatedAt || note.createdAt).toLocaleDateString()}</span></div>
        </div></article>`).join("") : `<div class="panel empty-state"><span>📝</span><strong>${notes.length ? "No notes match your search" : "Your notebook is ready"}</strong><p>${notes.length ? "Try a different title, subject, or search term." : "Create your first note to keep class ideas close."}</p></div>`}
    </section>`;
}

export function handleNoteAction(action, id) {
  const notes = getList("notes");
  if (action === "new-note") { editingId = null; return "edit"; }
  if (action === "close-note") { editingId = null; return "close"; }
  if (action === "edit-note") { editingId = id; return "edit"; }
  if (action === "delete-note") {
    if (!confirm("Delete this note? This cannot be undone.")) return "unchanged";
    saveList("notes", notes.filter(note => note.id !== id)); return "saved";
  }
  return "unchanged";
}

export function saveNote(form) {
  const data = new FormData(form);
  const title = requiredText(data.get("title"), "Title", 100);
  const content = requiredText(data.get("content"), "Note content", 5000);
  const item = { title, subject: String(data.get("subject") || "").trim().slice(0, 60), content, updatedAt: new Date().toISOString() };
  const id = form.dataset.id;
  const notes = getList("notes");
  if (id) {
    const index = notes.findIndex(note => note.id === id);
    if (index < 0) throw new Error("This note no longer exists. Refresh and try again.");
    notes[index] = { ...notes[index], ...item };
  } else notes.unshift({ id: createId(), ...item, createdAt: item.updatedAt });
  saveList("notes", notes);
  editingId = null;
}

export function setNoteQuery(value) { query = value; }
export function setNoteSubject(value) { subject = value; }
export function getNoteEditingId() { return editingId; }
