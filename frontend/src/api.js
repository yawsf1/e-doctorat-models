const API = '';

export function getAuth() {
  const raw = localStorage.getItem('auth');
  return raw ? JSON.parse(raw) : null;
}

export function setAuth(auth) {
  localStorage.setItem('auth', JSON.stringify(auth));
}

export function clearAuth() {
  localStorage.removeItem('auth');
}

export function authHeader() {
  const auth = getAuth();
  if (!auth) return {};
  const token = btoa(`${auth.username}:${auth.password}`);
  return { Authorization: `Basic ${token}` };
}

export async function api(path, options = {}) {
  const isForm = options.body instanceof FormData;
  const headers = {
    ...authHeader(),
    ...(options.headers || {})
  };
  if (!isForm) headers['Content-Type'] = 'application/json';

  const res = await fetch(`${API}${path}`, {
    credentials: 'include',
    ...options,
    headers
  });

  if (res.status === 401) {
    throw new Error('Non authentifié');
  }
  if (!res.ok) {
    const text = await res.text();
    try {
      const data = JSON.parse(text);
      throw new Error(data.message || data.error || text);
    } catch (e) {
      if (e instanceof SyntaxError) throw new Error(text || 'Erreur serveur');
      throw e;
    }
  }

  const contentType = res.headers.get('content-type') || '';
  if (contentType.includes('application/json')) return res.json();
  return res.text();
}

export async function download(path, filename) {
  const res = await fetch(`${API}${path}`, {
    credentials: 'include',
    headers: { ...authHeader() }
  });
  if (!res.ok) throw new Error('Téléchargement impossible');
  const blob = await res.blob();
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  window.URL.revokeObjectURL(url);
}


export async function uploadFile(file) {
  const form = new FormData();
  form.append('file', file);
  return api('/api/upload', { method: 'POST', body: form });
}
