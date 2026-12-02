
const STORAGE_KEY = 'jpspm_projects_v1';
const TASK_STORAGE_KEY = 'jpspm_tasks_v1';

const pages = ['dashboard','projects','tasks','calendar','team','reports','settings'];

const titles = {
  dashboard:'Tableau de bord',
  projects:'Projets',
  tasks:'Tâches',
  calendar:'Calendrier',
  team:'Équipe et utilisateurs',
  reports:'Rapports',
  settings:'Paramètres'
};

const $ = (id) => document.getElementById(id);

let projects = loadData(STORAGE_KEY);
let tasks = loadData(TASK_STORAGE_KEY);

function loadData(key) {
  try {
    return JSON.parse(localStorage.getItem(key) || '[]');
  } catch {
    return [];
  }
}

function saveProjects() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
  render();
}

function saveTasks() {
  localStorage.setItem(TASK_STORAGE_KEY, JSON.stringify(tasks));
  render();
}

function showPage(page) {
  pages.forEach(p => {
    $(p + 'Page').classList.toggle('hidden', p !== page);
  });

  $('pageTitle').textContent = titles[page] || titles.dashboard;

  document.querySelectorAll('.nav-item').forEach(b => {
    b.classList.toggle('active', b.dataset.page === page);
  });

  $('sidebar').classList.remove('open');
}

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, c => ({
    '&':'&amp;',
    '<':'&lt;',
    '>':'&gt;',
    '"':'&quot;',
    "'":'&#39;'
  }[c]));
}

function projectCard(p) {
  return `
    <div class="project-item">
      <div>
        <strong>${escapeHtml(p.name)}</strong>
        <p>${escapeHtml(p.description || 'Aucune description')}</p>
      </div>
      <span class="status">${escapeHtml(p.status)}</span>
    </div>`;
}

function renderProjectOptions() {
  const select = $('taskProject');
  if (!select) return;

  const previousValue = select.value;

  select.innerHTML =
    '<option value="">Sans projet associé</option>' +
    projects.map(p =>
      `<option value="${p.id}">${escapeHtml(p.name)}</option>`
    ).join('');

  if (projects.some(p => String(p.id) === previousValue)) {
    select.value = previousValue;
  }
}

function taskCard(task) {
  const project = projects.find(p => String(p.id) === String(task.projectId));
  const projectName = project ? project.name : 'Sans projet associé';

  return `
    <div class="project-item">
      <div style="flex:1;min-width:0">
        <strong>${escapeHtml(task.name)}</strong>
        <p>${escapeHtml(task.description || 'Aucune description')}</p>
        <small>Projet : ${escapeHtml(projectName)}</small><br>
        <small>Échéance : ${escapeHtml(task.dueDate || 'Non définie')}</small><br>
        <small>Priorité : ${escapeHtml(task.priority)}</small>
        <br><br>
        <label>Statut :
          <select data-task-status="${task.id}">
            <option value="À faire" ${task.status === 'À faire' ? 'selected' : ''}>À faire</option>
            <option value="En cours" ${task.status === 'En cours' ? 'selected' : ''}>En cours</option>
            <option value="Terminée" ${task.status === 'Terminée' ? 'selected' : ''}>Terminée</option>
          </select>
        </label>
        <br><br>
        <button type="button" data-delete-task="${task.id}">Supprimer</button>
      </div>
    </div>`;
}

function render() {
  $('projectCount').textContent = projects.length;
  $('taskCount').textContent = tasks.length;

  $('activeCount').textContent =
    projects.filter(p => p.status === 'En cours').length;

  $('doneCount').textContent =
    projects.filter(p => p.status === 'Terminé').length;

  const recent = [...projects].slice(-4).reverse();

  $('recentProjects').innerHTML = recent.length
    ? recent.map(projectCard).join('')
    : 'Aucun projet pour le moment. Créez votre premier projet.';

  $('projectList').innerHTML = projects.length
    ? [...projects].reverse().map(projectCard).join('')
    : '<div class="empty-state">Aucun projet enregistré.</div>';

  $('taskList').innerHTML = tasks.length
    ? [...tasks].reverse().map(taskCard).join('')
    : '<div class="empty-state">Aucune tâche enregistrée.</div>';

  renderProjectOptions();
}

// Navigation
document.querySelectorAll('.nav-item').forEach(b => {
  b.addEventListener('click', () => showPage(b.dataset.page));
});

document.querySelectorAll('[data-go]').forEach(b => {
  b.addEventListener('click', () => showPage(b.dataset.go));
});

$('menuButton').addEventListener('click', () => {
  $('sidebar').classList.toggle('open');
});

// Création des projets
$('projectForm').addEventListener('submit', e => {
  e.preventDefault();

  projects.push({
    id: Date.now(),
    name: $('projectName').value.trim(),
    description: $('projectDescription').value.trim(),
    status: $('projectStatus').value,
    createdAt: new Date().toISOString()
  });

  saveProjects();
  e.target.reset();
});

// Création des tâches
$('taskForm').addEventListener('submit', e => {
  e.preventDefault();

  const name = $('taskName').value.trim();

  if (!name) return;

  tasks.push({
    id: Date.now(),
    name,
    description: $('taskDescription').value.trim(),
    projectId: $('taskProject').value,
    dueDate: $('taskDueDate').value,
    priority: $('taskPriority').value,
    status: 'À faire',
    createdAt: new Date().toISOString()
  });

  saveTasks();
  e.target.reset();
  $('taskPriority').value = 'Normale';

  alert('Tâche enregistrée avec succès.');
});

// Modification du statut et suppression
$('taskList').addEventListener('change', e => {
  const id = e.target.dataset.taskStatus;
  if (!id) return;

  const task = tasks.find(t => String(t.id) === id);

  if (task) {
    task.status = e.target.value;
    saveTasks();
  }
});

$('taskList').addEventListener('click', e => {
  const id = e.target.dataset.deleteTask;
  if (!id) return;

  if (confirm('Voulez-vous vraiment supprimer cette tâche ?')) {
    tasks = tasks.filter(t => String(t.id) !== id);
    saveTasks();
  }
});

// Date et année
$('todayDate').textContent =
  new Intl.DateTimeFormat('fr-FR', {dateStyle:'full'}).format(new Date());

$('year').textContent = new Date().getFullYear();

// Initialisation
render();
