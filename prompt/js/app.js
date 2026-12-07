import { isAuthenticated, signIn, signOut } from "./auth.js";
import { getProfile, saveProfile } from "./storage.js";
import { emailAddress, requiredText } from "./validation.js";
import { currentPage, navigate, renderApp } from "./router.js";
import { handleNoteAction, saveNote, setNoteQuery, setNoteSubject, getNoteEditingId } from "./notes.js";
import { handleTaskAction, saveTask, getTaskEditingId } from "./tasks.js";
import { handlePlannerAction, saveSession, getSessionEditingId } from "./planner.js";
import { handleQuizAction } from "./quiz.js";
import { saveProfileForm } from "./profile.js";

const app = document.querySelector("#app");
let authMode = "login";
let toastTimer;

function escapeHTML(value) { return String(value ?? "").replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char])); }

function renderAuth() {
  const profile = getProfile();
  app.innerHTML = `<main class="auth-screen">
    <section class="auth-intro"><a href="#" class="auth-brand"><span class="brand-mark">✦</span><strong>StudyFlow</strong></a>
      <div class="auth-copy"><span class="eyebrow">YOUR CAMPUS, ORGANIZED</span><h1>Study smarter.<br>Feel more in control.</h1><p>One calm space for your notes, study sessions, tasks, and quiz practice. Made for real student life.</p></div>
      <div class="auth-feature"><span>✦</span> A simple space to make progress, one day at a time.</div>
    </section>
    <section class="auth-panel"><div class="auth-form-wrap">
      <span class="eyebrow">${authMode === "login" ? "WELCOME BACK" : "GET STARTED"}</span>
      <h2>${authMode === "login" ? "Sign in to your space" : "Create your student profile"}</h2>
      <p>${authMode === "login" ? "Pick up right where you left off." : "Set up your profile to organize your study life."}</p>
      <form id="auth-form" class="auth-form" novalidate>
        ${authMode === "register" ? `<label class="field">Full name<input name="name" maxlength="80" autocomplete="name" required placeholder="Your name"></label>` : ""}
        <label class="field">Email address<input name="email" type="email" maxlength="254" autocomplete="email" required value="${authMode === "login" ? escapeHTML(profile?.email || "") : ""}" placeholder="you@college.edu"></label>
        ${authMode === "register" ? `<label class="field">Course or major <span style="font-weight:400">(optional)</span><input name="course" maxlength="100" placeholder="e.g. BSc Biology"></label>` : ""}
        <label class="field">Password<input name="password" type="password" minlength="1" autocomplete="${authMode === "login" ? "current-password" : "new-password"}" required placeholder="Enter any password"></label>
        ${authMode === "register" ? `<label class="field">Confirm password<input name="confirmPassword" type="password" required placeholder="Enter it again"></label>` : ""}
        <button class="button" type="submit">${authMode === "login" ? "Sign in" : "Create profile"} <span aria-hidden="true">→</span></button>
      </form>
      <p class="auth-switch">${authMode === "login" ? "New to StudyFlow?" : "Already have a profile?"} <button type="button" data-action="switch-auth">${authMode === "login" ? "Create an account" : "Sign in"}</button></p>
      <div class="demo-note"><strong>Demo authentication:</strong> your password is checked only for this form and is never stored. ${profile ? "Sign in with the email on your saved profile; any non-empty password works." : "Create a profile first. Your study data stays in this browser."}</div>
    </div></section></main>`;
}

function showToast(message, isError = false) {
  document.querySelector(".toast")?.remove();
  const toast = document.createElement("div");
  toast.className = `toast${isError ? " error" : ""}`;
  toast.setAttribute("role", isError ? "alert" : "status");
  toast.textContent = message;
  document.body.append(toast);
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.remove(), 3000);
}

function refreshEditor(view, action, result) {
  renderApp();
  const editor = document.querySelector(`#${view}-editor`);
  const id = view === "note" ? getNoteEditingId() : view === "task" ? getTaskEditingId() : getSessionEditingId();
  if ((action === "edit" || action === "close") && editor && currentPage === (view === "note" ? "notes" : view === "task" ? "tasks" : "planner")) {
    editor.hidden = action === "close";
    if (id && action === "edit") {
      const collection = view === "note" ? "note-form" : view === "task" ? "task-form" : "session-form";
      const form = document.getElementById(collection);
      form.dataset.id = id;
      const recordsKey = view === "note" ? "asa.notes.v1" : view === "task" ? "asa.tasks.v1" : "asa.sessions.v1";
      let record;
      try { record = JSON.parse(localStorage.getItem(recordsKey) || "[]").find(item => item.id === id); }
      catch (error) { console.error("Could not load item for editing.", error); }
      if (record) {
        Object.entries(record).forEach(([key, value]) => { if (form.elements.namedItem(key)) form.elements.namedItem(key).value = value; });
        editor.querySelector(".panel-heading h3").textContent = view === "note" ? "Edit note" : view === "task" ? "Edit task" : "Edit study session";
      }
    } else if (action === "edit") editor.querySelector(".panel-heading h3").textContent = view === "note" ? "Create a note" : view === "task" ? "Add a task" : "Plan a study session";
    if (action === "edit") {
      editor.scrollIntoView({ behavior: "smooth", block: "nearest" });
      editor.querySelector("input,textarea")?.focus({ preventScroll: true });
    }
  }
  if (result === "saved") showToast("Changes saved.");
}

