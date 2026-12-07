import { navigation, pageDescriptions } from "./data.js";
import { getProfile } from "./storage.js";
import { renderDashboard } from "./dashboard.js";
import { renderNotes } from "./notes.js";
import { renderQuiz } from "./quiz.js";
import { renderPlanner } from "./planner.js";
import { renderTasks } from "./tasks.js";
import { renderProfile } from "./profile.js";

const renderers = { dashboard: renderDashboard, notes: renderNotes, quiz: renderQuiz, planner: renderPlanner, tasks: renderTasks, profile: renderProfile };
export let currentPage = "dashboard";

function escapeHTML(value) { return String(value ?? "").replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char])); }

export function navigate(page) {
  if (renderers[page]) currentPage = page;
  renderApp();
}

export function renderApp() {
  const app = document.querySelector("#app");
  if (!app) throw new Error("The app root element is missing.");
  const profile = getProfile() || { name: "Student", course: "College student" };
  const item = navigation.find(link => link.id === currentPage) || navigation[0];
  app.innerHTML = `<div class="app-shell">
    <aside class="sidebar" id="sidebar" aria-label="Main navigation">
      <a class="brand" href="#" data-navigate="dashboard"><span class="brand-mark">✦</span><span><strong>StudyFlow</strong><small>AI student assistant</small></span></a>
      <p class="nav-caption">Workspace</p>
      <nav class="nav-list">${navigation.map(link => `<button class="nav-link${currentPage === link.id ? " active" : ""}" type="button" data-navigate="${link.id}"${currentPage === link.id ? ' aria-current="page"' : ""}><span class="nav-icon" aria-hidden="true">${link.icon}</span>${link.label}</button>`).join("")}</nav>
      <div class="sidebar-bottom"><div class="sidebar-tip"><span aria-hidden="true">✨</span><strong>Make it a good study day</strong><p>A focused 25-minute session is a great place to start.</p></div>
        <div class="user-mini"><span class="avatar">${escapeHTML((profile.name || "S").split(/\s+/).map(part => part[0]).slice(0,2).join("").toUpperCase())}</span><div><strong>${escapeHTML(profile.name)}</strong><small>${escapeHTML(profile.course || "College student")}</small></div></div>
      </div>
    </aside>
    <div class="main-area"><header class="topbar"><div class="topbar-left"><button class="icon-button menu-toggle" type="button" data-action="toggle-menu" aria-label="Open navigation menu">☰</button><div><h1>${item.label}</h1><p>${pageDescriptions[currentPage]}</p></div></div><div class="topbar-right"><span class="date-label">${new Date().toLocaleDateString(undefined,{weekday:"short",month:"short",day:"numeric"})}</span><button class="icon-button" type="button" data-navigate="profile" aria-label="Open profile">♙</button></div></header>
      <main class="content" id="page-content">${renderers[currentPage]()}</main>
    </div></div>`;
}
