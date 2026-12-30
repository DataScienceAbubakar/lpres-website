import './PartnerStrip.css';

const FUNDERS = [
  {
    slug: 'world-bank',
    abbr: 'WB',
    name: 'World Bank Group',
    role: 'Lead Financier',
    color: '#1a56a0',
  },
  {
    slug: 'kwara-state',
    abbr: 'KSG',
    name: 'Kwara State Government',
    role: 'Lead Implementing Partner',
    color: '#2e5e35',
  },
  {
    slug: 'fmld',
    abbr: 'FMLD',
    name: 'Federal Ministry of Livestock Development',
    role: 'National Oversight',
    color: '#c49a3e',
  },
];

function FunderLogo({ f }) {
  const handleImgError = (e) => {
    e.currentTarget.style.display = 'none';
    const fallback = e.currentTarget.nextElementSibling;
    if (fallback) fallback.style.display = 'flex';
  };

  return (
    <div className="funders__logo-card" title={f.name}>
      <div className="funders__logo-mark">
        <img
          src={`/partners/${f.slug}.png`}
          alt={f.name}
          className="funders__logo-img"
          onError={handleImgError}
        />
        <div className="funders__logo-fallback" style={{ background: f.color }} aria-hidden="true">
          {f.abbr}
        </div>
      </div>
      <div className="funders__logo-text">
        <span className="funders__logo-name">{f.name}</span>
        <span className="funders__logo-role">{f.role}</span>
      </div>
    </div>
  );
}

export default function PartnerStrip() {
  return (
    <div className="funders">
      <div className="container funders__inner">
        <span className="funders__label">Funded &amp; Supported By</span>
        <div className="funders__logos">
          {FUNDERS.map((f) => (
            <FunderLogo key={f.slug} f={f} />
          ))}
        </div>
      </div>
    </div>
  );
}