function showAuthenticatedApp() {
  navigate("dashboard");
}

function onClick(event) {
  const target = event.target.closest("[data-action], [data-navigate]");
  if (!target) {
    if (event.target.closest(".main-area") && document.querySelector("#sidebar.open")) document.querySelector("#sidebar").classList.remove("open");
    return;
  }
  if (target.dataset.navigate) {
    event.preventDefault();
    navigate(target.dataset.navigate);
    document.querySelector("#sidebar")?.classList.remove("open");
    return;
  }
  const action = target.dataset.action;
  const id = target.dataset.id;
  try {
    if (action === "switch-auth") { authMode = authMode === "login" ? "register" : "login"; renderAuth(); return; }
    if (action === "toggle-menu") { document.querySelector("#sidebar")?.classList.toggle("open"); return; }
    if (action === "logout") { signOut(); authMode = "login"; renderAuth(); showToast("You have logged out."); return; }
    if (action === "new-note" && currentPage !== "notes") { navigate("notes"); handleNoteAction(action, id); refreshEditor("note", "edit"); return; }
    if (action === "new-task" && currentPage !== "tasks") { navigate("tasks"); handleTaskAction(action, id); refreshEditor("task", "edit"); return; }
    if (["new-note","close-note","edit-note","delete-note"].includes(action)) {
      const result = handleNoteAction(action, id);
      refreshEditor("note", result === "unchanged" ? "" : result, result); return;
    }
    if (action === "task-filter" || ["new-task","close-task","edit-task","toggle-task","delete-task"].includes(action)) {
      const result = handleTaskAction(action, id, target.dataset.filter);
      if (result !== "unchanged" || action === "task-filter") refreshEditor("task", result === "unchanged" ? "" : result, result);
      return;
    }
    if (["new-session","close-session","edit-session","complete-session","reopen-session","delete-session"].includes(action)) {
      const result = handlePlannerAction(action, id);
      refreshEditor("session", result === "unchanged" ? "" : result, result); return;
    }
    if (["choose-subject","quiz-home","retake-quiz","answer-question","next-question","previous-question","goto-question","submit-quiz"].includes(action)) {
      const result = handleQuizAction(action, { subject: target.dataset.subject, answer: target.dataset.answer, index: target.dataset.index });
      if (result === "incomplete") showToast("Answer every question before submitting.", true);
      renderApp(); return;
    }
  } catch (error) { console.error("Action failed.", error); showToast(error.message || "That action could not be completed.", true); }
}

function onInput(event) {
  if (event.target.id === "note-search") {
    const cursor = event.target.selectionStart;
    setNoteQuery(event.target.value);
    renderApp();
    const input = document.getElementById("note-search");
    input.focus(); input.setSelectionRange(cursor, cursor);
  }
}

function onChange(event) {
  if (event.target.id === "note-filter") { setNoteSubject(event.target.value); renderApp(); }
}

function onSubmit(event) {
  const form = event.target;
  if (!(form instanceof HTMLFormElement)) return;
  event.preventDefault();
  try {
    if (form.id === "auth-form") {
      const data = new FormData(form);
      const email = emailAddress(data.get("email"));
      requiredText(data.get("password"), "Password", 200);
      const existing = getProfile();
      if (authMode === "register") {
        const name = requiredText(data.get("name"), "Name", 80);
        if (data.get("password") !== data.get("confirmPassword")) throw new Error("The passwords do not match.");
        if (existing && existing.email !== email && !confirm("A student profile already exists in this browser. Replace its profile details? Study notes, tasks, and sessions will remain.")) return;
        saveProfile({ ...(existing || {}), name, email, course: String(data.get("course") || "").trim().slice(0, 100), institution: existing?.institution || "", year: existing?.year || "" });
      } else {
        if (!existing) throw new Error("No profile exists yet. Create a student profile first.");
        if (existing.email.toLowerCase() !== email) throw new Error("That email does not match the profile saved in this browser.");
      }
      signIn(); showAuthenticatedApp(); showToast(authMode === "register" ? "Your profile is ready." : "Welcome back."); return;
    }
    if (form.id === "note-form") { saveNote(form); renderApp(); showToast("Note saved."); return; }
    if (form.id === "task-form") { saveTask(form); renderApp(); showToast("Task saved."); return; }
    if (form.id === "session-form") { saveSession(form); renderApp(); showToast("Study session saved."); return; }
    if (form.id === "profile-form") { saveProfileForm(form); renderApp(); showToast("Profile updated."); }
  } catch (error) { console.error("Form submission failed.", error); showToast(error.message || "Please check your information and try again.", true); }
}

document.addEventListener("click", onClick);
document.addEventListener("input", onInput);
document.addEventListener("change", onChange);
document.addEventListener("submit", onSubmit);

if (isAuthenticated()) showAuthenticatedApp();
else renderAuth();
