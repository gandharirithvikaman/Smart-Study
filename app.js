/* Week 02 - Smart Study & Task Dashboard
   ES6+ | DOM events | array map/filter | CRUD | localStorage
   AI requests use a secure proxy; never put an API key in frontend code. */
'use strict';

/* Change this only if your instructor provides a working secure proxy endpoint. */
const AI_PROXY_URL = '/api/ai/chat';

/* DOM hooks */
const $ = (selector) => document.querySelector(selector);
const form = $('#task-form');
const nameInput = $('#task-name');
const dueInput = $('#due-date');
const priorityInput = $('#priority');
const submitBtn = $('#submit-btn');
const formHeading = $('#form-heading');
const cancelEditBtn = $('#cancel-edit');
const taskList = $('#task-list');
const emptyState = $('#empty-state');
const searchInput = $('#search-input');
const priorityFilter = $('#priority-filter');
const notesBox = $('#study-notes');
const notesStatus = $('#notes-status');

const TASKS_KEY = 'sst_tasks_v2';
const NOTES_KEY = 'sst_notes_v2';

const seedTasks = () => {
  const today = new Date();
  const dateString = (offset) => {
    const d = new Date(today);
    d.setDate(d.getDate() + offset);
    return d.toISOString().slice(0, 10);
  };
  return [
    { id: crypto.randomUUID(), title: 'Read ES6+ concepts', due: dateString(0), priority: 'Medium', done: true },
    { id: crypto.randomUUID(), title: 'Build CRUD for tasks', due: dateString(1), priority: 'High', done: false },
    { id: crypto.randomUUID(), title: 'Integrate AI (summary/quiz/plan)', due: dateString(1), priority: 'Medium', done: false },
    { id: crypto.randomUUID(), title: 'Deploy to GitHub Pages', due: dateString(2), priority: 'Low', done: true }
  ];
};

