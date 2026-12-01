'use client';

import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import AdminShell from '../AdminShell';
import { api } from '../api';
import { mapCompanyFromApi, mapCompanyToApi, mapFleetFromApi, mapFleetToApi, type Company, type Excavator } from '../adminData';
import s from '../admin.module.css';

import uzJson from '../../../../../messages/uz.json';
import ruJson from '../../../../../messages/ru.json';
import enJson from '../../../../../messages/en.json';

type Dict = Record<string, string>;

interface ImageDef { file: string; label: string; size: string; tip: string; }
interface TextDef { key: string; label: string; }
interface SectionDef { id: string; num: string; title: string; color: string; desc: string; images: ImageDef[]; texts: TextDef[]; companies?: string[]; }

const SECTIONS: SectionDef[] = [
  {
    id: 'header', num: '01', title: 'Sarlavha va menyu', color: '#6366F1',
    desc: 'Sahifa yuqorisidagi logo, navigatsiya havolalari va til tanlash tugmasi.',
    images: [{ file: 'rt-logo.png', label: 'Logo', size: '720×296 PNG', tip: 'Shaffof orqa fonli.' }],
    texts: [
      { key: 'nAka', label: 'Menyu: aka taxi' }, { key: 'nNews', label: 'Menyu: Yangiliklar' },
      { key: 'nContact', label: 'Menyu: Aloqa' }, { key: 'nCos', label: 'Menyu: Kompaniyalar' },
    ],
  },
  {
    id: 'hero', num: '02', title: 'Hero — Ekskavatorlar', color: '#C9A26B',
    desc: 'Eksport ekskavatorlar: Volvo, Hyundai, Doosan model tanlash.',
    images: [
      { file: 'ex-volvo.webp', label: 'Volvo ekskavator', size: '826×548 WebP', tip: 'Shaffof fon.' },
      { file: 'ex-hyundai.webp', label: 'Hyundai ekskavator', size: '~800×500 WebP', tip: 'Shaffof fon.' },
      { file: 'ex-doosan.webp', label: 'Doosan ekskavator', size: '~800×500 WebP', tip: 'Shaffof fon.' },
      { file: 'th-volvo.webp', label: 'Volvo tugma', size: '140×93 WebP', tip: 'Model tanlash.' },
      { file: 'th-hyundai.webp', label: 'Hyundai tugma', size: '140×93 WebP', tip: 'Model tanlash.' },
      { file: 'th-doosan.webp', label: 'Doosan tugma', size: '140×93 WebP', tip: 'Model tanlash.' },
    ],
    texts: [
      { key: 'hLead', label: 'Asosiy izoh matni' }, { key: 'hBtn', label: 'Tugma: Kompaniyalarimiz' },
      { key: 'hBtn3', label: 'Tugma: Faoliyatimiz' }, { key: 'hLoc', label: 'Manzil yorlig\'i' },
      { key: 'mdl', label: '"Modellar" sarlavhasi' }, { key: 'mExc', label: '"Ekskavator" matni' },
    ],
  },
  {
    id: 'brands', num: '03', title: 'Brendlar chizig\'i', color: '#78716C',
    desc: 'Harakatlanuvchi logotiplar chizig\'i.',
    images: [],
    texts: [{ key: 'bLbl', label: 'Guruh brendlari yorlig\'i' }, { key: 'b1', label: '1-matn' }, { key: 'b2', label: '2-matn' }, { key: 'b3', label: '3-matn' }],
  },
  {
    id: 'fleet', num: '04', title: 'Texnika parki', color: '#B45309',
    desc: 'Ekskavator kartasi va xususiyatlar dialogi.',
    images: [],
    texts: [
      { key: 'flTag', label: 'Teg' }, { key: 'flTitle', label: 'Sarlavha' }, { key: 'flText', label: 'Matn' },
      { key: 'flSpec', label: 'Xususiyatlar tugmasi' }, { key: 'flAsk', label: 'So\'rov tugmasi' },
      { key: 'flType', label: 'Texnika turi' },
      { key: 'flYear', label: 'Yil' }, { key: 'flHours', label: 'Motor soati' }, { key: 'flPrice', label: 'Narx' },
      { key: 'spY', label: 'Spec: Yil' }, { key: 'spH', label: 'Spec: Motor soati' }, { key: 'spP', label: 'Spec: Quvvat' },
      { key: 'spW', label: 'Spec: Og\'irlik' }, { key: 'spB', label: 'Spec: Cho\'mich' },
      { key: 'spD', label: 'Spec: Chuqurlik' }, { key: 'spPr', label: 'Spec: Narx' }, { key: 'spNote', label: 'Spec: Eslatma' },
    ],
  },
  {
    id: 'process', num: '05', title: 'Jarayon bosqichlari', color: '#7C3AED',
    desc: '6 ta qadam. Oltin chiziq scroll bilan to\'ladi.',
    images: [],
    texts: [
      { key: 'pTag', label: 'Teg' }, { key: 'pTitle', label: 'Sarlavha' }, { key: 'pText', label: 'Matn' },
      { key: 'ps1t', label: '1-qadam nomi' }, { key: 'ps1', label: '1-qadam matni' },
      { key: 'ps2t', label: '2-qadam nomi' }, { key: 'ps2', label: '2-qadam matni' },
      { key: 'ps3t', label: '3-qadam nomi' }, { key: 'ps3', label: '3-qadam matni' },
      { key: 'ps4t', label: '4-qadam nomi' }, { key: 'ps4', label: '4-qadam matni' },
      { key: 'ps5t', label: '5-qadam nomi' }, { key: 'ps5', label: '5-qadam matni' },
      { key: 'ps6t', label: '6-qadam nomi' }, { key: 'ps6', label: '6-qadam matni' },
    ],
  },
  {
    id: 'companies', num: '06', title: 'Kompaniyalar', color: '#0891B2',
    desc: 'Kompaniya kartalari.',
    images: [
      { file: 'dream.jpg', label: 'Dream Express', size: '480×207 JPG', tip: 'Gorizontal.' },
      { file: 'rtmotors.jpg', label: 'RT Motors', size: '480×289 JPG', tip: 'Gorizontal.' },
      { file: 'medline.jpg', label: 'RT Medline', size: '420×454 JPG', tip: 'Kvadrat.' },
      { file: 'akataxi.jpg', label: 'aka taxi', size: '480×246 JPG', tip: 'Gorizontal.' },
      { file: 'ic-ship.webp', label: 'RT Logistics kema', size: '260×131 WebP', tip: 'Logotip yonida.' },
    ],
    texts: [
      { key: 'cTag', label: 'Teg' }, { key: 'cTitle', label: 'Sarlavha' }, { key: 'cText', label: 'Matn' },
      { key: 'catOil', label: 'Kat: Motor moylari' }, { key: 'catLog', label: 'Kat: Logistika' },
      { key: 'catAuto', label: 'Kat: Avto' }, { key: 'catMed', label: 'Kat: Tibbiyot' }, { key: 'catMob', label: 'Kat: Mobillik' },
      { key: 'coKo', label: 'Kortex Oil' }, { key: 'coDr', label: 'Dream Express' }, { key: 'coDrS', label: 'Dream Express shior' },
      { key: 'coMo', label: 'RT Motors' }, { key: 'coMoS', label: 'RT Motors shior' },
      { key: 'coMe', label: 'RT Medline' }, { key: 'coTaxi', label: 'aka taxi' }, { key: 'coRl', label: 'RT Logistics' },
    ],
    companies: ['kortexoil', 'dreamexpress', 'rtmotors', 'rtmedline', 'akataxi', 'rtlogistics'],
  },
  {
    id: 'aka', num: '07', title: 'aka taxi', color: '#16A34A',
    desc: 'Taxi va Driver kartalari.',
    images: [],
    texts: [
      { key: 'tTag', label: 'Teg' }, { key: 'tTitle', label: 'Sarlavha' }, { key: 'tText', label: 'Matn' },
      { key: 'atQ', label: 'Taxi sarlavha' }, { key: 'atP', label: 'Taxi matn' },
      { key: 'at1', label: 'Taxi 1' }, { key: 'at2', label: 'Taxi 2' }, { key: 'at3', label: 'Taxi 3' },
      { key: 'adQ', label: 'Driver sarlavha' }, { key: 'adP', label: 'Driver matn' },
      { key: 'ad1', label: 'Driver 1' }, { key: 'ad2', label: 'Driver 2' }, { key: 'ad3', label: 'Driver 3' },
    ],
  },
  {
    id: 'news', num: '08', title: 'Yangiliklar', color: '#DB2777',
    desc: 'Yangilik maqolalari.',
    images: [
      { file: 'truck.jpg', label: '1-maqola rasmi', size: '900×1200 JPG', tip: 'Vertikal.' },
      { file: 'signing.jpg', label: '2-maqola rasmi', size: '1000×961 JPG', tip: 'Kvadrat.' },
    ],
    texts: [
      { key: 'nwTag', label: 'Teg' }, { key: 'nwTitle', label: 'Sarlavha' },
      { key: 'nwH', label: '1-maqola sarlavha' }, { key: 'nwP', label: '1-maqola matn' },
      { key: 'nw2H', label: '2-maqola sarlavha' }, { key: 'nw2P', label: '2-maqola matn' },
      { key: 'nwPlace2', label: 'Joylashuv' }, { key: 'may', label: '"may"' }, { key: 'mar', label: '"mart"' },
    ],
  },
  {
    id: 'numbers', num: '09', title: 'Raqamlar', color: '#9333EA',
    desc: '4 ta raqam plitka.',
    images: [],
    texts: [
      { key: 'nTag', label: 'Teg' }, { key: 'nTitle', label: 'Sarlavha' },
      { key: 'n1', label: '1-raqam' }, { key: 'n1d', label: '1-izoh' },
      { key: 'n2', label: '2-raqam' }, { key: 'n2d', label: '2-izoh' },
      { key: 'n3', label: '3-raqam' }, { key: 'n3d', label: '3-izoh' },
      { key: 'n4', label: '4-raqam' }, { key: 'n4d', label: '4-izoh' },
    ],
  },
  {
    id: 'contact', num: '10', title: 'Bog\'lanish', color: '#0284C7',
    desc: 'Kontakt paneli va forma.',
    images: [],
    texts: [
      { key: 'ctTag', label: 'Teg' }, { key: 'ctTitle', label: 'Sarlavha' },
      { key: 'ciT', label: 'Info sarlavha' }, { key: 'ciP', label: 'Info matn' },
      { key: 'ciPh', label: 'Telefon' }, { key: 'ciAd', label: 'Manzil' }, { key: 'ciAdV', label: 'Manzil qiymati' },
      { key: 'cfT', label: 'Forma sarlavha' },
      { key: 'fN', label: 'Ism' }, { key: 'fP', label: 'Telefon' }, { key: 'fS', label: 'Xizmat' }, { key: 'fM', label: 'Xabar' },
      { key: 'fSend', label: 'Yuborish' }, { key: 'fFoot', label: 'Pastki izoh' },
      { key: 'oImp', label: 'Kortex Oil' }, { key: 'oExp', label: 'Eksport' },
      { key: 'oCargo', label: 'Dream Express' }, { key: 'oOther', label: 'Boshqa' },
      { key: 'okDemo', label: 'Muvaffaqiyat' }, { key: 'errReq', label: 'Xato' },
      { key: 'lWeb', label: 'Veb-sayt' }, { key: 'lTel', label: 'Telefon' },
      { key: 'lCont', label: 'Aloqa' }, { key: 'lForm', label: 'Murojaat' },
    ],
    companies: ['rtholdings'],
  },
  {
    id: 'footer', num: '11', title: 'Pastki qism (Footer)', color: '#475569',
    desc: 'Oq logo, havola ustunlari, Instagram havolalari.',
    images: [{ file: 'rt-logo.png', label: 'Footer logo', size: '720×296 PNG', tip: 'Sarlavha logosi bilan bir xil.' }],
    texts: [{ key: 'ftNav', label: 'Sahifalar' }, { key: 'ftSoc', label: 'Ijtimoiy tarmoqlar' }],
  },
];

