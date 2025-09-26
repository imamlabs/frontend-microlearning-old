import { getCourseById, saveScore } from '../../data.js';
import { getCurrentUser } from '../../auth.js';
import { routeTo } from '../../router.js';

export function QuizView({ courseId, onSubmit }) {
  const course = getCourseById(courseId);
  const user = getCurrentUser();

  const div = document.createElement('div');
  if (!course || !course.quiz) {
    div.innerHTML = '<div class="alert alert-danger">Kuis tidak tersedia.</div>';
    return div;
  }

  const q = course.quiz;
  div.innerHTML = `
    <div class="card shadow-sm">
      <div class="card-body">
        <h1 class="h5">Kuis: ${course.title}</h1>
        <form id="quiz-form" class="mt-3">
          ${q.questions.map((item, idx) => renderQuestion(item, idx+1)).join('')}
          <div class="d-grid mt-3">
            <button class="btn btn-primary">Kumpulkan</button>
          </div>
        </form>
        <div id="quiz-result" class="mt-3"></div>
      </div>
    </div>
  `;

  const form = div.querySelector('#quiz-form');
  const resultEl = div.querySelector('#quiz-result');

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const answers = getFormAnswers(form, q.questions);
    const {score, details} = checkAnswers(q.questions, answers);
    resultEl.innerHTML = renderResult(score, course.quiz.passScore, details);

    if (user) {
      saveScore(user.id, course.id, score);
    }
    onSubmit && onSubmit(score);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  return div;
}

function renderQuestion(item, no) {
  if (item.type === 'mcq') {
    return `
      <div class="mb-3 p-3 border rounded">
        <div class="fw-semibold mb-2">${no}. ${item.question}</div>
        ${item.options.map((op, i) => `
          <div class="form-check">
            <input class="form-check-input" type="radio" name="${item.id}" id="${item.id}_${i}" value="${i}">
            <label class="form-check-label" for="${item.id}_${i}">${escapeHtml(op)}</label>
          </div>
        `).join('')}
      </div>
    `;
  }
  if (item.type === 'tf') {
    return `
      <div class="mb-3 p-3 border rounded">
        <div class="fw-semibold mb-2">${no}. ${item.question}</div>
        <div class="form-check">
          <input class="form-check-input" type="radio" name="${item.id}" id="${item.id}_t" value="true">
          <label class="form-check-label" for="${item.id}_t">Benar</label>
        </div>
        <div class="form-check">
          <input class="form-check-input" type="radio" name="${item.id}" id="${item.id}_f" value="false">
          <label class="form-check-label" for="${item.id}_f">Salah</label>
        </div>
      </div>
    `;
  }
  if (item.type === 'short') {
    return `
      <div class="mb-3 p-3 border rounded">
        <div class="fw-semibold mb-2">${no}. ${item.question}</div>
        <input class="form-control" type="text" name="${item.id}" placeholder="Jawaban singkat">
      </div>
    `;
  }
  return '';
}

function getFormAnswers(form, questions) {
  const out = {};
  questions.forEach(q => {
    const el = form.querySelector(`[name="${q.id}"]`);
    if (!el) return;
    if (q.type === 'mcq') {
      const checked = form.querySelector(`input[name="${q.id}"]:checked`);
      out[q.id] = checked ? Number(checked.value) : null;
    } else if (q.type === 'tf') {
      const checked = form.querySelector(`input[name="${q.id}"]:checked`);
      out[q.id] = checked ? (checked.value === 'true') : null;
    } else if (q.type === 'short') {
      out[q.id] = el.value.trim().toLowerCase();
    }
  });
  return out;
}

function checkAnswers(questions, answers) {
  let correct = 0;
  const details = [];
  questions.forEach(q => {
    let isCorrect = false;
    let userAns = answers[q.id];
    if (q.type === 'mcq' && typeof q.answer === 'number') {
      isCorrect = userAns === q.answer;
      userAns = userAns != null ? q.options[userAns] : '(kosong)';
    } else if (q.type === 'tf' && typeof q.answer === 'boolean') {
      isCorrect = userAns === q.answer;
      userAns = userAns != null ? (userAns ? 'Benar' : 'Salah') : '(kosong)';
    } else if (q.type === 'short' && typeof q.answerText === 'string') {
      isCorrect = (userAns || '') === q.answerText.toLowerCase();
      userAns = userAns || '(kosong)';
    }
    if (isCorrect) correct++;
    details.push({ id: q.id, isCorrect, userAns, explanation: q.explanation || '' });
  });
  const score = Math.round((correct / questions.length) * 100);
  return { score, details };
}

function renderResult(score, passScore, details) {
  const passed = score >= passScore;
  return `
    <div class="alert ${passed ? 'alert-success' : 'alert-warning'}">
      Skor Anda: <strong>${score}%</strong> • Batas lulus: ${passScore}%
      ${passed ? '<div>Selamat! Kursus ditandai lulus dan sertifikat bisa dicetak dari menu <em>Belajar Saya</em>.</div>' : '<div>Belum lulus. Coba lagi ya.</div>'}
    </div>
    <div class="accordion" id="acc">
      ${details.map((d, idx) => `
        <div class="accordion-item">
          <h2 class="accordion-header" id="h${idx}">
            <button class="accordion-button collapsed ${d.isCorrect ? 'text-success' : 'text-danger'}" type="button" data-bs-toggle="collapse" data-bs-target="#c${idx}">
              Nomor ${idx+1} — ${d.isCorrect ? 'Benar' : 'Salah'}
            </button>
          </h2>
          <div id="c${idx}" class="accordion-collapse collapse">
            <div class="accordion-body">
              <div>Jawaban Anda: <code>${escapeHtml(String(d.userAns))}</code></div>
              <div class="text-muted small mt-1">${escapeHtml(d.explanation)}</div>
            </div>
          </div>
        </div>
      `).join('')}
    </div>
  `;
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
