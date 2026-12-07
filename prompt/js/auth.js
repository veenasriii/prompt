const SESSION_KEY = "asa.demo-session.v1";

export function isAuthenticated() {
  try { return sessionStorage.getItem(SESSION_KEY) === "active"; }
  catch (error) { console.error("Could not read demo sign-in state.", error); return false; }
}

export function signIn() {
  try { sessionStorage.setItem(SESSION_KEY, "active"); }
  catch (error) {
    console.error("Could not save demo sign-in state.", error);
    throw new Error("Your browser could not start a sign-in session.");
  }
}

export function signOut() {
  try { sessionStorage.removeItem(SESSION_KEY); }
  catch (error) {
    console.error("Could not clear demo sign-in state.", error);
    throw new Error("Could not sign out. Please try again.");
  }
}
