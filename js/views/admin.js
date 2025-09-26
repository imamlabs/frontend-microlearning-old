import { getCourses, addCourse, updateCourse, deleteCourse } from '../data.js';

export function AdminView({ onSaved, onDeleted }) {
  const div = document.createElement('div');
  const courses = getCourses();
  div.innerHTML = `
    <div class="d-flex justify-content-between align-items-center mb-3">
      <h1 class="h4 m-0">Admin • Kelola Kursus</h1>
      <button class="btn btn-primary" id="btn-add"><i class="bi bi-plus-lg me-1"></i>Kursus Baru</button>
    </div>
    <div class="table-responsive">
      <table class="table align-middle">
        <thead>
          <tr><th>Judul</th><th>Kategori</th><th>Level</th><th>Durasi</th><th>Pelajaran</th><th>Aksi</th></tr>
        </thead>
        <tbody id="tbody">
          ${courses.map(c => `
            <tr>
              <td class="fw-semibold">${c.title}</td>
              <td>${c.category}</td>
              <td>${c.level}</td>
              <td>${c.durationMinutes} mnt</td>
              <td>${c.lessons.length}</td>
              <td>
                <div class="btn-group btn-group-sm">
                  <button class="btn btn-outline-secondary edit" data-id="${c.id}">Edit</button>
                  <button class="btn btn-outline-danger delete" data-id="${c.id}">Hapus</button>
                </div>
              </td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>

    <!-- Modal form -->
    <div class="modal fade" id="courseModal" tabindex="-1">
      <div class="modal-dialog modal-lg modal-dialog-scrollable">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title" id="courseModalLabel">Kursus</h5>
            <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
          </div>
          <div class="modal-body">
            <form id="course-form">
              <input type="hidden" id="course-id">
              <div class="row g-3">
                <div class="col-md-6">
                  <label class="form-label">Judul</label>
                  <input class="form-control" id="course-title" required>
                </div>
                <div class="col-md-3">
                  <label class="form-label">Kategori</label>
                  <input class="form-control" id="course-category" required>
                </div>
                <div class="col-md-3">
                  <label class="form-label">Level</label>
                  <select class="form-select" id="course-level">
                    <option>Pemula</option>
                    <option>Menengah</option>
                    <option>Lanjut</option>
                  </select>
                </div>
                <div class="col-md-3">
                  <label class="form-label">Durasi (menit)</label>
                  <input type="number" class="form-control" id="course-duration" value="30" min="1">
                </div>
                <div class="col-md-9">
                  <label class="form-label">Cover (URL gambar)</label>
                  <input class="form-control" id="course-cover" placeholder="https://...">
                </div>
                <div class="col-12">
                  <label class="form-label">Deskripsi</label>
                  <textarea class="form-control" id="course-desc" rows="2"></textarea>
                </div>
              </div>
              <hr>
              <h6>Pelajaran</h6>
              <div id="lessons"></div>
              <button type="button" class="btn btn-outline-primary btn-sm mt-2" id="add-lesson"><i class="bi bi-plus-lg me-1"></i>Tambah Pelajaran</button>
            </form>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Tutup</button>
            <button type="button" class="btn btn-primary" id="save-course">Simpan</button>
          </div>
        </div>
      </div>
    </div>
  `;

  const modalEl = div.querySelector('#courseModal');
  const modal = new bootstrap.Modal(modalEl);

  function renderLessons(list) {
    const container = div.querySelector('#lessons');
    container.innerHTML = '';
    list.forEach((les, idx) => {
      const group = document.createElement('div');
      group.className = 'border rounded p-3 mb-2';
      group.innerHTML = `
        <div class="row g-2">
          <div class="col-md-6">
            <label class="form-label">Judul Pelajaran</label>
            <input class="form-control les-title" value="${escapeHtml(les.title)}" data-idx="${idx}">
          </div>
          <div class="col-md-2">
            <label class="form-label">Durasi</label>
            <input type="number" min="1" class="form-control les-duration" value="${les.duration}" data-idx="${idx}">
          </div>
          <div class="col-md-2">
            <label class="form-label">Tipe</label>
            <select class="form-select les-type" data-idx="${idx}">
              <option ${les.type==='text'?'selected':''}>text</option>
              <option ${les.type==='video'?'selected':''}>video</option>
            </select>
          </div>
          <div class="col-md-2 d-flex align-items-end">
            <button class="btn btn-outline-danger w-100 del-lesson" data-idx="${idx}">Hapus</button>
          </div>
          <div class="col-12">
            <label class="form-label">Konten</label>
            <textarea class="form-control les-content" rows="2" data-idx="${idx}">${escapeHtml(les.content || '')}</textarea>
          </div>
        </div>
      `;
      container.appendChild(group);
    });

    container.querySelectorAll('.del-lesson').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.idx);
        const listNow = getLessonListFromUI();
        listNow.splice(idx,1);
        renderLessons(listNow);
      });
    });

    container.querySelectorAll('.les-title, .les-duration, .les-type, .les-content').forEach(input => {
      input.addEventListener('input', () => {
        // No-op: values will be captured on save
      });
    });
  }

  function getLessonListFromUI() {
    const list = [];
    div.querySelectorAll('#lessons .border').forEach(group => {
      const title = group.querySelector('.les-title').value.trim();
      const duration = Number(group.querySelector('.les-duration').value) || 1;
      const type = group.querySelector('.les-type').value;
      const content = group.querySelector('.les-content').value;
      list.push({ id: 'l' + Math.random().toString(36).slice(2,8), title, duration, type, content });
    });
    return list;
  }

  function openModal(course=null) {
    div.querySelector('#courseModalLabel').textContent = course ? 'Edit Kursus' : 'Kursus Baru';
    div.querySelector('#course-id').value = course?.id || '';
    div.querySelector('#course-title').value = course?.title || '';
    div.querySelector('#course-category').value = course?.category || '';
    div.querySelector('#course-level').value = course?.level || 'Pemula';
    div.querySelector('#course-duration').value = course?.durationMinutes || 30;
    div.querySelector('#course-cover').value = course?.cover || '';
    div.querySelector('#course-desc').value = course?.description || '';
    renderLessons(course?.lessons || []);
    modal.show();
  }

  div.querySelector('#btn-add').addEventListener('click', () => openModal(null));

  div.querySelectorAll('.edit').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.id;
      const course = getCourses().find(c => c.id === id);
      openModal(course);
    });
  });

  div.querySelectorAll('.delete').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.id;
      if (confirm('Hapus kursus ini?')) {
        deleteCourse(id);
        onDeleted && onDeleted();
        location.reload();
      }
    });
  });

  div.querySelector('#add-lesson').addEventListener('click', () => {
    const list = getLessonListFromUI();
    list.push({ id: 'l' + Math.random().toString(36).slice(2,8), title: 'Pelajaran Baru', duration: 5, type: 'text', content: '' });
    renderLessons(list);
  });

  div.querySelector('#save-course').addEventListener('click', () => {
    const id = div.querySelector('#course-id').value || ('c' + Math.random().toString(36).slice(2,8));
    const payload = {
      id,
      title: div.querySelector('#course-title').value.trim(),
      category: div.querySelector('#course-category').value.trim(),
      level: div.querySelector('#course-level').value,
      durationMinutes: Number(div.querySelector('#course-duration').value) || 30,
      cover: div.querySelector('#course-cover').value.trim(),
      description: div.querySelector('#course-desc').value.trim(),
      lessons: getLessonListFromUI(),
      quiz: { id: 'q' + Math.random().toString(36).slice(2,8), passScore: 70, questions: [] } // minimal placeholder
    };
    if (!payload.title) return alert('Judul wajib diisi');
    if (div.querySelector('#course-id').value) {
      updateCourse(payload);
    } else {
      addCourse(payload);
    }
    onSaved && onSaved();
    modal.hide();
    location.reload();
  });

  return div;
}

function escapeHtml(str) {
  return str.replace(/[&<>"']/g, m => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  }[m]));
}
