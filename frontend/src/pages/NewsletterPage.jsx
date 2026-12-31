import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Download, Maximize2, BookOpen } from 'lucide-react';
import NewsletterSubscribe from '../components/sections/NewsletterSubscribe';
import { NEWSLETTERS } from '../data/newsletters';
import { useSeo } from '../hooks/useSeo';
import './NewsletterPage.css';

export default function NewsletterPage() {
  useSeo({
    title: 'Newsletter | LPRES Kwara State',
    description: 'Read the Kwara L-PRES Newsletter and subscribe for project updates.',
  });

  const [slug, setSlug] = useState(NEWSLETTERS[0].slug);
  const [page, setPage] = useState(1);
  const readerRef = useRef(null);
  const edition = NEWSLETTERS.find((n) => n.slug === slug);
  const base = `/newsletter/${edition.slug}`;
  const src = (n) => `${base}/page-${String(n).padStart(2, '0')}.jpg`;

  const go = (n) => setPage(Math.min(Math.max(n, 1), edition.pages));
  const open = (n) => {
    go(n);
    readerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // Arrow keys turn pages while the reader has focus.
  const onKeyDown = (e) => {
    if (e.target.tagName === 'SELECT') return;
    if (e.key === 'ArrowRight') go(page + 1);
    if (e.key === 'ArrowLeft') go(page - 1);
  };

  // Fetch the next page ahead of time.
  useEffect(() => {
    if (page < edition.pages) new Image().src = src(page + 1);
  });

  return (
    <div className="nl-page">
      <div className="nl-page__banner">
        <div className="container nl-page__hero">
          <img className="nl-page__cover" src={`${base}/cover.jpg`} alt={`Cover of ${edition.title}`} />
          <div>
            <span className="section-label">{edition.label} · {edition.date}</span>
            <h1 className="nl-page__title">{edition.title}</h1>
            <p className="nl-page__summary">{edition.summary}</p>
            <ul className="nl-page__stats">
              {edition.highlights.map((h) => (
                <li key={h.label}><strong>{h.value}</strong><span>{h.label}</span></li>
              ))}
            </ul>
            <div className="nl-page__actions">
              <button className="btn btn-primary" onClick={() => open(1)}>
                <BookOpen size={16} /> Read online
              </button>
              <a className="btn nl-page__download" href={`${base}/${edition.pdf}`} download>
                <Download size={16} /> Download PDF ({edition.pdfSize})
              </a>
              <a className="nl-page__jump" href="#subscribe">Subscribe for updates</a>
            </div>
          </div>
        </div>
      </div>

      {NEWSLETTERS.length > 1 && (
        <div className="container nl-page__editions">
          {NEWSLETTERS.map((n) => (
            <button key={n.slug} className={`nl-page__edition ${n.slug === slug ? 'is-active' : ''}`}
              onClick={() => { setSlug(n.slug); setPage(1); }}>
              {n.label} · {n.date}
            </button>
          ))}
        </div>
      )}

      <div className="container nl-page__body">
        <aside className="nl-page__toc">
          <h2>In this edition</h2>
          <ul>
            {edition.contents.map((c) => (
              <li key={c.title}>
                <button className={page === c.page ? 'is-active' : ''} onClick={() => open(c.page)}>
                  {c.title}
                </button>
              </li>
            ))}
          </ul>
        </aside>

        <div className="nl-reader" ref={readerRef} tabIndex={0} onKeyDown={onKeyDown} aria-label="Newsletter reader">
          <div className="nl-reader__bar">
            <button onClick={() => go(page - 1)} disabled={page === 1} aria-label="Previous page">
              <ChevronLeft size={18} />
            </button>
            <label>
              Page{' '}
              <select value={page} onChange={(e) => go(Number(e.target.value))}>
                {Array.from({ length: edition.pages }, (_, i) => <option key={i} value={i + 1}>{i + 1}</option>)}
              </select>{' '}
              of {edition.pages}
            </label>
            <button onClick={() => go(page + 1)} disabled={page === edition.pages} aria-label="Next page">
              <ChevronRight size={18} />
            </button>
            <a href={src(page)} target="_blank" rel="noreferrer" aria-label="Open this page full size" title="Open full size">
              <Maximize2 size={16} />
            </a>
          </div>
          <img className="nl-reader__page" src={src(page)} alt={`${edition.title}, page ${page}`} />
        </div>
      </div>

      <NewsletterSubscribe showCover={false} />
    </div>
  );
}
