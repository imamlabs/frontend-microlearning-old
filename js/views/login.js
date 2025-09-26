import { login } from '../auth.js';

export function LoginView({ onSuccess }) {
  const div = document.createElement('div');
  div.innerHTML = `
    <div class="row justify-content-center">
      <div class="col-md-6 col-lg-4">
        <div class="card shadow-sm">
          <div class="card-body">
            <h1 class="h4 mb-3">Login</h1>
            <form id="login-form" novalidate>
              <div class="mb-3">
                <label class="form-label">Email</label>
                <input type="email" class="form-control" id="email" placeholder="admin@example.com" required>
                <div class="form-text">Akun contoh: admin@example.com / learner@example.com</div>
              </div>
              <div class="mb-3">
                <label class="form-label">Password</label>
                <input type="password" class="form-control" id="password" placeholder="••••••••" required>
                <div class="form-text">Password contoh: admin123 / learner123</div>
              </div>
              <button class="btn btn-primary w-100">Masuk</button>
            </form>
          </div>
        </div>
      </div>
    </div>
  `;

  div.querySelector('#login-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const email = div.querySelector('#email').value.trim();
    const password = div.querySelector('#password').value;
    try {
      login({ email, password });
      onSuccess && onSuccess();
    } catch (err) {
      alert(err.message);
    }
  });

  return div;
}
