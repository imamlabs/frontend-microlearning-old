import { seedIfNeeded, DB } from './data.js';
import { getCurrentUser, login, logout, requireRole } from './auth.js';
import { routeTo, Router } from './router.js';
import { LoginView } from './views/login.js';
import { CatalogView } from './views/learner/catalog.js';
import { CourseView } from './views/learner/course.js';
import { QuizView } from './views/learner/quiz.js';
import { MyLearningView } from './views/learner/mylearning.js';
import { AdminView } from './views/admin.js';

const appEl = document.getElementById('app');
const alertEl = document.getElementById('alert-area');
const adminMenu = document.getElementById('admin-menu');
const loginLink = document.getElementById('login-link');
const userDropdown = document.getElementById('user-dropdown');
const navUsername = document.getElementById('nav-username');
const logoutBtn = document.getElementById('logout-btn');

seedIfNeeded(); // initial dummy data

function render(view) {
  appEl.innerHTML = '';
  const node = document.createElement('div');
  node.id = 'app-enter';
  node.appendChild(view);
  appEl.appendChild(node);
}

function showAlert(message, type='success', timeout=2000) {
  const id = 'alert-' + Date.now();
  const div = document.createElement('div');
  div.id = id;
  div.className = `alert alert-${type}`;
  div.textContent = message;
  alertEl.appendChild(div);
  if (timeout) {
    setTimeout(() => { const el=document.getElementById(id); el && el.remove(); }, timeout);
  }
}

function updateNav() {
  const user = getCurrentUser();
  if (user) {
    loginLink.classList.add('d-none');
    userDropdown.classList.remove('d-none');
    navUsername.textContent = user.name + ' (' + user.role + ')';
    if (user.role === 'admin') {
      adminMenu.classList.remove('d-none');
    } else {
      adminMenu.classList.add('d-none');
    }
  } else {
    loginLink.classList.remove('d-none');
    userDropdown.classList.add('d-none');
    adminMenu.classList.add('d-none');
  }
}
updateNav();

logoutBtn?.addEventListener('click', (e) => {
  e.preventDefault();
  logout();
  updateNav();
  showAlert('Anda telah logout', 'secondary');
  routeTo('/login');
});

// Router setup
const router = new Router({
  '/': () => routeTo('/catalog'),
  '/login': () => render(LoginView({ onSuccess: () => { updateNav(); routeTo('/catalog'); showAlert('Login sukses'); } })),
  '/catalog': () => render(CatalogView({ onEnroll: (courseId) => showAlert('Enroll berhasil ke course #' + courseId) })),
  '/course/:id': (params) => render(CourseView({ courseId: params.id, onCompleteLesson: () => showAlert('Progres tersimpan') })),
  '/quiz/:courseId': (params) => render(QuizView({ courseId: params.courseId, onSubmit: (score) => showAlert('Skor kuis: ' + score + '%') })),
  '/mylearning': () => render(MyLearningView({ onPrintCert: (code) => showAlert('Mencetak sertifikat ' + code, 'info', 1500) })),
  '/admin': () => {
    try {
      requireRole('admin');
      render(AdminView({ onSaved: () => showAlert('Data tersimpan'), onDeleted: () => showAlert('Item dihapus', 'warning') }));
    } catch (err) {
      showAlert(err.message, 'danger', 3000);
      routeTo('/login');
    }
  },
  '*': () => routeTo('/catalog')
});

router.start();
