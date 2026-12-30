import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Download, Trash2, ArrowLeft, Mail } from 'lucide-react';
import toast from 'react-hot-toast';
import { newsletterAPI } from '../../api/client';
import './Admin.css';

// Quote every cell, and stop spreadsheets from running cells as formulas.
const cell = (v) => {
  const s = String(v ?? '');
  return `"${(/^[=+\-@\t\r]/.test(s) ? `'${s}` : s).replace(/"/g, '""')}"`;
};

export default function SubscribersManager() {
  const [subs, setSubs] = useState([]);
  const [status, setStatus] = useState('loading');

  const load = () => {
    newsletterAPI.adminList()
      .then((res) => {
        if (!Array.isArray(res.data)) throw new Error('unexpected response');
        setSubs(res.data);
        setStatus('ready');
      })
      .catch(() => setStatus('error'));
  };

  useEffect(load, []);

  const active = subs.filter((s) => s.is_active);

  const exportCsv = () => {
    const rows = [
      ['Email', 'Name', 'Subscribed', 'Unsubscribe link'],
      ...active.map((s) => [
        s.email, s.name, s.created_at,
        `${window.location.origin}/newsletter/unsubscribe?token=${s.token}`,
      ]),
    ];
    const url = URL.createObjectURL(new Blob([rows.map((r) => r.map(cell).join(',')).join('\r\n')], { type: 'text/csv' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'lpres-newsletter-subscribers.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const remove = async (s) => {
    if (!window.confirm(`Permanently delete ${s.email}?`)) return;
    try {
      await newsletterAPI.delete(s.id);
      load();
    } catch {
      toast.error('Could not delete the subscriber');
    }
  };

  return (
    <div className="admin-layout">
      <main className="admin-main" style={{ marginLeft: 0 }}>
        <div className="admin-main__header">
          <div>
            <Link to="/admin/dashboard" style={{ display: 'inline-flex', gap: 6, alignItems: 'center' }}>
              <ArrowLeft size={14} /> Dashboard
            </Link>
            <h1 className="admin-main__title">Newsletter Subscribers</h1>
            <p className="admin-main__sub">{active.length} active, {subs.length - active.length} unsubscribed</p>
          </div>
          <button className="btn btn-primary" onClick={exportCsv} disabled={!active.length}>
            <Download size={16} /> Export active (CSV)
          </button>
        </div>

        <div className="admin-table-wrap">
          {status === 'loading' ? (
            <div className="admin-loading">Loading subscribers...</div>
          ) : status === 'error' ? (
            <div className="admin-empty"><p>Could not load subscribers.</p></div>
          ) : subs.length === 0 ? (
            <div className="admin-empty"><Mail size={40} /><p>No subscribers yet.</p></div>
          ) : (
            <table className="admin-table">
              <thead>
                <tr><th>Email</th><th>Name</th><th>Subscribed</th><th>Status</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {subs.map((s) => (
                  <tr key={s.id}>
                    <td className="admin-table__title">{s.email}</td>
                    <td>{s.name || '—'}</td>
                    <td className="admin-table__date">{new Date(s.created_at).toLocaleDateString('en-NG')}</td>
                    <td>
                      <span className={`admin-table__status ${s.is_active ? 'published' : 'draft'}`}>
                        {s.is_active ? 'Active' : 'Unsubscribed'}
                      </span>
                    </td>
                    <td>
                      <button className="admin-action-btn admin-action-btn--danger" title="Delete" onClick={() => remove(s)}>
                        <Trash2 size={15} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </main>
    </div>
  );
}
