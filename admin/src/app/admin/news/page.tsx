'use client';

import { useState, useEffect, useCallback } from 'react';
import AdminShell from '../AdminShell';
import { api } from '../api';
import { mapNewsFromApi, mapNewsToApi, type NewsItem } from '../adminData';
import s from '../admin.module.css';

function Toast({ msg, onDone }: { msg: string; onDone: () => void }) {
  useEffect(() => { const t = setTimeout(onDone, 2500); return () => clearTimeout(t); }, [onDone]);
  return <div className={s.toast}>{msg}</div>;
}

export default function NewsPage() {
  const [news, setNews] = useState<NewsItem[]>([]);
  const [editing, setEditing] = useState<string | null>(null);
  const [toast, setToast] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.getNews()
      .then(data => setNews(data.map(mapNewsFromApi)))
      .catch(() => setToast('Yangiliklar yuklanmadi'))
      .finally(() => setLoading(false));
  }, []);

  const update = useCallback((id: string, field: keyof NewsItem, value: string) => {
    setNews(prev => prev.map(n => n.id === id ? { ...n, [field]: value } : n));
  }, []);

  const addNews = useCallback(async () => {
    setSaving(true);
    try {
      const created = await api.createNews({
        titleUz: 'Yangi yangilik',
        bodyUz: '',
        publishDate: new Date().toISOString(),
      });
      setNews(prev => [mapNewsFromApi(created), ...prev]);
      setEditing(created.id);
    } catch {
      setToast('Yaratishda xatolik');
    }
    setSaving(false);
  }, []);

  const removeNews = useCallback(async (id: string) => {
    try {
      await api.deleteNews(id);
      setNews(prev => prev.filter(n => n.id !== id));
      setToast("O'chirildi");
    } catch {
      setToast("O'chirishda xatolik");
    }
  }, []);

  const saveItem = useCallback(async (item: NewsItem) => {
    setSaving(true);
    try {
      await api.updateNews(item.id, mapNewsToApi(item));
      setToast('Saqlandi');
    } catch {
      setToast('Saqlashda xatolik');
    }
    setSaving(false);
  }, []);

  if (loading) return <AdminShell title="Yangiliklar"><p>Yuklanmoqda...</p></AdminShell>;

  return (
    <AdminShell title="Yangiliklar">
      <div className={s.sectionHead}>
        <h2 className={s.sectionTitle}>{news.length} ta yangilik</h2>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className={s.btnSecondary} onClick={addNews} disabled={saving}>+ Yangi qo&apos;shish</button>
        </div>
      </div>

      <div className={s.newsList}>
        {news.map(item => (
          <div key={item.id} className={s.newsCard}>
            <div className={s.newsImg}>
              {item.image ? (
                <img src={item.image} alt={item.title} />
              ) : (
                <span style={{ color: 'var(--muted)', fontSize: 13 }}>Rasm yo&apos;q</span>
              )}
            </div>
            <div className={s.newsBody}>
              {editing === item.id ? (
                <>
                  <div className={s.field}>
                    <label>Sarlavha</label>
                    <input value={item.title} onChange={e => update(item.id, 'title', e.target.value)} />
                  </div>
                  <div className={s.field}>
                    <label>Sana</label>
                    <input type="date" value={item.date} onChange={e => update(item.id, 'date', e.target.value)} />
                  </div>
                  <div className={s.field}>
                    <label>Rasm URL</label>
                    <input value={item.image} onChange={e => update(item.id, 'image', e.target.value)} placeholder="/img/photo.jpg" />
                  </div>
                  <div className={s.field}>
                    <label>Matn</label>
                    <textarea value={item.content} onChange={e => update(item.id, 'content', e.target.value)} />
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button className={s.btnPrimary} onClick={() => { setEditing(null); saveItem(item); }} disabled={saving}>Tayyor</button>
                    <button className={s.btnDanger} onClick={() => removeNews(item.id)}>O&apos;chirish</button>
                  </div>
                </>
              ) : (
                <>
                  <div className={s.newsDate}>{item.date}</div>
                  <div className={s.newsTitle}>{item.title}</div>
                  <p style={{ fontSize: 14, color: 'var(--muted)' }}>{item.content || 'Matn yo\'q'}</p>
                  <button className={s.btnSecondary} onClick={() => setEditing(item.id)}>Tahrirlash</button>
                </>
              )}
            </div>
          </div>
        ))}
      </div>

      {toast && <Toast msg={toast} onDone={() => setToast('')} />}
    </AdminShell>
  );
}
