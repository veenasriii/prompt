import { getList, saveList } from "./storage.js";
import { quizSubjects } from "./quiz-data.js";

const esc = value => String(value ?? "").replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]));
let selectedSubject = "";
let currentQuestion = 0;
let answers = [];
let result = null;

function currentSet() { return quizSubjects.find(item => item.name === selectedSubject); }

export function renderQuiz() {
  if (!selectedSubject || !currentSet()) {
    const history = getList("quizHistory").slice(0, 3);
    return `<div class="page-heading"><div><h2>Quiz practice</h2><p>Choose a subject and test what you know.</p></div></div>
      <div class="quiz-layout"><section class="panel"><div class="panel-heading"><h3>Choose your subject</h3><span class="tag">Sample question bank</span></div><p style="color:#858ba1;font-size:12px;line-height:1.6;margin:0">Curated practice questions for a quick knowledge check. Not AI-generated.</p>
      <div class="quiz-subjects">${quizSubjects.map(item => `<button class="subject-option" type="button" data-action="choose-subject" data-subject="${esc(item.name)}"><span>${item.icon}</span><span><strong>${esc(item.name)}</strong><small>${item.questions.length} questions · about ${item.questions.length} min</small></span><span style="margin-left:auto;color:#9da2b5">→</span></button>`).join("")}</div></section>
      <aside class="panel"><div class="panel-heading"><h3>Recent results</h3></div>${history.length ? `<div class="activity-list">${history.map(item => `<div class="activity-row"><span class="activity-dot">✳️</span><div><strong>${esc(item.subject)}</strong><small>${item.score}/${item.total} correct</small></div><time>${new Date(item.date).toLocaleDateString()}</time></div>`).join("")}</div>` : `<div class="empty-state"><span>🌟</span><strong>Ready when you are</strong><p>Your quiz scores will show here.</p></div>`}
      <div class="demo-note">This practice uses a predefined local question bank. There is no live AI quiz generation.</div></aside></div>`;
  }
  const set = currentSet();
  if (!set) return "";
  if (result) {
    const percent = Math.round(result.score / set.questions.length * 100);
    return `<div class="page-heading"><div><h2>Quiz results</h2><p>${esc(selectedSubject)} practice · answer review</p></div></div><section class="panel"><div style="text-align:center"><span class="eyebrow">NICE WORK SHOWING UP</span><div class="result-score">${result.score}/${set.questions.length}<small>correct</small></div><h3 style="margin:0;font:700 17px Manrope">${percent >= 75 ? "Great work!" : "Keep practicing!"}</h3><p style="margin:7px 0 20px;color:#858ba1;font-size:12px">${percent}% score · review your answers below.</p></div>
      <div class="quiz-question">${set.questions.map((question,index) => `<div style="padding:15px 0;border-top:1px solid #edf0f7"><strong style="font-size:12px">${index + 1}. ${esc(question.question)}</strong>${question.options.map((option,optIndex) => `<div class="answer-option${optIndex === question.answer ? " correct" : (result.answers[index] === optIndex ? " incorrect" : "")}"><span class="answer-letter">${String.fromCharCode(65 + optIndex)}</span>${esc(option)}${optIndex === question.answer ? '<span style="margin-left:auto">✓</span>' : (result.answers[index] === optIndex ? '<span style="margin-left:auto">×</span>' : "")}</div>`).join("")}<small style="display:block;margin-top:8px;color:#81869e">${result.answers[index] === question.answer ? "Correct answer" : `Correct answer: ${esc(question.options[question.answer])}`}</small></div>`).join("")}</div>
      <div class="form-actions"><button class="button secondary" type="button" data-action="quiz-home">Choose another subject</button><button class="button" type="button" data-action="retake-quiz">Retake quiz</button></div></section>`;
  }
  const question = set.questions[currentQuestion];
  return `<div class="page-heading"><div><h2>${esc(selectedSubject)} practice</h2><p>Take your time. You can move between questions.</p></div><button class="button secondary" type="button" data-action="quiz-home">Exit quiz</button></div>
    <div class="quiz-layout"><section class="panel"><div class="question-top"><span>Question ${currentQuestion + 1} of ${set.questions.length}</span><span>${answers.filter(answer => answer !== null).length}/${set.questions.length} answered</span></div><div class="progress-track"><div class="progress-fill" style="width:${(currentQuestion + 1) / set.questions.length * 100}%"></div></div>
      <h3 class="question-text">${esc(question.question)}</h3><div>${question.options.map((option,index) => `<button class="answer-option${answers[currentQuestion] === index ? " selected" : ""}" style="width:100%;text-align:left" type="button" data-action="answer-question" data-answer="${index}"><span class="answer-letter">${String.fromCharCode(65 + index)}</span>${esc(option)}</button>`).join("")}</div>
      <div class="quiz-actions"><button class="button secondary" type="button" data-action="previous-question"${currentQuestion === 0 ? " disabled" : ""}>← Previous</button>${currentQuestion < set.questions.length - 1 ? `<button class="button" type="button" data-action="next-question">Next question →</button>` : `<button class="button" type="button" data-action="submit-quiz"${answers.includes(null) ? " disabled" : ""}>Submit quiz</button>`}</div>
    </section><aside class="panel"><div class="panel-heading"><h3>Question map</h3></div><div class="filters">${set.questions.map((_,index) => `<button class="filter-chip${currentQuestion === index ? " active" : ""}" type="button" data-action="goto-question" data-index="${index}" aria-label="Go to question ${index + 1}">${index + 1}${answers[index] !== null ? " ✓" : ""}</button>`).join("")}</div><div class="demo-note">Your answers stay on this device. Submit when you have answered every question.</div></aside></div>`;
}

export function handleQuizAction(action, data = {}) {
  if (action === "choose-subject") {
    selectedSubject = data.subject;
    if (!currentSet()) return "unchanged";
    currentQuestion = 0; answers = Array(currentSet().questions.length).fill(null); result = null; return "render";
  }
  if (action === "quiz-home") { selectedSubject = ""; result = null; currentQuestion = 0; answers = []; return "render"; }
  if (action === "retake-quiz") { currentQuestion = 0; answers = Array(currentSet().questions.length).fill(null); result = null; return "render"; }
  if (action === "answer-question") { answers[currentQuestion] = Number(data.answer); return "render"; }
  if (action === "next-question") { currentQuestion = Math.min(currentQuestion + 1, currentSet().questions.length - 1); return "render"; }
  if (action === "previous-question") { currentQuestion = Math.max(0, currentQuestion - 1); return "render"; }
  if (action === "goto-question") { currentQuestion = Math.max(0, Math.min(Number(data.index), currentSet().questions.length - 1)); return "render"; }
  if (action === "submit-quiz") {
    const set = currentSet();
    if (!set || answers.length !== set.questions.length || answers.includes(null)) return "incomplete";
    const score = set.questions.reduce((total, question, index) => total + (answers[index] === question.answer ? 1 : 0), 0);
    result = { score, answers: [...answers] };
    const history = getList("quizHistory");
    history.unshift({ id: `${Date.now()}`, subject: selectedSubject, score, total: set.questions.length, date: new Date().toISOString() });
    saveList("quizHistory", history.slice(0, 30));
    return "render";
  }
  return "unchanged";
}
