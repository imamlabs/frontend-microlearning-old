// Dummy data + minimal 'DB' helpers using localStorage
export const DB = {
  key: 'lms_micro_db_v1',
  load() {
    const raw = localStorage.getItem(this.key);
    return raw ? JSON.parse(raw) : null;
  },
  save(data) {
    localStorage.setItem(this.key, JSON.stringify(data));
  },
  get() {
    let d = this.load();
    if (!d) { d = seedIfNeeded(); }
    return d;
  }
};

export function seedIfNeeded() {
  if (!DB.load()) {
    const now = new Date().toISOString();
    const data = {
      users: [
        { id: 'u1', name: 'Admin', email: 'admin@example.com', role: 'admin', password: 'admin123' },
        { id: 'u2', name: 'Learner', email: 'learner@example.com', role: 'learner', password: 'learner123' },
      ],
      courses: [
        {
          id: 'c1',
          title: 'Dasar JavaScript Modern',
          category: 'Programming',
          level: 'Pemula',
          durationMinutes: 60,
          cover: 'https://images.unsplash.com/photo-1518779578993-ec3579fee39f?w=1200&q=80&auto=format&fit=crop',
          description: 'Belajar konsep dasar JavaScript modern (ES6+) dengan contoh singkat dan kuis.',
          lessons: [
            { id: 'l1', title: 'Variabel & Tipe Data', duration: 8, type: 'text', content: '<p>let/const, number, string, boolean, object, array.</p>' },
            { id: 'l2', title: 'Fungsi & Scope', duration: 10, type: 'text', content: '<p>Function declaration, expression, arrow function, lexical scope.</p>' },
            { id: 'l3', title: 'Array Method', duration: 12, type: 'text', content: '<p>map, filter, reduce beserta contoh.</p>' },
          ],
          quiz: {
            id: 'q1',
            passScore: 70,
            questions: [
              { id: 'q1_1', type: 'mcq', question: 'Kata kunci untuk deklarasi variabel yang tidak dapat di-reassign?', options: ['var','let','const','def'], answer: 2, explanation: 'const mencegah reassignment.' },
              { id: 'q1_2', type: 'tf', question: 'Arrow function selalu memiliki this sendiri.', answer: false, explanation: 'Arrow function tidak punya this sendiri; ia mengikat lexical this.' },
              { id: 'q1_3', type: 'short', question: 'Sebutkan 1 method array untuk transformasi elemen.', answerText: 'map', explanation: 'map menghasilkan array baru dengan transformasi.' }
            ]
          }
        },
        {
          id: 'c2',
          title: 'HTML & CSS untuk Pemula',
          category: 'Frontend',
          level: 'Pemula',
          durationMinutes: 45,
          cover: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=1200&q=80&auto=format&fit=crop',
          description: 'Memahami struktur HTML, styling dasar CSS, dan layout responsif.',
          lessons: [
            { id: 'l4', title: 'Struktur HTML', duration: 10, type: 'text', content: '<p>Elemen, tag, atribut, semantic HTML.</p>' },
            { id: 'l5', title: 'CSS Dasar', duration: 12, type: 'text', content: '<p>Selector, box model, typography.</p>' },
            { id: 'l6', title: 'Responsif', duration: 8, type: 'text', content: '<p>Viewport, media query, grid/flex.</p>' },
          ],
          quiz: {
            id: 'q2',
            passScore: 70,
            questions: [
              { id: 'q2_1', type: 'mcq', question: 'Elemen HTML untuk paragraf adalah?', options: ['<div>','<p>','<span>','<section>'], answer: 1, explanation: 'Paragraf menggunakan <p>.' },
              { id: 'q2_2', type: 'tf', question: 'CSS berarti Cascading Style Sheets.', answer: true, explanation: 'Betul.' }
            ]
          }
        }
      ],
      enrollments: [
        // { userId, courseId, progress: { lessonId: true }, score: 0..100, completedAt, certificateCode }
      ],
      createdAt: now,
      updatedAt: now
    };
    DB.save(data);
    return data;
  }
  return DB.load();
}

export function updateDB(mutator) {
  const d = DB.get();
  mutator(d);
  d.updatedAt = new Date().toISOString();
  DB.save(d);
}

export function findUserByEmail(email) {
  const d = DB.get();
  return d.users.find(u => u.email.toLowerCase() === String(email).toLowerCase()) || null;
}

export function getCourses() {
  return DB.get().courses;
}
export function getCourseById(id) {
  return DB.get().courses.find(c => c.id === id);
}
export function addCourse(course) {
  updateDB(d => { d.courses.push(course); });
}
export function updateCourse(course) {
  updateDB(d => {
    const idx = d.courses.findIndex(c => c.id === course.id);
    if (idx >= 0) d.courses[idx] = course;
  });
}
export function deleteCourse(id) {
  updateDB(d => {
    d.courses = d.courses.filter(c => c.id !== id);
    d.enrollments = d.enrollments.filter(e => e.courseId !== id);
  });
}

// Enrollment & progress
export function getEnrollment(userId, courseId) {
  const d = DB.get();
  return d.enrollments.find(e => e.userId === userId && e.courseId === courseId) || null;
}
export function enroll(userId, courseId) {
  const exists = getEnrollment(userId, courseId);
  if (exists) return exists;
  const en = { userId, courseId, progress: {}, score: null, completedAt: null, certificateCode: null };
  updateDB(d => d.enrollments.push(en));
  return en;
}
export function completeLesson(userId, courseId, lessonId) {
  updateDB(d => {
    const en = d.enrollments.find(e => e.userId === userId && e.courseId === courseId);
    if (!en) return;
    en.progress[lessonId] = true;
  });
}
export function saveScore(userId, courseId, score) {
  updateDB(d => {
    const en = d.enrollments.find(e => e.userId === userId && e.courseId === courseId);
    if (!en) return;
    en.score = score;
    const course = d.courses.find(c => c.id === courseId);
    if (course && score >= (course.quiz?.passScore || 70)) {
      if (!en.completedAt) {
        en.completedAt = new Date().toISOString();
        en.certificateCode = 'CERT-' + courseId.toUpperCase() + '-' + Math.random().toString(36).slice(2,8).toUpperCase();
      }
    }
  });
}
