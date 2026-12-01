const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

function getToken(): string | null {
  try { return localStorage.getItem('rt-admin-token'); } catch { return null; }
}

export function setToken(token: string) {
  try { localStorage.setItem('rt-admin-token', token); } catch {}
}

export function clearToken() {
  try { localStorage.removeItem('rt-admin-token'); } catch {}
}

export function isAuthenticated(): boolean {
  return !!getToken();
}

async function request<T>(path: string, opts: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((opts.headers as Record<string, string>) || {}),
  };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`${API}${path}`, { ...opts, headers });

  if (res.status === 401) {
    clearToken();
    if (typeof window !== 'undefined') window.location.href = '/admin';
    throw new Error('Unauthorized');
  }

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.message || `Request failed: ${res.status}`);
  }

  const text = await res.text();
  return text ? JSON.parse(text) : ({} as T);
}

export const api = {
  // Auth
  login: (email: string, password: string) =>
    request<{ access_token: string }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  getProfile: () => request<{ id: string; email: string; name: string; role: string }>('/auth/profile'),

  // Companies
  getCompanies: () => request<any[]>('/companies'),
  getCompany: (id: string) => request<any>(`/companies/${id}`),
  createCompany: (data: any) => request<any>('/companies', { method: 'POST', body: JSON.stringify(data) }),
  updateCompany: (id: string, data: any) => request<any>(`/companies/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  deleteCompany: (id: string) => request<any>(`/companies/${id}`, { method: 'DELETE' }),

  // Fleet
  getFleet: () => request<any[]>('/fleet'),
  getFleetItem: (id: string) => request<any>(`/fleet/${id}`),
  createFleetItem: (data: any) => request<any>('/fleet', { method: 'POST', body: JSON.stringify(data) }),
  updateFleetItem: (id: string, data: any) => request<any>(`/fleet/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  deleteFleetItem: (id: string) => request<any>(`/fleet/${id}`, { method: 'DELETE' }),

  // News
  getNews: () => request<any[]>('/news'),
  getNewsItem: (id: string) => request<any>(`/news/${id}`),
  createNews: (data: any) => request<any>('/news', { method: 'POST', body: JSON.stringify(data) }),
  updateNews: (id: string, data: any) => request<any>(`/news/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  deleteNews: (id: string) => request<any>(`/news/${id}`, { method: 'DELETE' }),

  // Contacts
  getContacts: () => request<any[]>('/contacts'),
  updateContact: (id: string, data: any) => request<any>(`/contacts/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  deleteContact: (id: string) => request<any>(`/contacts/${id}`, { method: 'DELETE' }),

  // Translations
  getTranslations: (lang: string) => request<Record<string, string>>(`/translations/${lang}`),
  getAllTranslations: () => request<any[]>('/translations/all'),
  upsertTranslation: (data: { key: string; lang: string; value: string }) =>
    request<any>('/translations', { method: 'POST', body: JSON.stringify(data) }),
  bulkUpsertTranslations: (translations: { key: string; lang: string; value: string }[]) =>
    request<any>('/translations/bulk', { method: 'POST', body: JSON.stringify({ translations }) }),

  // Settings
  getSettings: () => request<any[]>('/settings'),
  upsertSetting: (data: { key: string; value: string }) =>
    request<any>('/settings', { method: 'POST', body: JSON.stringify(data) }),
};
