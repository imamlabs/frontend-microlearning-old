import { getCourses } from '../../data.js';
import { getCurrentUser, } from '../../auth.js';
import { enroll } from '../../data.js';

export function CatalogView({ onEnroll }) {
  const courses = getCourses();
  const user = getCurrentUser();
  const div = document.createElement('div');
  div.innerHTML = `
    <div class="d-flex align-items-center justify-content-between mb-3">
      <h1 class="h4 m-0">Katalog Kursus</h1>
      <div>
        <input type="search" class="form-control" id="search" placeholder="Cari topik..." />
      </div>
    </div>
    <div class="row g-3" id="list"></div>
  `;

  const list = div.querySelector('#list');
  const search = div.querySelector('#search');

  function renderList(filter='') {
    list.innerHTML = '';
    courses
      .filter(c => c.title.toLowerCase().includes(filter.toLowerCase()) || c.category.toLowerCase().includes(filter.toLowerCase()))
      .forEach(c => {
        const col = document.createElement('div');
        col.className = 'col-12 col-md-6 col-lg-4';
        col.innerHTML = `
          <div class="card h-100 shadow-sm card-hover">
            <img src="${c.cover}" class="card-img-top" alt="${c.title}">
            <div class="card-body d-flex flex-column">
              <div class="small text-muted">${c.category} • ${c.level} • ${c.durationMinutes} menit</div>
              <h2 class="h5 mt-1">${c.title}</h2>
              <p class="flex-grow-1">${c.description}</p>
              <div class="d-flex gap-2">
                <a href="#/course/${c.id}" class="btn btn-outline-primary w-50">Lihat</a>
                <button class="btn btn-primary w-50 enroll-btn" data-id="${c.id}" ${!user ? 'disabled' : ''}>Enroll</button>
              </div>
            </div>
          </div>
        `;
        list.appendChild(col);
      });
    list.querySelectorAll('.enroll-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        if (!user) return alert('Silakan login dulu');
        enroll(user.id, btn.dataset.id);
        onEnroll && onEnroll(btn.dataset.id);
      });
    });
  }

  search.addEventListener('input', () => renderList(search.value));
  renderList();

  return div;
}
