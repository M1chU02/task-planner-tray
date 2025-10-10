const form = document.getElementById('taskForm');
const listEl = document.getElementById('list');
const sortByEl = document.getElementById('sortBy');
const filterEl = document.getElementById('filter');
const exportBtn = document.getElementById('exportBtn');
const clearCompletedBtn = document.getElementById('clearCompletedBtn');

const state = {
  tasks: JSON.parse(localStorage.getItem('tasks') || '[]')
};

function persist() {
  localStorage.setItem('tasks', JSON.stringify(state.tasks));
}

function uid() {
  return Math.random().toString(36).slice(2,10);
}

function addTask(title, due, priority) {
  state.tasks.push({
    id: uid(),
    title: title.trim(),
    due: due || '',
    priority,
    completed: false,
    createdAt: Date.now()
  });
  persist();
  render();
}

function updateTask(id, changes) {
  const t = state.tasks.find(t => t.id === id);
  Object.assign(t, changes);
  persist();
  render();
}

function removeTask(id) {
  state.tasks = state.tasks.filter(t => t.id !== id);
  persist();
  render();
}

function sortTasks(tasks) {
  const key = sortByEl.value;
  const copy = [...tasks];
  copy.sort((a,b)=>{
    if (key === 'due') {
      const ad = a.due ? new Date(a.due).getTime() : Infinity;
      const bd = b.due ? new Date(b.due).getTime() : Infinity;
      return ad - bd;
    } else if (key === 'priority') {
      const order = {high:0, medium:1, low:2};
      return order[a.priority]-order[b.priority];
    }
    return a.createdAt - b.createdAt;
  });
  return copy;
}

function filterTasks(tasks) {
  const f = filterEl.value;
  if (f === 'active') return tasks.filter(t => !t.completed);
  if (f === 'completed') return tasks.filter(t => t.completed);
  return tasks;
}

function formatDue(due) {
  if (!due) return 'No due date';
  const d = new Date(due + 'T00:00:00');
  return d.toLocaleDateString();
}

function itemTemplate(t) {
  const li = document.createElement('li');
  li.className = 'item';

  const cb = document.createElement('input');
  cb.type = 'checkbox';
  cb.className = 'checkbox';
  cb.checked = t.completed;
  cb.addEventListener('change', () => updateTask(t.id, {completed: cb.checked}));

  const info = document.createElement('div');
  const title = document.createElement('div');
  title.className = 'title' + (t.completed ? ' completed' : '');
  title.textContent = t.title;
  info.appendChild(title);

  const meta = document.createElement('div');
  meta.className = 'meta';
  const due = document.createElement('span');
  due.className = 'badge';
  due.textContent = formatDue(t.due);
  const pr = document.createElement('span');
  pr.className = 'badge ' + t.priority;
  pr.textContent = t.priority;
  meta.appendChild(due);
  meta.appendChild(pr);
  info.appendChild(meta);

  const actions = document.createElement('div');
  actions.className = 'actions';

  const editBtn = document.createElement('button');
  editBtn.className = 'iconbtn';
  editBtn.textContent = 'Edit';
  editBtn.addEventListener('click', () => {
    const newTitle = prompt('Edit title', t.title) ?? t.title;
    const newDue = prompt('Edit due date (YYYY-MM-DD)', t.due) ?? t.due;
    const newPr = prompt('Priority (low|medium|high)', t.priority) ?? t.priority;
    updateTask(t.id, {title:newTitle, due:newDue, priority:newPr});
  });

  const delBtn = document.createElement('button');
  delBtn.className = 'iconbtn';
  delBtn.textContent = 'Delete';
  delBtn.addEventListener('click', () => removeTask(t.id));

  actions.appendChild(editBtn);
  actions.appendChild(delBtn);

  li.appendChild(cb);
  li.appendChild(info);
  li.appendChild(actions);
  return li;
}

function render() {
  listEl.innerHTML = '';
  const tasks = sortTasks(filterTasks(state.tasks));
  tasks.forEach(t => listEl.appendChild(itemTemplate(t)));
}

form.addEventListener('submit', (e) => {
  e.preventDefault();
  const title = document.getElementById('title').value;
  const due = document.getElementById('due').value;
  const priority = document.getElementById('priority').value;
  addTask(title, due, priority);
  form.reset();
  document.getElementById('priority').value = 'medium';
});

sortByEl.addEventListener('change', render);
filterEl.addEventListener('change', render);

exportBtn.addEventListener('click', () => {
  const data = JSON.stringify(state.tasks, null, 2);
  const blob = new Blob([data], {type: 'application/json'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'tasks.json';
  a.click();
  URL.revokeObjectURL(url);
});

clearCompletedBtn.addEventListener('click', () => {
  state.tasks = state.tasks.filter(t => !t.completed);
  persist();
  render();
});

render();
