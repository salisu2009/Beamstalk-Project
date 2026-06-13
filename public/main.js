const apiBase = '/api/tasks';

const newTaskInput = document.getElementById('newTaskInput');
const addBtn = document.getElementById('addBtn');
const refreshBtn = document.getElementById('refreshBtn');
const tasksList = document.getElementById('tasksList');
const statusEl = document.getElementById('status');

async function fetchTasks() {
  statusEl.textContent = 'Loading tasks...';
  try {
    const res = await fetch(apiBase);
    const tasks = await res.json();
    renderTasks(tasks);
    statusEl.textContent = `Last updated: ${new Date().toLocaleTimeString()}`;
  } catch (err) {
    statusEl.textContent = 'Failed to load tasks. See console for details.';
    console.error('fetchTasks error', err);
  }
}

function renderTasks(tasks) {
  tasksList.innerHTML = '';
  if (!tasks || tasks.length === 0) {
    tasksList.innerHTML = '<li class="small">No tasks yet.</li>';
    return;
  }
  tasks.forEach(task => {
    const li = document.createElement('li');

    const left = document.createElement('div');
    left.className = 'task-left';

    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.checked = !!task.completed;
    cb.addEventListener('change', () => toggleTask(task.id, cb.checked));

    const title = document.createElement('span');
    title.textContent = task.title;
    if (task.completed) title.className = 'completed';

    left.appendChild(cb);
    left.appendChild(title);

    const right = document.createElement('div');
    right.style.display = 'flex';
    right.style.gap = '8px';

    const del = document.createElement('button');
    del.textContent = 'Delete';
    del.style.background = '#ef4444';
    del.addEventListener('click', () => deleteTask(task.id));

    right.appendChild(del);

    li.appendChild(left);
    li.appendChild(right);

    tasksList.appendChild(li);
  });
}

async function addTask() {
  const title = newTaskInput.value.trim();
  if (!title) return;
  addBtn.disabled = true;
  try {
    const res = await fetch(apiBase, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title })
    });
    if (!res.ok) throw new Error('Failed to add task');
    newTaskInput.value = '';
    fetchTasks();
  } catch (err) {
    console.error('addTask error', err);
    alert('Failed to add task — see console');
  } finally {
    addBtn.disabled = false;
  }
}

async function toggleTask(id, completed) {
  try {
    await fetch(`${apiBase}/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ completed })
    });
    fetchTasks();
  } catch (err) {
    console.error('toggleTask error', err);
  }
}

async function deleteTask(id) {
  if (!confirm('Delete this task?')) return;
  try {
    await fetch(`${apiBase}/${id}`, { method: 'DELETE' });
    fetchTasks();
  } catch (err) {
    console.error('deleteTask error', err);
  }
}

addBtn.addEventListener('click', addTask);
refreshBtn.addEventListener('click', fetchTasks);
newTaskInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') addTask(); });

// initial load and polling
fetchTasks();
setInterval(fetchTasks, 5000);
