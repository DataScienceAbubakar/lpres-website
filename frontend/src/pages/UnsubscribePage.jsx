import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { newsletterAPI } from '../api/client';
import './NewsletterPage.css';

export default function UnsubscribePage() {
  const [params] = useSearchParams();
  const token = params.get('token');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  // A button, not automatic: mail scanners open links and would unsubscribe people.
  const confirm = async () => {
    setBusy(true);
    try {
      const res = await newsletterAPI.unsubscribe(token);
      if (!res.data?.message) throw new Error('unexpected response');
      setMessage(res.data.message);
      setDone(true);
    } catch (err) {
      setMessage(err.response?.data?.detail || 'Something went wrong. Please try again later.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="nl-page">
      <div className="nl-page__banner">
        <div className="container">
          <h1 className="nl-page__title">Unsubscribe</h1>
          <p className="nl-page__summary">
            {token
              ? 'Stop receiving the Kwara L-PRES Newsletter.'
              : 'Use the unsubscribe link you were sent, or contact us and we will remove you.'}
          </p>
          <div className="nl-page__actions" style={{ marginTop: 24 }}>
            {token && !done && (
              <button className="btn btn-primary" onClick={confirm} disabled={busy}>
                {busy ? 'Please wait…' : 'Unsubscribe me'}
              </button>
            )}
            <Link className="nl-page__jump" to={token ? '/' : '/contact'}>{token ? 'Back to home' : 'Contact us'}</Link>
          </div>
          {message && <p className="nl-page__summary" role="status" style={{ marginTop: 16 }}>{message}</p>}
        </div>
      </div>
    </div>
  );
}
