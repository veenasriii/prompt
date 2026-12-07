# StudyFlow — AI Student Assistant

A responsive student dashboard for organizing notes, quiz practice, study sessions, and to-do tasks. Built with semantic HTML, CSS, and vanilla JavaScript ES modules. No framework, package installation, or backend is required.

## Run locally

1. Install Python 3 if it is not already available.
2. Open a terminal in this project folder.
3. Start the static file server:

   ```bash
   python -m http.server 8000
   ```

4. Open [http://localhost:8000](http://localhost:8000) in your browser.
5. Choose **Create an account**, enter your student details, and use any non-empty password. Your password is never saved.

ES modules require an HTTP server; opening `index.html` directly as a file will not work reliably.

## Features

- Dashboard with study statistics, activity, and quick actions.
- Notes with create, search, subject filtering, edit, and delete.
- Subject-based multiple-choice quizzes with previous/next navigation, scoring, answer review, and retakes.
- Study planner with dates, times, duration, editing, and completion tracking.
- To-do list with optional deadlines, editing, completion, filters, and deletion.
- Editable student profile.
- Responsive layouts for desktop, tablet, and mobile.
- Persistent non-sensitive information in browser LocalStorage.

## Demo limitations

Despite the project name, this prototype does **not** call an AI service. Quiz questions are a predefined sample bank in `js/quiz-data.js`. Authentication is also a local demonstration, not secure account authentication: for the saved profile email, any non-empty password works. Passwords are not stored, and the sign-in flag lasts only for the current browser session. All study data remains in this browser and is not backed up or synchronized.

## Data and privacy

Notes, tasks, study sessions, profile information, and quiz results are saved in versioned keys in this browser's LocalStorage. Avoid entering sensitive personal information. Clearing browser site data removes the saved information.

See [architecture.md](./architecture.md) for the application structure, data model, and design decisions.

See [TESTING.md](./TESTING.md) for the browser interaction test report and coverage notes.
