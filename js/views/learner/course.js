import { getCourseById, completeLesson, enroll, getEnrollment } from '../../data.js';
import { getCurrentUser } from '../../auth.js';
import { routeTo } from '../../router.js';

export function CourseView({ courseId, onCompleteLesson }) {
  const course = getCourseById(courseId);
  const user = getCurrentUser();

  const div = document.createElement('div');
  if (!course) {
    div.innerHTML = `<div class="alert alert-danger">Course tidak ditemukan.</div>`;
    return div;
  }

  const enrolled = user ? getEnrollment(user.id, course.id) : null;

  div.innerHTML = `
    <div class="row g-4">
      <div class="col-lg-8">
        <div class="card shadow-sm mb-3">
          <div class="card-body">
            <h1 class="h4">${course.title}</h1>
            <div class="text-muted small">${course.category} • ${course.level} • ${course.durationMinutes} menit</div>
            <p class="mt-2">${course.description}</p>
            ${user ? '' : '<div class="alert alert-warning">Login untuk menyimpan progres.</div>'}
          </div>
        </div>
        <div class="card shadow-sm">
          <div class="card-body">
            <h2 class="h5">Pelajaran</h2>
            <ol class="list-group list-group-numbered mt-3">
              ${course.lessons.map(les => `
                <li class="list-group-item d-flex justify-content-between align-items-start">
                  <div class="ms-2 me-auto">
                    <div class="fw-semibold">${les.title}</div>
                    <div class="small text-muted">${les.duration} menit</div>
                  </div>
                  <div class="btn-group btn-group-sm">
                    <button class="btn btn-outline-secondary view-lesson" data-id="${les.id}">Lihat</button>
                    ${user ? `<button class="btn btn-outline-success done-lesson" data-id="${les.id}" ${enrolled?.progress[les.id] ? 'disabled' : ''}>Tandai Selesai</button>` : ''}
                  </div>
                </li>
              `).join('')}
            </ol>
            <div class="mt-3 text-end">
              <a href="#/quiz/${course.id}" class="btn btn-primary">Mulai Kuis</a>
            </div>
          </div>
        </div>
      </div>
      <div class="col-lg-4">
        <div class="card shadow-sm">
          <img src="${course.cover}" class="card-img-top" alt="${course.title}">
          <div class="card-body">
            ${user ? (enrolled ? `<div class="alert alert-success">Anda sudah terdaftar.</div>` : `<button class="btn btn-primary w-100" id="enroll-btn">Enroll Sekarang</button>`) : `<a href="#/login" class="btn btn-primary w-100">Login untuk Enroll</a>`}
          </div>
        </div>
      </div>
    </div>

    <!-- Modal lesson -->
    <div class="modal fade" id="lessonModal" tabindex="-1">
      <div class="modal-dialog modal-lg modal-dialog-scrollable">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title" id="lessonTitle">Pelajaran</h5>
            <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
          </div>
          <div class="modal-body" id="lessonContent"></div>
        </div>
      </div>
    </div>
  `;

  const enrollBtn = div.querySelector('#enroll-btn');
  enrollBtn?.addEventListener('click', () => {
    if (!user) return alert('Silakan login');
    enroll(user.id, course.id);
    routeTo('/course/' + course.id);
  });

  // view lesson modal
  const modalEl = div.querySelector('#lessonModal');
  const lessonTitle = div.querySelector('#lessonTitle');
  const lessonContent = div.querySelector('#lessonContent');
  const modal = new bootstrap.Modal(modalEl);

  div.querySelectorAll('.view-lesson').forEach(btn => {
    btn.addEventListener('click', () => {
      const les = course.lessons.find(l => l.id === btn.dataset.id);
      lessonTitle.textContent = les.title;
      lessonContent.innerHTML = les.content;
      modal.show();
    });
  });

  // complete lesson
  if (user) {
    div.querySelectorAll('.done-lesson').forEach(btn => {
      btn.addEventListener('click', () => {
        completeLesson(user.id, course.id, btn.dataset.id);
        btn.setAttribute('disabled', 'true');
        onCompleteLesson && onCompleteLesson();
      });
    });
  }

  return div;
}
