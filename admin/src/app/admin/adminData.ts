import { isAuthenticated, clearToken } from './api';

export interface Company {
  id: string;
  name: string;
  description: string;
  website?: string;
  instagram?: string;
  email?: string;
  phones: { number: string; label: string }[];
  slogan?: string;
}

export interface NewsItem {
  id: string;
  title: string;
  date: string;
  content: string;
  image: string;
}

export interface ContactSubmission {
  id: string;
  name: string;
  phone: string;
  service: string;
  message: string;
  date: string;
  read: boolean;
}

export interface Excavator {
  id: string;
  brand: string;
  model: string;
  type: string;
  year: string;
  hours: string;
  price: string;
  weight: string;
  power: string;
  bucket: string;
  depth: string;
  image: string;
  status: 'active' | 'sold' | 'reserved';
}

export function checkAuth(): boolean {
  return isAuthenticated();
}

export function logout(): void {
  clearToken();
}

export function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const saved = localStorage.getItem(key);
    if (saved) return JSON.parse(saved);
  } catch {}
  return fallback;
}

export function saveToStorage<T>(key: string, data: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch {}
}

// Map backend Company → admin Company
export function mapCompanyFromApi(c: any): Company {
  const phones: { number: string; label: string }[] = [];
  if (c.phone) {
    c.phone.split(',').forEach((p: string) => {
      const trimmed = p.trim();
      if (trimmed) phones.push({ number: trimmed, label: '' });
    });
  }
  return {
    id: c.id,
    name: c.nameUz || '',
    description: c.descUz || '',
    website: c.website || '',
    instagram: c.instagram || '',
    email: c.email || '',
    phones: phones.length > 0 ? phones : [{ number: '', label: '' }],
    slogan: c.category || '',
  };
}

// Map admin Company → backend payload
export function mapCompanyToApi(c: Company) {
  return {
    slug: c.id.replace(/[^a-z0-9-]/gi, '').toLowerCase() || c.name.toLowerCase().replace(/\s+/g, '-'),
    nameUz: c.name,
    descUz: c.description,
    website: c.website || undefined,
    instagram: c.instagram || undefined,
    email: c.email || undefined,
    phone: c.phones.map(p => p.number).filter(Boolean).join(', ') || undefined,
    category: c.slogan || undefined,
  };
}

// Map backend FleetItem → admin Excavator
export function mapFleetFromApi(f: any): Excavator {
  return {
    id: f.id,
    brand: f.brand || '',
    model: f.model || '',
    type: f.type || "G'ildirakli ekskavator",
    year: f.year || '',
    hours: f.hours || '',
    price: f.price || '',
    weight: f.weight || '',
    power: f.power || '',
    bucket: f.bucket || '',
    depth: f.digDepth || '',
    image: f.imageUrl || '',
    status: f.visible ? 'active' : 'sold',
  };
}

// Map admin Excavator → backend payload
export function mapFleetToApi(e: Excavator) {
  return {
    brand: e.brand,
    model: e.model,
    type: e.type,
    imageUrl: e.image || undefined,
    weight: e.weight || undefined,
    power: e.power || undefined,
    bucket: e.bucket || undefined,
    digDepth: e.depth || undefined,
    year: e.year || undefined,
    hours: e.hours || undefined,
    price: e.price || undefined,
    visible: e.status !== 'sold',
  };
}

// Map backend NewsArticle → admin NewsItem
export function mapNewsFromApi(n: any): NewsItem {
  return {
    id: n.id,
    title: n.titleUz || '',
    date: n.publishDate ? new Date(n.publishDate).toISOString().slice(0, 10) : '',
    content: n.bodyUz || '',
    image: n.imageUrl || '',
  };
}

// Map admin NewsItem → backend payload
export function mapNewsToApi(n: NewsItem) {
  return {
    titleUz: n.title,
    bodyUz: n.content,
    imageUrl: n.image || undefined,
    publishDate: n.date ? new Date(n.date).toISOString() : undefined,
  };
}

// Map backend Contact → admin ContactSubmission
export function mapContactFromApi(c: any): ContactSubmission {
  return {
    id: c.id,
    name: c.name || '',
    phone: c.phone || '',
    service: c.service || '',
    message: c.message || '',
    date: c.createdAt ? new Date(c.createdAt).toISOString().slice(0, 10) : '',
    read: c.status !== 'NEW',
  };
}
