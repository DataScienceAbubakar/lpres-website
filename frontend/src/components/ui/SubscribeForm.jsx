import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Send, CheckCircle } from 'lucide-react';
import { newsletterAPI } from '../../api/client';
import './SubscribeForm.css';

export default function SubscribeForm({ compact = false }) {
  const [form, setForm] = useState({ name: '', email: '', consent: false, website: '' });
  const [status, setStatus] = useState('idle'); // idle | sending | done
  const [message, setMessage] = useState('');

  const set = (key) => (e) =>
    setForm({ ...form, [key]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setStatus('sending');
    setMessage('');
    try {
      const res = await newsletterAPI.subscribe(form);
      // A static host can answer 200 with the SPA page, so check for the real reply.
      if (!res.data?.message) throw new Error('unexpected response');
      setMessage(res.data.message);
      setStatus('done');
    } catch (err) {
      setMessage(err.response?.data?.detail || 'We could not subscribe you. Please try again later.');
      setStatus('idle');
    }
  };

  if (status === 'done') {
    return (
      <p className="subscribe-form__done" role="status">
        <CheckCircle size={18} /> {message}
      </p>
    );
  }

  return (
    <form className={`subscribe-form ${compact ? 'subscribe-form--compact' : ''}`} onSubmit={submit}>
      <div className="subscribe-form__fields">
        {!compact && (
          <input type="text" value={form.name} onChange={set('name')} placeholder="Full name (optional)"
            aria-label="Full name" autoComplete="name" maxLength={100} />
        )}
        <input type="email" required value={form.email} onChange={set('email')} placeholder="Email address"
          aria-label="Email address" autoComplete="email" maxLength={200} />
        <button type="submit" className="btn btn-primary" disabled={status === 'sending'}>
          {status === 'sending' ? 'Subscribing…' : 'Subscribe'} <Send size={15} />
        </button>
      </div>
      <input type="text" className="subscribe-form__trap" value={form.website} onChange={set('website')}
        tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <label className="subscribe-form__consent">
        <input type="checkbox" required checked={form.consent} onChange={set('consent')} />
        <span>
          I agree that Kwara L-PRES may store my details and email me its newsletter. I can unsubscribe at any time.
          {!compact && <> Questions? <Link to="/contact">Contact us</Link>.</>}
        </span>
      </label>
      {message && <p className="subscribe-form__error" role="alert">{message}</p>}
    </form>
  );
}