function loadTasks() {
  try {
    const raw = localStorage.getItem(TASKS_KEY);
    if (!raw) {
      const initial = seedTasks();
      localStorage.setItem(TASKS_KEY, JSON.stringify(initial));
      return initial;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.warn('Could not load saved tasks:', error);
    return [];
  }
}

function saveTasks() {
  try {
    localStorage.setItem(TASKS_KEY, JSON.stringify(tasks));
  } catch (error) {
    alert('Could not save tasks in this browser. Check localStorage settings.');
    console.error('Could not save tasks:', error);
  }
}

let tasks = loadTasks();
let editingId = null;
let statusFilter = 'all';
let aiMode = 'summary';

function visibleTasks() {
  const query = searchInput.value.trim().toLowerCase();
  return tasks.filter((task) => {
    const statusMatches = statusFilter === 'all' ||
      (statusFilter === 'completed' ? task.done : !task.done);
    const priorityMatches = priorityFilter.value === 'all' ||
      task.priority === priorityFilter.value;
    const searchMatches = !query || task.title.toLowerCase().includes(query);
    return statusMatches && priorityMatches && searchMatches;
  });
}

const priorityBadge = { High: 'b-high', Medium: 'b-med', Low: 'b-low' };

function renderTasks() {
  const visible = visibleTasks();
  taskList.replaceChildren();

  visible.forEach((task) => {
    const item = document.createElement('li');
    item.className = `task${task.done ? ' done' : ''}`;

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = task.done;
    checkbox.setAttribute('aria-label', `Mark "${task.title}" ${task.done ? 'pending' : 'completed'}`);
    checkbox.addEventListener('change', () => toggleTask(task.id));

    const body = document.createElement('div');
    body.className = 't';
    const title = document.createElement('b');
    title.textContent = task.title;
    const meta = document.createElement('small');
    meta.textContent = `📅 Due: ${task.due || '—'}`;
    body.append(title, meta);

    const badge = document.createElement('span');
    badge.className = `badge ${task.done ? 'b-done' : (priorityBadge[task.priority] || 'b-med')}`;
    badge.textContent = task.done ? 'Completed' : task.priority;

    const editButton = document.createElement('button');
    editButton.type = 'button';
    editButton.className = 'icon-btn';
    editButton.textContent = '✏️';
    editButton.setAttribute('aria-label', `Edit ${task.title}`);
    editButton.addEventListener('click', () => startEdit(task.id));

    const deleteButton = document.createElement('button');
    deleteButton.type = 'button';
    deleteButton.className = 'icon-btn';
    deleteButton.textContent = '🗑️';
    deleteButton.setAttribute('aria-label', `Delete ${task.title}`);
    deleteButton.addEventListener('click', () => deleteTask(task.id));

    item.append(checkbox, body, badge, editButton, deleteButton);
    taskList.appendChild(item);
  });

  emptyState.hidden = visible.length !== 0;
  renderProgress();
}

function renderProgress() {
  const total = tasks.length;
  const completed = tasks.filter((task) => task.done).length;
  const percent = total ? Math.round((completed / total) * 100) : 0;

  $('#task-count').textContent = total;
  $('#count-all').textContent = total;
  $('#count-pending').textContent = total - completed;
  $('#count-completed').textContent = completed;
  $('#legend-completed').textContent = completed;
  $('#legend-pending').textContent = total - completed;
  $('#legend-total').textContent = total;
  $('#progress-percent').textContent = `${percent}%`;
  $('#progress-text').textContent = `${completed} of ${total} tasks completed`;
  $('#progress-donut').style.background =
    `conic-gradient(#16a34a 0% ${percent}%, #dbeafe ${percent}% 100%)`;

  const pending = tasks.filter((task) => !task.done);
  const byPriority = (priority) => pending.filter((task) => task.priority === priority).length;
  const max = Math.max(1, byPriority('High'), byPriority('Medium'), byPriority('Low'));

  ['High', 'Medium', 'Low'].forEach((priority) => {
    const count = byPriority(priority);
    $(`#num-${priority.toLowerCase()}`).textContent = count;
    $(`#bar-${priority.toLowerCase()}`).style.width = `${(count / max) * 100}%`;
  });
}

/* Create and update tasks */
form.addEventListener('submit', (event) => {
  event.preventDefault();
  const title = nameInput.value.trim();
  const due = dueInput.value;
  if (!title || !due) return;

  const existing = tasks.find((task) => task.id === editingId);
  const task = {
    id: editingId ?? crypto.randomUUID(),
    title,
    due,
    priority: priorityInput.value,
    done: existing ? existing.done : false
  };

  tasks = editingId
    ? tasks.map((item) => item.id === editingId ? task : item)
    : [task, ...tasks];

  saveTasks();
  resetForm();
  renderTasks();
});

function toggleTask(id) {
  tasks = tasks.map((task) => task.id === id ? { ...task, done: !task.done } : task);
  saveTasks();
  renderTasks();
}

function deleteTask(id) {
  const task = tasks.find((item) => item.id === id);
  if (task && confirm(`Delete "${task.title}"?`)) {
    tasks = tasks.filter((item) => item.id !== id);
    if (editingId === id) resetForm();
    saveTasks();
    renderTasks();
  }
}

function startEdit(id) {
  const task = tasks.find((item) => item.id === id);
  if (!task) return;
  editingId = id;
  nameInput.value = task.title;
  dueInput.value = task.due;
  priorityInput.value = task.priority;
  formHeading.textContent = 'Edit Task';
  submitBtn.textContent = 'Save Changes';
  cancelEditBtn.hidden = false;
  nameInput.focus();
}

function resetForm() {
  editingId = null;
  form.reset();
  priorityInput.value = 'Medium';
  formHeading.textContent = 'Add New Task';
  submitBtn.textContent = 'Add Task';
  cancelEditBtn.hidden = true;
}

cancelEditBtn.addEventListener('click', resetForm);

document.querySelectorAll('.tabs .tab[data-filter]').forEach((button) => {
  button.addEventListener('click', () => {
    document.querySelectorAll('.tabs .tab[data-filter]').forEach((item) => item.classList.remove('active'));
    button.classList.add('active');
    statusFilter = button.dataset.filter;
    renderTasks();
  });
});
priorityFilter.addEventListener('change', renderTasks);
searchInput.addEventListener('input', renderTasks);

/* Notes persistence */
function loadNotes() {
  notesBox.value = localStorage.getItem(NOTES_KEY) || '';
}
$('#save-notes').addEventListener('click', () => {
  localStorage.setItem(NOTES_KEY, notesBox.value);
  notesStatus.textContent = '✅ Notes saved (localStorage)';
});
$('#clear-notes').addEventListener('click', () => {
  notesBox.value = '';
  localStorage.removeItem(NOTES_KEY);
  notesStatus.textContent = 'Notes cleared. Type and Save Notes to store them again.';
});

/* AI assistant. The demo fallback is deliberately labelled and is not a real AI response. */
const modePrompts = {
  summary: (notes, ask) => ask || `Create a short summary of my notes:\n${notes}`,
  quiz: (notes, ask) => ask || `Create 3 quiz questions from my notes:\n${notes}`,
  'study-plan': (notes, ask) => ask || `Create a simple study plan from my notes:\n${notes}`
};
const modeTitles = {
  summary: '✨ Summary',
  quiz: '❓ Quiz',
  'study-plan': '🗓️ Study Plan'
};

document.querySelectorAll('.ai-tabs .tab').forEach((button) => {
  button.addEventListener('click', () => {
    document.querySelectorAll('.ai-tabs .tab').forEach((item) => item.classList.remove('active'));
    button.classList.add('active');
    aiMode = button.dataset.mode;
    $('#ai-output-title').textContent = modeTitles[aiMode];
  });
});

function demoFallback(notes) {
  const clean = notes.replace(/\s+/g, ' ').trim();
  if (!clean) return 'Add some study notes first, then press Generate again.';
  const sentences = clean.split(/(?<=[.!?])\s+/).filter(Boolean);

  if (aiMode === 'quiz') {
    const first = sentences[0].slice(0, 120);
    return `Demo fallback (no AI proxy configured): Make a question from this note: "What does this describe: ${first}${sentences[0].length > 120 ? '…' : ''}"`;
  }
  if (aiMode === 'study-plan') {
    return 'Demo fallback (no AI proxy configured):\n1) Read your notes once.\n2) Say the key ideas aloud.\n3) Write one practice question.\n4) Revisit tomorrow.';
  }
  return `Demo fallback (no AI proxy configured): ${sentences.slice(0, 3).join(' ')}`;
}

const aiOutput = $('#ai-output');
const aiStatus = $('#ai-status');
const generateButton = $('#ai-generate');

generateButton.addEventListener('click', async () => {
  const notes = notesBox.value.trim();
  if (!notes) {
    aiOutput.textContent = 'Please add your study notes first, then click Generate.';
    aiStatus.textContent = 'Notes required';
    return;
  }

  const prompt = modePrompts[aiMode](notes, $('#ai-input').value.trim());
  generateButton.disabled = true;
  aiStatus.textContent = '⏳ Generating via secure AI proxy…';
  aiOutput.textContent = 'Please wait…';

  try {
    const response = await fetch(AI_PROXY_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mode: aiMode, prompt, notes })
    });
    if (!response.ok) throw new Error(`Proxy returned ${response.status}`);
    const data = await response.json();
    aiOutput.textContent = data.reply || data.output || 'The proxy responded, but returned no text.';
    aiStatus.textContent = '✅ Generated via secure AI proxy';
  } catch (error) {
    aiOutput.textContent = demoFallback(notes);
    aiStatus.textContent = 'Demo fallback — proxy not reachable';
    console.warn('AI proxy unavailable; using labelled demo fallback:', error.message);
  } finally {
    generateButton.disabled = false;
  }
});

/* Initialise the app */
loadNotes();
renderTasks();
