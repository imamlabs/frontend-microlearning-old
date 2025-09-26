import { getCurrentUser } from '../../auth.js';
import { DB } from '../../data.js';

export function MyLearningView({ onPrintCert }) {
  const user = getCurrentUser();
  const div = document.createElement('div');
  if (!user) {
    div.innerHTML = '<div class="alert alert-warning">Silakan login untuk melihat progres Anda.</div>';
    return div;
  }

  const d = DB.get();
  const myEnrolls = d.enrollments.filter(e => e.userId === user.id);
  const coursesIndex = Object.fromEntries(d.courses.map(c => [c.id, c]));

  div.innerHTML = `
    <h1 class="h4 mb-3">Belajar Saya</h1>
    <div class="row g-3">
      ${myEnrolls.length === 0 ? '<div class="col-12"><div class="alert alert-info">Belum ada kursus. Enroll dari katalog.</div></div>' : ''}
      ${myEnrolls.map(e => {
        const c = coursesIndex[e.courseId];
        const totalLessons = c.lessons.length;
        const done = Object.keys(e.progress || {}).length;
        const pct = Math.round((done/totalLessons)*100);
        return `
        <div class="col-12 col-lg-6">
          <div class="card shadow-sm h-100">
            <div class="card-body d-flex flex-column">
              <div class="d-flex justify-content-between align-items-start">
                <h2 class="h5 m-0">${c.title}</h2>
                <span class="badge text-bg-${e.completedAt ? 'success' : 'secondary'}">${e.completedAt ? 'Lulus' : 'Progres'}</span>
              </div>
              <div class="small text-muted mb-2">${c.category} • ${c.level}</div>
              <div class="progress mb-2" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100">
                <div class="progress-bar" style="width:${pct}%">${pct}%</div>
              </div>
              <div class="mt-auto d-flex gap-2">
                <a href="#/course/${c.id}" class="btn btn-outline-primary">Lanjutkan</a>
                ${e.completedAt ? `<button class="btn btn-primary" data-cert="${e.certificateCode}" data-course="${c.id}" data-date="${e.completedAt}" id="print-${c.id}">Cetak Sertifikat</button>` : ''}
              </div>
            </div>
          </div>
        </div>
        `;
      }).join('')}
    </div>

    <div id="print-area" class="d-none">
      <div class="certificate-page">
        <h1 class="text-center mb-4">SERTIFIKAT KELULUSAN</h1>
        <p>Dengan ini menyatakan bahwa</p>
        <h2 id="cert-name"></h2>
        <p>telah menyelesaikan kursus</p>
        <h3 id="cert-course"></h3>
        <p>pada tanggal <span id="cert-date"></span></p>
        <p class="mt-3">Kode verifikasi: <strong id="cert-code"></strong></p>
        <hr>
        <div class="d-flex justify-content-between mt-5">
          <div>Instruktur</div>
          <div>Admin LMS</div>
        </div>
      </div>
    </div>
  `;

  div.querySelectorAll('button[id^="print-"]').forEach(btn => {
    btn.addEventListener('click', () => {
      const code = btn.dataset.cert;
      const courseId = btn.dataset.course;
      const dateStr = new Date(btn.dataset.date).toLocaleDateString('id-ID', { day:'2-digit', month:'long', year:'numeric' });
      const courseName = coursesIndex[courseId].title;
      div.querySelector('#cert-name').textContent = user.name;
      div.querySelector('#cert-course').textContent = courseName;
      div.querySelector('#cert-date').textContent = dateStr;
      div.querySelector('#cert-code').textContent = code;
      onPrintCert && onPrintCert(code);
      window.print();
    });
  });

  return div;
}
