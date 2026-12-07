import { createId, getList, saveList } from "./storage.js";
import { requiredText } from "./validation.js";

const esc = value => String(value ?? "").replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]));
let filter = "all";
let editingId = null;

export function renderTasks() {
  const tasks = getList("tasks");
  const visible = tasks.filter(task => filter === "all" || (filter === "pending" ? !task.completed : task.completed)).sort((a, b) => String(a.deadline || "9999").localeCompare(String(b.deadline || "9999")));
  return `
    <div class="page-heading"><div><h2>To-do list</h2><p>Turn your plans into small, achievable steps.</p></div><button class="button" type="button" data-action="new-task">＋ Add a task</button></div>
    <section class="panel editor" id="task-editor" ${editingId ? "" : "hidden"}>
      <div class="panel-heading"><h3>${editingId ? "Edit task" : "Add a task"}</h3><button class="icon-button" type="button" aria-label="Close editor" data-action="close-task">×</button></div>
      <form id="task-form" data-id="${esc(editingId || "")}">
        <div class="form-grid"><label class="field full">Task<input name="text" maxlength="160" required placeholder="e.g. Review lecture notes"></label><label class="field">Deadline <span style="font-weight:400">(optional)</span><input name="deadline" type="date"></label></div>
        <div class="form-actions"><button class="button secondary" type="button" data-action="close-task">Cancel</button><button class="button" type="submit">Save task</button></div>
      </form>
    </section>
    <div class="panel" style="margin-bottom:15px;padding:13px 16px"><div class="filters" aria-label="Task filters">
      ${[["all","All tasks"],["pending","Pending"],["completed","Completed"]].map(([value,label]) => `<button class="filter-chip${filter === value ? " active" : ""}" type="button" data-action="task-filter" data-filter="${value}">${label} · ${value === "all" ? tasks.length : tasks.filter(task => value === "pending" ? !task.completed : task.completed).length}</button>`).join("")}
    </div></div>
    <section class="task-list" aria-live="polite">
      ${visible.length ? visible.map(task => `<article class="item-card${task.completed ? " completed" : ""}">
        <button class="icon-button" type="button" data-action="toggle-task" data-id="${esc(task.id)}" aria-label="${task.completed ? "Mark pending" : "Mark complete"}" aria-pressed="${Boolean(task.completed)}">${task.completed ? "✓" : "○"}</button>
        <div class="item-main"><strong class="item-title">${esc(task.text)}</strong><small class="item-subtitle">${task.deadline ? `Due ${new Date(`${task.deadline}T00:00:00`).toLocaleDateString()}` : "No deadline"}${task.completed ? " · Completed" : ""}</small></div>
        <div class="card-actions"><button class="button secondary small" type="button" data-action="edit-task" data-id="${esc(task.id)}">Edit</button><button class="button danger small" type="button" data-action="delete-task" data-id="${esc(task.id)}">Delete</button></div>
      </article>`).join("") : `<div class="panel empty-state"><span>☑️</span><strong>${tasks.length ? "Nothing in this filter" : "A clear list feels good"}</strong><p>${tasks.length ? "Switch filters to see your other tasks." : "Add your next task and keep it moving."}</p></div>`}
    </section>`;
}

export function handleTaskAction(action, id, filterValue) {
  const tasks = getList("tasks");
  if (action === "new-task") { editingId = null; return "edit"; }
  if (action === "close-task") { editingId = null; return "close"; }
  if (action === "task-filter") { filter = filterValue || "all"; return "filter"; }
  if (action === "edit-task") { editingId = id; return "edit"; }
  if (action === "toggle-task") {
    saveList("tasks", tasks.map(task => task.id === id ? { ...task, completed: !task.completed, updatedAt: new Date().toISOString() } : task)); return "saved";
  }
  if (action === "delete-task") {
    if (!confirm("Delete this task? This cannot be undone.")) return "unchanged";
    saveList("tasks", tasks.filter(task => task.id !== id)); return "saved";
  }
  return "unchanged";
}

export function saveTask(form) {
  const data = new FormData(form);
  const text = requiredText(data.get("text"), "Task", 160);
  const deadline = String(data.get("deadline") || "");
  if (deadline && !/^\d{4}-\d{2}-\d{2}$/.test(deadline)) throw new Error("Choose a valid deadline.");
  const tasks = getList("tasks");
  const id = form.dataset.id;
  const updatedAt = new Date().toISOString();
  if (id) {
    const index = tasks.findIndex(task => task.id === id);
    if (index < 0) throw new Error("This task no longer exists. Refresh and try again.");
    tasks[index] = { ...tasks[index], text, deadline, updatedAt };
  } else tasks.unshift({ id: createId(), text, deadline, completed: false, createdAt: updatedAt, updatedAt });
  saveList("tasks", tasks);
  editingId = null;
}

export function getTaskEditingId() { return editingId; }
