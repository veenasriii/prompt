import { getList, getProfile } from "./storage.js";
import { localDateString } from "./validation.js";

const escapeHTML = value => String(value ?? "").replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]));
const dateLabel = value => {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : date.toLocaleDateString(undefined, { month: "short", day: "numeric" });
};

export function renderDashboard() {
  const profile = getProfile() || { name: "Student", course: "Your course" };
  const notes = getList("notes");
  const tasks = getList("tasks");
  const sessions = getList("sessions");
  const history = getList("quizHistory");
  const upcoming = sessions.filter(item => !item.completed && item.date >= localDateString()).sort((a, b) => a.date.localeCompare(b.date))[0];
  const activities = [
    ...notes.map(item => ({ icon: "📝", title: `Note: ${item.title}`, subtitle: item.subject || "General", date: item.updatedAt || item.createdAt })),
    ...tasks.map(item => ({ icon: item.completed ? "✅" : "☑️", title: item.text, subtitle: item.completed ? "Task completed" : "Task added", date: item.updatedAt || item.createdAt })),
    ...history.map(item => ({ icon: "✳️", title: `${item.subject} quiz`, subtitle: `Score ${item.score}/${item.total}`, date: item.date }))
  ].sort((a, b) => String(b.date).localeCompare(String(a.date))).slice(0, 5);
  const firstName = escapeHTML(profile.name.split(/\s+/)[0] || "Student");
  return `
    <section class="welcome-card">
      <div class="welcome-copy">
        <span class="eyebrow">YOUR STUDY SPACE</span>
        <h2>Hey, ${firstName} 👋</h2>
        <p>Small steps every day make a big difference. Ready to focus?</p>
        <button class="button" type="button" data-navigate="planner">Plan a study session <span aria-hidden="true">→</span></button>
      </div>
      <div class="welcome-illustration" aria-hidden="true">📚</div>
    </section>
    <section class="stats-grid" aria-label="Your study statistics">
      <article class="stat-card"><span class="stat-icon blue">▤</span><div><strong>${notes.length}</strong><small>Total notes</small></div></article>
      <article class="stat-card"><span class="stat-icon purple">☑</span><div><strong>${tasks.filter(task => !task.completed).length}</strong><small>Pending tasks</small></div></article>
      <article class="stat-card"><span class="stat-icon green">◷</span><div><strong>${sessions.filter(item => item.completed).length}</strong><small>Sessions completed</small></div></article>
      <article class="stat-card"><span class="stat-icon orange">✳</span><div><strong>${history.length}</strong><small>Quizzes taken</small></div></article>
    </section>
    <div class="dashboard-grid">
      <section class="panel">
        <div class="panel-heading"><h3>Recent activity</h3><button class="text-button" type="button" data-navigate="tasks">View tasks →</button></div>
        ${activities.length ? `<div class="activity-list">${activities.map(item => `<div class="activity-row"><span class="activity-dot">${item.icon}</span><div><strong>${escapeHTML(item.title)}</strong><small>${escapeHTML(item.subtitle)}</small></div><time>${dateLabel(item.date)}</time></div>`).join("")}</div>` : `<div class="empty-state"><span>🌱</span><strong>Your progress starts here</strong><p>Add a note, task, or study session to see activity.</p></div>`}
      </section>
      <section class="panel">
        <div class="panel-heading"><h3>Quick actions</h3></div>
        <div class="quick-grid">
          <button class="quick-action" type="button" data-action="new-note"><span>📝</span><strong>Write a note</strong></button>
          <button class="quick-action" type="button" data-action="new-task"><span>☑️</span><strong>Add a task</strong></button>
          <button class="quick-action" type="button" data-navigate="quiz"><span>✳️</span><strong>Practice a quiz</strong></button>
          <button class="quick-action" type="button" data-navigate="planner"><span>📅</span><strong>Plan study time</strong></button>
        </div>
        <div class="activity-row" style="margin-top:14px;padding-top:13px;border-top:1px solid #edf0f7"><span class="activity-dot">📅</span><div><strong>Next study session</strong><small>${upcoming ? `${escapeHTML(upcoming.subject)} · ${dateLabel(upcoming.date)}` : "Nothing planned yet"}</small></div></div>
      </section>
    </div>`;
}
