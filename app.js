const STORAGE_KEY = 'jpspm_projects_v1';
const pages = ['dashboard','projects','tasks','calendar','team','reports','settings'];
const titles = {dashboard:'Tableau de bord',projects:'Projets',tasks:'Tâches',calendar:'Calendrier',team:'Équipe et utilisateurs',reports:'Rapports',settings:'Paramètres'};
const $ = (id) => document.getElementById(id);
let projects = loadProjects();

function loadProjects(){ try{return JSON.parse(localStorage.getItem(STORAGE_KEY)||'[]')}catch{return []} }
function saveProjects(){ localStorage.setItem(STORAGE_KEY, JSON.stringify(projects)); render(); }
function showPage(page){
  pages.forEach(p => $(p+'Page').classList.toggle('hidden', p !== page));
  $('pageTitle').textContent = titles[page] || titles.dashboard;
  document.querySelectorAll('.nav-item').forEach(b => b.classList.toggle('active', b.dataset.page === page));
  $('sidebar').classList.remove('open');
}
function render(){
  $('projectCount').textContent = projects.length;
  $('taskCount').textContent = '0';
  $('activeCount').textContent = projects.filter(p=>p.status==='En cours').length;
  $('doneCount').textContent = projects.filter(p=>p.status==='Terminé').length;
  const recent = [...projects].slice(-4).reverse();
  $('recentProjects').innerHTML = recent.length ? recent.map(projectCard).join('') : 'Aucun projet pour le moment. Créez votre premier projet.';
  $('projectList').innerHTML = projects.length ? [...projects].reverse().map(projectCard).join('') : '<div class="empty-state">Aucun projet enregistré.</div>';
}
function projectCard(p){return `<div class="project-item"><div><strong>${escapeHtml(p.name)}</strong><p>${escapeHtml(p.description || 'Aucune description')}</p></div><span class="status">${escapeHtml(p.status)}</span></div>`}
function escapeHtml(value){return String(value).replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}

document.querySelectorAll('.nav-item').forEach(b=>b.addEventListener('click',()=>showPage(b.dataset.page)));
document.querySelectorAll('[data-go]').forEach(b=>b.addEventListener('click',()=>showPage(b.dataset.go)));
$('menuButton').addEventListener('click',()=>$('sidebar').classList.toggle('open'));
$('projectForm').addEventListener('submit',e=>{
  e.preventDefault();
  projects.push({id:Date.now(),name:$('projectName').value.trim(),description:$('projectDescription').value.trim(),status:$('projectStatus').value,createdAt:new Date().toISOString()});
  saveProjects(); e.target.reset();
});
$('todayDate').textContent = new Intl.DateTimeFormat('fr-FR',{dateStyle:'full'}).format(new Date());
$('year').textContent = new Date().getFullYear();
render();
