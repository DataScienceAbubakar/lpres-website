import { useState } from 'react';
import { adminAPI } from '../../api/client';
import AdminSidebar from '../../components/admin/AdminSidebar';
import './Admin.css';

const MIN_LENGTH = 10; // keep in step with backend/auth.py
const EMPTY = { current: '', next: '', confirm: '' };
const FIELDS = [
  { key: 'current', label: 'Current password', autoComplete: 'current-password' },
  { key: 'next', label: `New password (at least ${MIN_LENGTH} characters)`, autoComplete: 'new-password' },
  { key: 'confirm', label: 'Repeat new password', autoComplete: 'new-password' },
];

export default function ChangePassword() {
  const [form, setForm] = useState(EMPTY);
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null); // { ok, text }

  const submit = async (e) => {
    e.preventDefault();
    if (form.next !== form.confirm) {
      setResult({ ok: false, text: 'The two new passwords do not match.' });
      return;
    }
    setBusy(true);
    setResult(null);
    try {
      const res = await adminAPI.changePassword(form.current, form.next);
      localStorage.setItem('lpres_admin_token', res.data.access_token);
      setForm(EMPTY);
      setResult({ ok: true, text: 'Password changed. Other signed-in sessions have been signed out.' });
    } catch (err) {
      const detail = err.response?.data?.detail;
      setResult({ ok: false, text: typeof detail === 'string' ? detail : 'Could not change the password.' });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="admin-layout">
      <AdminSidebar />
      <main className="admin-main">
        <div className="admin-main__header">
          <div>
            <h1 className="admin-main__title">Change Password</h1>
          </div>
        </div>

        <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 16, maxWidth: 420 }}>
          {FIELDS.map((f) => (
            <div className="admin-field" key={f.key}>
              <label htmlFor={f.key}>{f.label}</label>
              <input id={f.key} type={show ? 'text' : 'password'} required autoComplete={f.autoComplete}
                minLength={f.key === 'current' ? undefined : MIN_LENGTH}
                value={form[f.key]} onChange={(e) => setForm({ ...form, [f.key]: e.target.value })} />
            </div>
          ))}
          <label style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <input type="checkbox" checked={show} onChange={(e) => setShow(e.target.checked)} /> Show passwords
          </label>
          {result && (
            <p role={result.ok ? 'status' : 'alert'} style={{ color: result.ok ? '#16a34a' : '#dc2626' }}>{result.text}</p>
          )}
          <button type="submit" className="btn btn-primary" disabled={busy} style={{ justifyContent: 'center' }}>
            {busy ? 'Saving…' : 'Change password'}
          </button>
        </form>
      </main>
    </div>
  );
}
