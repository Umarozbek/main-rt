'use client';

import { useState, useEffect, useCallback } from 'react';
import AdminShell from '../AdminShell';
import { api } from '../api';
import s from '../admin.module.css';

function Toast({ msg, onDone }: { msg: string; onDone: () => void }) {
  useEffect(() => { const t = setTimeout(onDone, 2500); return () => clearTimeout(t); }, [onDone]);
  return <div className={s.toast}>{msg}</div>;
}

export default function SettingsPage() {
  const [siteTitle, setSiteTitle] = useState('RT Holdings');
  const [siteDesc, setSiteDesc] = useState('');
  const [phoneUz, setPhoneUz] = useState('+998 94 563 95 95');
  const [phoneKr, setPhoneKr] = useState('+82 10 9687 9796');
  const [contactEmail, setContactEmail] = useState('rtholdings2020@gmail.com');
  const [toast, setToast] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.getSettings()
      .then((settings: any[]) => {
        const map: Record<string, string> = {};
        settings.forEach((s: any) => { map[s.key] = s.value; });
        if (map.site_title) setSiteTitle(map.site_title);
        if (map.site_desc) setSiteDesc(map.site_desc);
        else setSiteDesc("Motor moylari, ekskavator eksporti, kargo, avtomobillar va tibbiyot — Janubiy Koreya va O'zbekiston o'rtasidagi ishonchli hamkor.");
        if (map.phone_uz) setPhoneUz(map.phone_uz);
        if (map.phone_kr) setPhoneKr(map.phone_kr);
        if (map.email) setContactEmail(map.email);
      })
      .catch(() => {
        setSiteDesc("Motor moylari, ekskavator eksporti, kargo, avtomobillar va tibbiyot — Janubiy Koreya va O'zbekiston o'rtasidagi ishonchli hamkor.");
      })
      .finally(() => setLoading(false));
  }, []);

  const saveSite = useCallback(async () => {
    setSaving(true);
    try {
      await Promise.all([
        api.upsertSetting({ key: 'site_title', value: siteTitle }),
        api.upsertSetting({ key: 'site_desc', value: siteDesc }),
        api.upsertSetting({ key: 'phone_uz', value: phoneUz }),
        api.upsertSetting({ key: 'phone_kr', value: phoneKr }),
        api.upsertSetting({ key: 'email', value: contactEmail }),
      ]);
      setToast('Saqlandi');
    } catch {
      setToast('Saqlashda xatolik');
    }
    setSaving(false);
  }, [siteTitle, siteDesc, phoneUz, phoneKr, contactEmail]);

  if (loading) return <AdminShell title="Sozlamalar"><p>Yuklanmoqda...</p></AdminShell>;

  return (
    <AdminShell title="Sozlamalar">
      <div className={s.settingsGrid}>
        <div className={s.settingsCard}>
          <h3 className={s.settingsCardTitle}>Sayt ma&apos;lumotlari</h3>
          <div className={s.field} style={{ marginBottom: 14 }}>
            <label>Sayt nomi</label>
            <input value={siteTitle} onChange={e => setSiteTitle(e.target.value)} />
          </div>
          <div className={s.field} style={{ marginBottom: 14 }}>
            <label>Tavsif (SEO)</label>
            <textarea value={siteDesc} onChange={e => setSiteDesc(e.target.value)} />
          </div>
          <div className={s.field} style={{ marginBottom: 14 }}>
            <label>Telefon (UZ)</label>
            <input value={phoneUz} onChange={e => setPhoneUz(e.target.value)} placeholder="+998 94 563 95 95" />
          </div>
          <div className={s.field} style={{ marginBottom: 14 }}>
            <label>Telefon (KR)</label>
            <input value={phoneKr} onChange={e => setPhoneKr(e.target.value)} placeholder="+82 10 9687 9796" />
          </div>
          <div className={s.field} style={{ marginBottom: 14 }}>
            <label>Email</label>
            <input value={contactEmail} onChange={e => setContactEmail(e.target.value)} placeholder="rtholdings2020@gmail.com" />
          </div>
          <button className={s.btnPrimary} onClick={saveSite} disabled={saving}>
            {saving ? 'Saqlanmoqda...' : 'Saqlash'}
          </button>
        </div>

        <div className={s.settingsCard}>
          <h3 className={s.settingsCardTitle}>Tizim haqida</h3>
          <div style={{ fontSize: 14, color: 'var(--muted)', display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div><strong>Versiya:</strong> 1.0.0</div>
            <div><strong>Framework:</strong> Next.js 14 + NestJS Backend</div>
            <div><strong>Saqlash:</strong> PostgreSQL (Render)</div>
            <div style={{ marginTop: 8, padding: '10px 14px', background: 'var(--ground)', borderRadius: 10, fontSize: 13 }}>
              Ma&apos;lumotlar backend API orqali PostgreSQL bazasida saqlanadi.
            </div>
          </div>
        </div>
      </div>

      {toast && <Toast msg={toast} onDone={() => setToast('')} />}
    </AdminShell>
  );
}