function Toast({ msg, onDone }: { msg: string; onDone: () => void }) {
  useEffect(() => { const t = setTimeout(onDone, 2500); return () => clearTimeout(t); }, [onDone]);
  return <div className={s.toast}>{msg}</div>;
}

function ImageUploadCard({ img, onUpload }: { img: ImageDef; onUpload: (file: string, data: string | null) => void }) {
  const ref = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('rt-cms-images') || '{}');
      if (saved[img.file]) setPreview(saved[img.file]);
    } catch {}
  }, [img.file]);

  const handle = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f || !f.type.startsWith('image/')) return;
    if (f.size > 5 * 1024 * 1024) return;
    const reader = new FileReader();
    reader.onload = () => { const data = reader.result as string; setPreview(data); onUpload(img.file, data); };
    reader.readAsDataURL(f);
  };

  return (
    <div style={{ display: 'flex', gap: 12, alignItems: 'center', padding: '10px 14px', background: 'var(--ground)', borderRadius: 12 }}>
      <div style={{ width: 72, height: 54, borderRadius: 8, overflow: 'hidden', flexShrink: 0, background: '#E5E1DA', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <img src={preview || `/img/${img.file}`} alt="" style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--ink)' }}>{img.label}</div>
        <div style={{ fontSize: 11, color: 'var(--muted)' }}>{img.size} — {img.tip}</div>
      </div>
      <input ref={ref} type="file" accept="image/*" hidden onChange={handle} />
      <button onClick={() => ref.current?.click()} style={{
        padding: '8px 16px', border: '2px dashed var(--rule)', borderRadius: 10,
        background: 'var(--white)', cursor: 'pointer', fontSize: 13, fontWeight: 600,
        color: 'var(--orange-ink)', fontFamily: 'var(--f-body)', flexShrink: 0,
      }}>Yuklash</button>
      {preview && <button onClick={() => { setPreview(null); onUpload(img.file, null); }} style={{
        padding: '8px 12px', border: '1px solid var(--rule)', borderRadius: 10,
        background: 'var(--white)', cursor: 'pointer', fontSize: 12, color: '#DC2626', fontFamily: 'var(--f-body)', flexShrink: 0,
      }}>Qaytarish</button>}
    </div>
  );
}

