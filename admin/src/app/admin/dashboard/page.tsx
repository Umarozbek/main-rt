'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import AdminShell from '../AdminShell';
import { api } from '../api';
import { mapContactFromApi } from '../adminData';
import s from '../admin.module.css';

export default function Dashboard() {
  const [stats, setStats] = useState({ companies: 0, fleet: 0, news: 0, unread: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [companies, fleet, news, contacts] = await Promise.all([
          api.getCompanies(),
          api.getFleet(),
          api.getNews(),
          api.getContacts(),
        ]);
        const unread = contacts.map(mapContactFromApi).filter(c => !c.read).length;
        setStats({
          companies: companies.length,
          fleet: fleet.length,
          news: news.length,
          unread,
        });
      } catch {}
      setLoading(false);
    }
    load();
  }, []);

  const cards = [
    { n: String(stats.companies), label: 'Kompaniyalar', icon: 'M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16' },
    { n: String(stats.fleet), label: 'Ekskavatorlar', icon: 'M14.7 6.3a1 1 0 000 1.4l1.6 1.6a1 1 0 001.4 0l3.77-3.77a6 6 0 01-7.94 7.94l-6.91 6.91a2.12 2.12 0 01-3-3l6.91-6.91a6 6 0 017.94-7.94l-3.76 3.76z' },
    { n: String(stats.news), label: 'Yangiliklar', icon: 'M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1' },
    { n: String(stats.unread), label: "Yangi so'rovlar", icon: 'M3 8l7.89 5.26a2 2 0 002.22 0L21 8' },
  ];

  const quickLinks = [
    { href: '/admin/sections', label: 'Sayt bo\'limlarini tahrirlash', desc: 'Rasmlar, matnlar va ma\'lumotlar' },
    { href: '/admin/contacts', label: 'So\'rovlarni ko\'rish', desc: stats.unread > 0 ? `${stats.unread} ta yangi so'rov` : 'Barcha so\'rovlar' },
    { href: '/admin/settings', label: 'Sozlamalar', desc: 'Sayt nomi, parol, eksport/import' },
    { href: '/', label: 'Saytni ko\'rish →', desc: 'Asosiy sahifani ochish' },
  ];

  return (
    <AdminShell title="Dashboard">
      <div className={s.cardGrid}>
        {cards.map((st, i) => (
          <div key={i} className={s.card}>
            <div className={s.cardIcon}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d={st.icon} />
              </svg>
            </div>
            <div className={s.cardNumber}>{loading ? '...' : st.n}</div>
            <div className={s.cardLabel}>{st.label}</div>
          </div>
        ))}
      </div>

      <div className={s.sectionHead}>
        <h2 className={s.sectionTitle}>Tezkor havolalar</h2>
      </div>
      <div className={s.quickLinks}>
        {quickLinks.map(ql => (
          <Link key={ql.href} href={ql.href} className={s.quickLink}>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 600 }}>{ql.label}</div>
              <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 2 }}>{ql.desc}</div>
            </div>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 5l7 7-7 7" /></svg>
          </Link>
        ))}
      </div>
    </AdminShell>
  );
}
