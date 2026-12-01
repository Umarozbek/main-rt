'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { checkAuth } from './adminData';
import { api, setToken } from './api';
import s from './admin.module.css';

export default function AdminLogin() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    if (checkAuth()) router.replace('/admin/dashboard');
  }, [router]);

  if (!mounted) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { access_token } = await api.login(email, password);
      setToken(access_token);
      router.replace('/admin/dashboard');
    } catch (err: any) {
      setError(err.message || 'Login yoki parol noto\'g\'ri');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={s.loginWrap}>
      <div className={s.loginCard}>
        <div className={s.loginLogo}>
          <img src="/img/rt-logo.png" alt="RT Holdings" />
        </div>
        <h1 className={s.loginTitle}>Admin Panel</h1>
        <p className={s.loginSub}>RT Holdings CMS — Boshqaruv paneli</p>
        <form className={s.loginForm} onSubmit={handleSubmit}>
          <div className={s.field}>
            <label>Email</label>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="admin@rtholdings.uz"
              autoComplete="username"
            />
          </div>
          <div className={s.field}>
            <label>Parol</label>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="••••••••"
              autoComplete="current-password"
            />
          </div>
          {error && <p className={s.loginError}>{error}</p>}
          <button type="submit" className={s.loginBtn} disabled={loading}>
            {loading ? 'Kirish...' : 'Kirish'}
          </button>
        </form>
      </div>
    </div>
  );
}