function TranslationField({ tKey, label, lang, uz, ru, en, onChange }: {
  tKey: string; label: string; lang: 'uz' | 'ru' | 'en'; uz: Dict; ru: Dict; en: Dict;
  onChange: (key: string, val: string) => void;
}) {
  const dict = lang === 'uz' ? uz : lang === 'ru' ? ru : en;
  const val = dict[tKey] || '';
  const isMissing = !val && lang !== 'uz';
  const uzRef = uz[tKey] || '';
  return (
    <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start', padding: '8px 0', borderBottom: '1px solid var(--ground)' }}>
      <div style={{ width: 170, flexShrink: 0, paddingTop: 10 }}>
        <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--ink)' }}>{label}</div>
        {lang !== 'uz' && uzRef && (
          <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 2, lineHeight: 1.4 }}>
            UZ: {uzRef.replace(/<[^>]+>/g, '').slice(0, 60)}{uzRef.length > 60 ? '…' : ''}
          </div>
        )}
      </div>
      <textarea value={val} onChange={e => onChange(tKey, e.target.value)}
        placeholder={isMissing ? (uzRef.replace(/<[^>]+>/g, '').slice(0, 80) || 'Tarjima kiriting…') : ''}
        rows={val.length > 100 ? 3 : val.length > 50 ? 2 : 1}
        style={{
          flex: 1, border: '1px solid var(--rule)', borderRadius: 8, padding: '8px 10px', fontSize: 14,
          fontFamily: 'var(--f-body)', background: isMissing ? '#FFF7ED' : 'var(--white)', resize: 'vertical', minHeight: 40,
        }}
      />
    </div>
  );
}

