import { findUserByEmail } from './data.js';

const AUTH_KEY = 'lms_auth_user';

export function getCurrentUser() {
  const raw = localStorage.getItem(AUTH_KEY);
  return raw ? JSON.parse(raw) : null;
}

export function login({ email, password }) {
  const user = findUserByEmail(email);
  if (!user || user.password !== password) {
    throw new Error('Email atau password salah.');
  }
  localStorage.setItem(AUTH_KEY, JSON.stringify(user));
  return user;
}

export function logout() {
  localStorage.removeItem(AUTH_KEY);
}

export function requireRole(role) {
  const user = getCurrentUser();
  if (!user || user.role !== role) {
    throw new Error('Akses ditolak. Role ' + role + ' diperlukan.');
  }
  return user;
}
