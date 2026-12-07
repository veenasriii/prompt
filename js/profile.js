import { getProfile, saveProfile } from "./storage.js";
import { emailAddress, requiredText } from "./validation.js";

const esc = value => String(value ?? "").replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]));

export function renderProfile() {
  const profile = getProfile() || { name: "", email: "", course: "", institution: "", year: "" };
  const initials = profile.name.split(/\s+/).filter(Boolean).slice(0, 2).map(part => part[0]).join("").toUpperCase() || "S";
  return `<div class="page-heading"><div><h2>My profile</h2><p>Update your student details whenever they change.</p></div></div>
    <div class="profile-grid">
      <section class="panel profile-summary"><div class="profile-avatar">${esc(initials)}</div><h3>${esc(profile.name || "Your name")}</h3><p>${esc(profile.email || "Your email")}</p><span class="tag">${esc(profile.course || "Add your course")}</span>${profile.institution ? `<p style="margin-top:13px">${esc(profile.institution)}</p>` : ""}</section>
      <section class="panel"><div class="panel-heading"><h3>Student details</h3></div>
        <form id="profile-form"><div class="form-grid">
          <label class="field">Full name<input name="name" maxlength="80" required value="${esc(profile.name)}"></label>
          <label class="field">Email address<input name="email" type="email" maxlength="254" required value="${esc(profile.email)}"></label>
          <label class="field">Course or major<input name="course" maxlength="100" placeholder="e.g. BSc Computer Science" value="${esc(profile.course)}"></label>
          <label class="field">Institution<input name="institution" maxlength="120" placeholder="Your college or university" value="${esc(profile.institution)}"></label>
          <label class="field">Year of study<select name="year"><option value="">Select year</option>${["1st year","2nd year","3rd year","4th year","Graduate","Other"].map(year => `<option${profile.year === year ? " selected" : ""}>${year}</option>`).join("")}</select></label>
        </div><div class="form-actions"><button class="button" type="submit">Save profile</button></div></form>
      </section>
    </div>
    <section class="panel" style="margin-top:17px"><div class="panel-heading"><h3>Demo account</h3></div><p style="margin:0;color:#7e8499;font-size:12px;line-height:1.6">This prototype stores profile and study data only in this browser. Sign-in is a local demo flow; passwords are never saved. Use the button below to end this browser session.</p><div style="margin-top:15px"><button class="button secondary" type="button" data-action="logout">Log out</button></div></section>`;
}

export function saveProfileForm(form) {
  const data = new FormData(form);
  saveProfile({
    name: requiredText(data.get("name"), "Name", 80),
    email: emailAddress(data.get("email")),
    course: String(data.get("course") || "").trim().slice(0, 100),
    institution: String(data.get("institution") || "").trim().slice(0, 120),
    year: String(data.get("year") || "")
  });
}