function CompanyMini({ co, onUpdate }: { co: Company; onUpdate: (id: string, field: string, val: string) => void }) {
  const [open, setOpen] = useState(false);
  return (
    <div style={{ background: 'var(--ground)', borderRadius: 12, overflow: 'hidden' }}>
      <button onClick={() => setOpen(!open)} style={{
        width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '10px 14px', border: 0, background: 'transparent', cursor: 'pointer',
        fontFamily: 'var(--f-body)', fontSize: 14, fontWeight: 600, color: 'var(--ink)', textAlign: 'left',
      }}>
        <span>{co.name}</span>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--muted)" strokeWidth="2"
          style={{ transform: open ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }}><path d="M6 9l6 6 6-6" /></svg>
      </button>
      {open && (
        <div style={{ padding: '0 14px 14px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
          <div className={s.field}><label>Website</label><input value={co.website || ''} onChange={e => onUpdate(co.id, 'website', e.target.value)} /></div>
          <div className={s.field}><label>Instagram</label><input value={co.instagram || ''} onChange={e => onUpdate(co.id, 'instagram', e.target.value)} /></div>
          <div className={s.field}><label>Email</label><input value={co.email || ''} onChange={e => onUpdate(co.id, 'email', e.target.value)} /></div>
          <div className={s.field}><label>Telefon</label><input value={co.phones.map(p => p.number).join(', ')} readOnly style={{ background: '#eee' }} /></div>
          <div className={s.field} style={{ gridColumn: '1/-1' }}><label>Tavsif</label><textarea value={co.description} onChange={e => onUpdate(co.id, 'description', e.target.value)} /></div>
        </div>
      )}
    </div>
  );
}

function ExcavatorCRUD({ excavators, onChange, onAdd, onRemove }: {
  excavators: Excavator[]; onChange: (list: Excavator[]) => void; onAdd: () => void; onRemove: (id: string) => void;
}) {
  const [editId, setEditId] = useState<string | null>(null);
  const imgRef = useRef<HTMLInputElement>(null);
  const update = (id: string, field: keyof Excavator, val: string) => {
    onChange(excavators.map(e => e.id === id ? { ...e, [field]: val } : e));
  };
  const handleImg = (id: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]; if (!f || !f.type.startsWith('image/')) return;
    const reader = new FileReader(); reader.onload = () => update(id, 'image', reader.result as string); reader.readAsDataURL(f);
  };
  const statusColors: Record<string, { bg: string; color: string; label: string }> = {
    active: { bg: '#DCFCE7', color: '#166534', label: 'Faol' },
    sold: { bg: '#FEE2E2', color: '#991B1B', label: 'Sotilgan' },
    reserved: { bg: '#FEF3C7', color: '#92400E', label: 'Band' },
  };

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
        <h4 style={{ fontSize: 13, fontWeight: 700, color: '#B45309', textTransform: 'uppercase', letterSpacing: '0.06em', margin: 0 }}>
          Ekskavatorlar ({excavators.length})
        </h4>
        <button onClick={onAdd} style={{
          padding: '6px 14px', border: '1px solid var(--rule)', borderRadius: 8,
          background: 'var(--white)', cursor: 'pointer', fontSize: 13, fontWeight: 600, color: '#B45309', fontFamily: 'var(--f-body)',
        }}>+ Yangi qo&apos;shish</button>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {excavators.map(exc => {
          const isEditing = editId === exc.id;
          const st = statusColors[exc.status] || statusColors.active;
          return (
            <div key={exc.id} style={{ background: 'var(--ground)', borderRadius: 14, overflow: 'hidden', border: isEditing ? '2px solid #B45309' : '1px solid var(--rule)' }}>
              <div onClick={() => setEditId(isEditing ? null : exc.id)} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px', cursor: 'pointer' }}>
                <div style={{ width: 56, height: 42, borderRadius: 8, overflow: 'hidden', flexShrink: 0, background: '#E5E1DA', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  {exc.image ? <img src={exc.image} alt="" style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} /> :
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#999" strokeWidth="1.5"><rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="8.5" cy="8.5" r="1.5" /><path d="M21 15l-5-5L5 21" /></svg>}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--ink)' }}>{exc.brand ? `${exc.brand} — ${exc.model}` : 'Yangi ekskavator'}</div>
                  <div style={{ fontSize: 12, color: 'var(--muted)' }}>{[exc.type, exc.year && `${exc.year} y.`, exc.hours && `${exc.hours} soat`].filter(Boolean).join(' · ') || 'Ma\'lumotlar kiritilmagan'}</div>
                </div>
                <span style={{ fontSize: 11, padding: '3px 10px', borderRadius: 999, background: st.bg, color: st.color, fontWeight: 700, flexShrink: 0 }}>{st.label}</span>
              </div>
              {isEditing && (
                <div style={{ padding: '0 16px 16px' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10, marginBottom: 12 }}>
                    <div className={s.field}><label>Brend</label>
                      <select value={exc.brand} onChange={e => update(exc.id, 'brand', e.target.value)} style={{ minHeight: 44, border: '1px solid var(--rule)', borderRadius: 10, background: 'var(--white)', padding: '0 12px', fontSize: 14, fontFamily: 'var(--f-body)' }}>
                        <option value="">Tanlang...</option><option>VOLVO</option><option>HYUNDAI</option><option>DOOSAN</option><option>CATERPILLAR</option><option>KOMATSU</option><option>HITACHI</option><option>JCB</option>
                      </select>
                    </div>
                    <div className={s.field}><label>Model</label><input value={exc.model} onChange={e => update(exc.id, 'model', e.target.value)} /></div>
                    <div className={s.field}><label>Tur</label><input value={exc.type} onChange={e => update(exc.id, 'type', e.target.value)} /></div>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: 10, marginBottom: 12 }}>
                    <div className={s.field}><label>Yil</label><input value={exc.year} onChange={e => update(exc.id, 'year', e.target.value)} /></div>
                    <div className={s.field}><label>Soat</label><input value={exc.hours} onChange={e => update(exc.id, 'hours', e.target.value)} /></div>
                    <div className={s.field}><label>Narx</label><input value={exc.price} onChange={e => update(exc.id, 'price', e.target.value)} /></div>
                    <div className={s.field}><label>Holat</label>
                      <select value={exc.status} onChange={e => update(exc.id, 'status', e.target.value as Excavator['status'])} style={{ minHeight: 44, border: '1px solid var(--rule)', borderRadius: 10, background: 'var(--white)', padding: '0 12px', fontSize: 14, fontFamily: 'var(--f-body)' }}>
                        <option value="active">Faol</option><option value="reserved">Band</option><option value="sold">Sotilgan</option>
                      </select>
                    </div>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: 10, marginBottom: 12 }}>
                    <div className={s.field}><label>Og&apos;irlik</label><input value={exc.weight} onChange={e => update(exc.id, 'weight', e.target.value)} /></div>
                    <div className={s.field}><label>Quvvat</label><input value={exc.power} onChange={e => update(exc.id, 'power', e.target.value)} /></div>
                    <div className={s.field}><label>Cho&apos;mich</label><input value={exc.bucket} onChange={e => update(exc.id, 'bucket', e.target.value)} /></div>
                    <div className={s.field}><label>Chuqurlik</label><input value={exc.depth} onChange={e => update(exc.id, 'depth', e.target.value)} /></div>
                  </div>
                  <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 12 }}>
                    <div style={{ width: 100, height: 70, borderRadius: 10, overflow: 'hidden', flexShrink: 0, background: '#E5E1DA', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      {exc.image && <img src={exc.image} alt="" style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />}
                    </div>
                    <div style={{ flex: 1 }}>
                      <input ref={imgRef} type="file" accept="image/*" hidden onChange={e => handleImg(exc.id, e)} />
                      <button onClick={() => imgRef.current?.click()} style={{ padding: '6px 14px', border: '2px dashed var(--rule)', borderRadius: 8, background: 'var(--white)', cursor: 'pointer', fontSize: 12, fontWeight: 600, color: 'var(--orange-ink)', fontFamily: 'var(--f-body)' }}>Rasm yuklash</button>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', paddingTop: 10, borderTop: '1px solid var(--rule)' }}>
                    <button onClick={() => onRemove(exc.id)} className={s.btnDanger} style={{ minHeight: 36, padding: '0 14px', fontSize: 13 }}>O&apos;chirish</button>
                    <button onClick={() => setEditId(null)} className={s.btnPrimary} style={{ minHeight: 36, padding: '0 18px', fontSize: 13 }}>Tayyor</button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
        {excavators.length === 0 && (
          <div style={{ textAlign: 'center', padding: '24px 16px', color: 'var(--muted)', fontSize: 14 }}>Hali ekskavator qo&apos;shilmagan.</div>
        )}
      </div>
    </div>
  );
}

export default function SectionsPage() {
  const [uz, setUz] = useState<Dict>({});
  const [ru, setRu] = useState<Dict>({});
  const [en, setEn] = useState<Dict>({});
  const [companies, setCompanies] = useState<Company[]>([]);
  const [excavators, setExcavators] = useState<Excavator[]>([]);
  const [lang, setLang] = useState<'uz' | 'ru' | 'en'>('uz');
  const [openSec, setOpenSec] = useState<string | null>('header');
  const [toast, setToast] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const [uzData, ruData, enData, cos, fleet] = await Promise.all([
          api.getTranslations('uz'), api.getTranslations('ru'), api.getTranslations('en'),
          api.getCompanies(), api.getFleet(),
        ]);
        setUz({ ...(uzJson as Dict), ...uzData });
        setRu({ ...(ruJson as Dict), ...ruData });
        setEn({ ...(enJson as Dict), ...enData });
        setCompanies(cos.map(mapCompanyFromApi));
        setExcavators(fleet.map(mapFleetFromApi));
      } catch {
        setUz(uzJson as Dict); setRu(ruJson as Dict); setEn(enJson as Dict);
      }
      setLoading(false);
    }
    load();
  }, []);

  const setDict = lang === 'uz' ? setUz : lang === 'ru' ? setRu : setEn;
  const onTextChange = useCallback((key: string, val: string) => { setDict(prev => ({ ...prev, [key]: val })); }, [setDict]);
  const onCompanyUpdate = useCallback((id: string, field: string, val: string) => {
    setCompanies(prev => prev.map(c => c.id === id ? { ...c, [field]: val } : c));
  }, []);
  const onImageUpload = useCallback((file: string, data: string | null) => {
    try {
      const saved = JSON.parse(localStorage.getItem('rt-cms-images') || '{}');
      if (data) { saved[file] = data; } else { delete saved[file]; }
      localStorage.setItem('rt-cms-images', JSON.stringify(saved));
    } catch {}
  }, []);

  const addExcavator = useCallback(async () => {
    try {
      const created = await api.createFleetItem({ brand: '', model: '', type: "G'ildirakli ekskavator" });
      setExcavators(prev => [...prev, mapFleetFromApi(created)]);
    } catch { setToast('Yaratishda xatolik'); }
  }, []);

  const removeExcavator = useCallback(async (id: string) => {
    try { await api.deleteFleetItem(id); setExcavators(prev => prev.filter(e => e.id !== id)); }
    catch { setToast("O'chirishda xatolik"); }
  }, []);

  const saveAll = useCallback(async () => {
    setSaving(true);
    try {
      const translations: { key: string; lang: string; value: string }[] = [];
      for (const [key, value] of Object.entries(uz)) { if (value) translations.push({ key, lang: 'uz', value }); }
      for (const [key, value] of Object.entries(ru)) { if (value) translations.push({ key, lang: 'ru', value }); }
      for (const [key, value] of Object.entries(en)) { if (value) translations.push({ key, lang: 'en', value }); }
      await Promise.all([
        api.bulkUpsertTranslations(translations),
        ...companies.map(co => api.updateCompany(co.id, mapCompanyToApi(co))),
        ...excavators.map(exc => api.updateFleetItem(exc.id, mapFleetToApi(exc))),
      ]);
      setToast('Barcha o\'zgarishlar saqlandi!');
    } catch { setToast('Saqlashda xatolik'); }
    setSaving(false);
  }, [uz, ru, en, companies, excavators]);

  const currentDict = lang === 'uz' ? uz : lang === 'ru' ? ru : en;
  const missingCount = useMemo(() => {
    if (lang === 'uz') return 0;
    const dict = lang === 'ru' ? ru : en;
    return SECTIONS.reduce((sum, sec) => sum + sec.texts.filter(t => !dict[t.key]).length, 0);
  }, [lang, ru, en]);

  if (loading) return <AdminShell title="Sayt bo'limlari"><p>Yuklanmoqda...</p></AdminShell>;

  return (
    <AdminShell title="Sayt bo'limlari">
      <div style={{
        display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center', justifyContent: 'space-between',
        marginBottom: 20, position: 'sticky', top: 56, zIndex: 30,
        background: 'rgba(246,241,232,0.95)', backdropFilter: 'blur(8px)', padding: '12px 0', borderBottom: '1px solid var(--rule)',
      }}>
        <div style={{ display: 'flex', gap: 4, background: 'var(--navy-3)', borderRadius: 999, padding: 3 }}>
          {(['uz', 'ru', 'en'] as const).map(l => (
            <button key={l} onClick={() => setLang(l)} style={{
              minWidth: 72, minHeight: 38, border: 0, borderRadius: 999, cursor: 'pointer',
              fontSize: 14, fontWeight: 600, fontFamily: 'var(--f-body)',
              background: lang === l ? 'var(--orange)' : 'transparent',
              color: lang === l ? 'var(--navy-3)' : 'var(--on-navy-muted)',
            }}>{l.toUpperCase()}</button>
          ))}
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          {missingCount > 0 && (
            <span style={{ fontSize: 12, padding: '4px 12px', borderRadius: 999, background: '#FEF3C7', color: '#92400E', fontWeight: 600 }}>
              {missingCount} ta tarjima yetmaydi
            </span>
          )}
          <button className={s.btnPrimary} onClick={saveAll} style={{ minHeight: 44 }} disabled={saving}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M19 21H5a2 2 0 01-2-2V5a2 2 0 012-2h11l5 5v11a2 2 0 01-2 2z"/><path d="M17 21v-8H7v8M7 3v5h8"/></svg>
            {saving ? 'Saqlanmoqda...' : 'Barchasini saqlash'}
          </button>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {SECTIONS.map(sec => {
          const isOpen = openSec === sec.id;
          const secMissing = lang !== 'uz' ? sec.texts.filter(t => !currentDict[t.key]).length : 0;
          const sectionCompanies = sec.companies
            ? companies.filter(c => {
                const slug = c.name.toLowerCase().replace(/\s+/g, '');
                return sec.companies!.some(s => slug.includes(s.replace(/\s+/g, '')) || c.id === s);
              })
            : [];

          return (
            <div key={sec.id} style={{
              background: 'var(--white)', borderRadius: 16, border: `2px solid ${isOpen ? sec.color : 'var(--rule)'}`,
              overflow: 'hidden', transition: 'border-color 0.2s',
            }}>
              <button onClick={() => setOpenSec(isOpen ? null : sec.id)} style={{
                width: '100%', display: 'flex', alignItems: 'center', gap: 12,
                padding: '16px 20px', border: 0, background: isOpen ? sec.color + '08' : 'transparent',
                cursor: 'pointer', fontFamily: 'var(--f-body)', textAlign: 'left',
              }}>
                <span style={{
                  width: 38, height: 38, borderRadius: 10, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 14, fontWeight: 800, fontFamily: 'var(--f-display)', background: sec.color + '18', color: sec.color,
                }}>{sec.num}</span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--ink)' }}>{sec.title}</div>
                  {!isOpen && <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 2 }}>{sec.desc}</div>}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
                  {sec.images.length > 0 && <span style={{ fontSize: 11, padding: '3px 8px', borderRadius: 999, background: 'var(--ground)', color: 'var(--muted)' }}>{sec.images.length} rasm</span>}
                  {sec.texts.length > 0 && <span style={{ fontSize: 11, padding: '3px 8px', borderRadius: 999, background: 'var(--ground)', color: 'var(--muted)' }}>{sec.texts.length} matn</span>}
                  {secMissing > 0 && <span style={{ fontSize: 11, padding: '3px 8px', borderRadius: 999, background: '#FEF3C7', color: '#92400E', fontWeight: 700 }}>{secMissing}</span>}
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--muted)" strokeWidth="2.5"
                    style={{ transform: isOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }}><path d="M6 9l6 6 6-6" /></svg>
                </div>
              </button>

              {isOpen && (
                <div style={{ padding: '0 20px 24px' }}>
                  <p style={{ fontSize: 13, color: 'var(--muted)', margin: '0 0 16px', lineHeight: 1.5 }}>{sec.desc}</p>

                  {sec.images.length > 0 && (
                    <div style={{ marginBottom: 24 }}>
                      <h4 style={{ fontSize: 13, fontWeight: 700, color: sec.color, textTransform: 'uppercase', letterSpacing: '0.06em', margin: '0 0 10px' }}>
                        Rasmlar ({sec.images.length})
                      </h4>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                        {sec.images.map(img => <ImageUploadCard key={img.file} img={img} onUpload={onImageUpload} />)}
                      </div>
                    </div>
                  )}

                  {sec.texts.length > 0 && (
                    <div style={{ marginBottom: sectionCompanies.length > 0 || sec.id === 'fleet' ? 24 : 0 }}>
                      <h4 style={{ fontSize: 13, fontWeight: 700, color: sec.color, textTransform: 'uppercase', letterSpacing: '0.06em', margin: '0 0 10px' }}>
                        Matnlar — {lang.toUpperCase()} ({sec.texts.length})
                      </h4>
                      <div style={{ background: 'var(--ground)', borderRadius: 12, padding: '4px 14px' }}>
                        {sec.texts.map(t => <TranslationField key={t.key} tKey={t.key} label={t.label} lang={lang} uz={uz} ru={ru} en={en} onChange={onTextChange} />)}
                      </div>
                    </div>
                  )}

                  {sec.id === 'fleet' && (
                    <div style={{ marginBottom: sectionCompanies.length > 0 ? 24 : 0 }}>
                      <ExcavatorCRUD excavators={excavators} onChange={setExcavators} onAdd={addExcavator} onRemove={removeExcavator} />
                    </div>
                  )}

                  {sectionCompanies.length > 0 && (
                    <div>
                      <h4 style={{ fontSize: 13, fontWeight: 700, color: sec.color, textTransform: 'uppercase', letterSpacing: '0.06em', margin: '0 0 10px' }}>
                        Kompaniya ma&apos;lumotlari ({sectionCompanies.length})
                      </h4>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                        {sectionCompanies.map(co => <CompanyMini key={co.id} co={co} onUpdate={onCompanyUpdate} />)}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {toast && <Toast msg={toast} onDone={() => setToast('')} />}
    </AdminShell>
  );
}
