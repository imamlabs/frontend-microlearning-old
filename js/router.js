// Very small hash router (supports '/path' and '/path/:id')
export class Router {
  constructor(routes) {
    this.routes = routes;
    window.addEventListener('hashchange', () => this.resolve());
    window.addEventListener('load', () => this.resolve());
  }
  start() { this.resolve(); }
  resolve() {
    const path = location.hash.replace(/^#/, '') || '/';
    for (const [pattern, handler] of Object.entries(this.routes)) {
      if (pattern === '*') continue;
      const params = matchPattern(pattern, path);
      if (params) return handler(params);
    }
    if (this.routes['*']) this.routes['*']();
  }
}

export function routeTo(path) {
  if (!path.startsWith('#')) location.hash = '#' + path;
  else location.hash = path;
}

function matchPattern(pattern, path) {
  const p = pattern.split('/').filter(Boolean);
  const a = path.split('/').filter(Boolean);
  if (p.length !== a.length) return null;
  const params = {};
  for (let i=0;i<p.length;i++) {
    if (p[i].startsWith(':')) {
      params[p[i].slice(1)] = decodeURIComponent(a[i]);
    } else if (p[i] !== a[i]) {
      return null;
    }
  }
  return params;
}
