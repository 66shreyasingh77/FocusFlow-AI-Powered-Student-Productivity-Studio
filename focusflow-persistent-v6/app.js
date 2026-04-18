// FocusFlow: Frontend-only with persistence + subject dashboard + working analytics

let timerSeconds = 25 * 60;
let timerInterval = null;
let sessions = parseInt(localStorage.getItem('focusflow_sessions') || '0');
let focusMinutes = parseInt(localStorage.getItem('focusflow_minutes') || '0');
let mlMinutes = parseInt(localStorage.getItem('focusflow_ml_minutes') || '0');
let javaMinutes = parseInt(localStorage.getItem('focusflow_java_minutes') || '0');
let dsaMinutes = parseInt(localStorage.getItem('focusflow_dsa_minutes') || '0');

let currentSubject = 'other';

const loginView = document.getElementById('login-view');
const appView = document.getElementById('app-view');

function updateAnalytics() {
  document.getElementById('sessions-done').textContent = sessions;
  document.getElementById('focus-minutes').textContent = `${focusMinutes} min`;
}

function updateSubjectDashboard() {
  const maxVal = Math.max(mlMinutes, javaMinutes, dsaMinutes, 1);
  const mlHeight = (mlMinutes / maxVal) * 100;
  const javaHeight = (javaMinutes / maxVal) * 100;
  const dsaHeight = (dsaMinutes / maxVal) * 100;

  document.getElementById('bar-ml').style.height = `${mlHeight}%`;
  document.getElementById('bar-java').style.height = `${javaHeight}%`;
  document.getElementById('bar-dsa').style.height = `${dsaHeight}%`;
}

function login() {
  const email = document.getElementById('email').value.trim();
  if (!email) {
    alert('Enter any email to continue.');
    return;
  }
  loginView.classList.remove('active');
  appView.classList.add('active');
  updateAnalytics();
  updateSubjectDashboard();
}

document.getElementById('login-btn').addEventListener('click', login);

function generatePlan() {
  const input = document.getElementById('task-input');
  const list = document.getElementById('plan-list');
  const task = input.value.trim();
  list.innerHTML = '';
  if (!task) {
    alert('Type any assignment or task.');
    return;
  }

  const lower = task.toLowerCase();
  currentSubject = 'other';

  const steps = [
    `Understand what is required for "${task}" and note the deadline.`,
    'Split it into 3–5 smaller subtopics or components.',
    'Gather notes, slides, reference links and examples.',
    'Estimate time for each subtask and put them into your timetable.',
    'Start the first 25-minute focus session on the first subtask.',
    'Review and polish the work you have done so far.',
    'Test yourself briefly (questions, recap, or mini quiz).',
    'Do a final check and submit before the deadline.'
  ];

  if (lower.includes('ml') || lower.includes('machine')) {
    steps[2] = 'Gather dataset, ML notes, research papers and example notebooks.';
    currentSubject = 'ml';
  } else if (lower.includes('java')) {
    steps[2] = 'Gather Java docs, IDE setup guides and Swing example projects.';
    currentSubject = 'java';
  } else if (lower.includes('dsa') || lower.includes('data structures')) {
    steps[2] = 'Gather DSA notes, problem sets and practice platforms.';
    currentSubject = 'dsa';
  } else if (lower.includes('exam') || lower.includes('test')) {
    steps[6] = 'Test yourself with 15–20 practice questions from past papers.';
  } else if (lower.includes('project')) {
    steps[6] = 'Test the project with sample inputs and edge cases.';
  }

  steps.forEach(step => {
    const li = document.createElement('li');
    li.textContent = step;
    list.appendChild(li);
  });
}

document.getElementById('plan-btn').addEventListener('click', generatePlan);

function updateTimerDisplay() {
  const minutes = String(Math.floor(timerSeconds / 60)).padStart(2, '0');
  const seconds = String(timerSeconds % 60).padStart(2, '0');
  document.getElementById('timer-display').textContent = `${minutes}:${seconds}`;
}

function startTimer() {
  if (timerInterval) return;
  timerInterval = setInterval(() => {
    if (timerSeconds > 0) {
      timerSeconds--;
      updateTimerDisplay();
    } else {
      clearInterval(timerInterval);
      timerInterval = null;

      sessions++;
      focusMinutes += 25;
      localStorage.setItem('focusflow_sessions', sessions);
      localStorage.setItem('focusflow_minutes', focusMinutes);

      if (currentSubject === 'ml') {
        mlMinutes += 25;
        localStorage.setItem('focusflow_ml_minutes', mlMinutes);
      } else if (currentSubject === 'java') {
        javaMinutes += 25;
        localStorage.setItem('focusflow_java_minutes', javaMinutes);
      } else if (currentSubject === 'dsa') {
        dsaMinutes += 25;
        localStorage.setItem('focusflow_dsa_minutes', dsaMinutes);
      }

      updateAnalytics();
      updateSubjectDashboard();

      alert('Focus session complete!');
      timerSeconds = 25 * 60;
      updateTimerDisplay();
    }
  }, 1000);
}

function pauseTimer() {
  if (timerInterval) {
    clearInterval(timerInterval);
    timerInterval = null;
  }
}

function resetTimer() {
  pauseTimer();
  timerSeconds = 25 * 60;
  updateTimerDisplay();
}

document.getElementById('start-btn').addEventListener('click', startTimer);
document.getElementById('pause-btn').addEventListener('click', pauseTimer);
document.getElementById('reset-btn').addEventListener('click', resetTimer);

updateTimerDisplay();
updateAnalytics();
updateSubjectDashboard();
