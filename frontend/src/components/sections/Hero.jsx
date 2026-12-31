import { useState, useRef, useEffect, useCallback } from 'react';
import { Play, Maximize2, Minimize2, ChevronLeft, ChevronRight, ExternalLink, X, Users, Syringe, MapPin, ListChecks, ClipboardCheck, Truck, Handshake, Globe, Beef, Milk, Rabbit, PawPrint } from 'lucide-react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Link } from 'react-router-dom';
import { galleryAPI } from '../../api/client';
import { SURVEY_MAPS } from '../../data/surveyMaps';
import './Hero.css';

const API_BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:8000';

/* Uploaded gallery files (/api/gallery/uploads/...) need API_BASE prefixed;
   bundled frontend assets (e.g. /hero-bg.jpg) are served as-is in every env. */
function resolveMediaUrl(url) {
  if (!url) return null;
  if (url.startsWith('http')) return url;
  if (url.startsWith('/api/')) return `${API_BASE}${url}`;
  return url;
}

/* ─── Inline SVG icons ───────────────────────────────────────── */
const SocialIcons = {
  Facebook: () => (
    <svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor">
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>
    </svg>
  ),
  Twitter: () => (
    <svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
    </svg>
  ),
  Instagram: () => (
    <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5"/>
      <circle cx="12" cy="12" r="4"/>
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/>
    </svg>
  ),
  LinkedIn: () => (
    <svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor">
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6zM2 9h4v12H2z"/>
      <circle cx="4" cy="4" r="2"/>
    </svg>
  ),
  YouTube: () => (
    <svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor">
      <path d="M22.54 6.42a2.78 2.78 0 0 0-1.95-1.96C18.88 4 12 4 12 4s-6.88 0-8.59.46A2.78 2.78 0 0 0 1.46 6.42 29 29 0 0 0 1 12a29 29 0 0 0 .46 5.58 2.78 2.78 0 0 0 1.95 1.96C5.12 20 12 20 12 20s6.88 0 8.59-.46a2.78 2.78 0 0 0 1.95-1.96A29 29 0 0 0 23 12a29 29 0 0 0-.46-5.58z"/>
      <polygon points="9.75 15.02 15.5 12 9.75 8.98 9.75 15.02" fill="white"/>
    </svg>
  ),
};

const VideoIcon = () => (
  <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polygon points="23 7 16 12 23 17 23 7"/>
    <rect x="1" y="5" width="15" height="14" rx="2" ry="2"/>
  </svg>
);

const CameraIcon = () => (
  <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/>
    <circle cx="12" cy="13" r="4"/>
  </svg>
);

const MapPinIcon = () => (
  <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
    <circle cx="12" cy="10" r="3"/>
  </svg>
);

/* ─── Photo carousel slides ──────────────────────────────────────
   Sourced from the gallery's "Hero" category (see admin → Gallery).
   This default is shown instantly and while the API call is in
   flight, so the hero background is never blank on first paint. */
const DEFAULT_PHOTO = {
  type: 'photo',
  src: '/hero-bg.jpg',
  title: 'Kwara State Livestock Landscape',
  desc: 'Expansive grazing lands across Kwara State where L-PRES interventions are transforming livestock productivity.',
};

/* Second "Happening Now" slide — an animated graphic rather than a
   photo, always shown after whatever real photos load from the
   gallery. L-PRES as the link between livestock farmers and buyers. */
const MARKET_STEPS = [
  { Icon: ListChecks,     label: 'Presentation' },
  { Icon: ClipboardCheck, label: 'Inspection & Quote' },
  { Icon: Truck,          label: 'Logistics & Haulage' },
  { Icon: Handshake,      label: 'Settlement & Delivery' },
];

const MARKETPLACE_SLIDE = {
  type: 'graphic',
  title: 'L-PRES Marketplace',
  desc: 'Connecting livestock farmers, cattle (beef & dairy), sheep, and goats, directly to buyers around the world: from presenting available stock, through inspection and quoting, logistics and haulage, to settlement and delivery.',
};

/* Third "Happening Now" slide — the Priority Value Chains, animated
   the same way as the dedicated section further down the page (same
   herd-to-output flow, same per-chain colours and icons), so the two
   read as one consistent idea rather than two different diagrams. */
const HERO_VALUE_CHAINS = [
  { id: 'beef',  Icon: Beef,     color: '#c49a3e', node: { x: 920, y: 46 },  label: 'Beef' },
  { id: 'milk',  Icon: Milk,     color: '#0891b2', node: { x: 920, y: 155 }, label: 'Milk' },
  { id: 'sheep', Icon: Rabbit,   color: '#7c3aed', node: { x: 920, y: 264 }, label: 'Sheep' },
  { id: 'goat',  Icon: PawPrint, color: '#16a34a', node: { x: 920, y: 354 }, label: 'Goats' },
];

const VALUE_CHAIN_SLIDE = {
  type: 'valuechain',
  title: 'Priority Value Chains',
  desc: 'Kwara L-PRES follows livestock from herd to market across four priority chains — cattle (beef & dairy), sheep, and goats — strengthening productivity, animal health, and market access at every stage.',
};

/* ─── Map feature type → marker colour ──────────────────────── */
const FEATURE_COLORS = {
  'FULANI SETTLEMENT':        '#f59e0b',
  'STREAM':                   '#3b82f6',
  'GRAZING AREA':             '#22c55e',
  'SCHOOL':                   '#a855f7',
  'PRIMARY HEALTH CARE CENTRE': '#ef4444',
  'POND':                     '#06b6d4',
  'BIG FARM LAND':            '#84cc16',
  'SPECIALIST HOSPITAL':      '#dc2626',
  'HEALTH CENTER':            '#ec4899',
  'WATER POINT':              '#22d3ee',
  'CATTLE MARKET':            '#d97706',
  'LIVESTOCK MARKET':         '#f97316',
  'CROSSING POINT':           '#eab308',
};

/* ─── Documentary panel (YouTube embed) ─────────────────────── */
function VideoPanel() {
  return (
    <iframe
      className="hero__gallery-video"
      src="https://www.youtube.com/embed/J3_FDGXfuGY?autoplay=1&mute=1&loop=1&playlist=J3_FDGXfuGY&rel=0&modestbranding=1&controls=1"
      title="L-PRES Documentary"
      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
      allowFullScreen
    />
  );
}

/* ─── Marketplace workflow — animated graphic slide ───────────────
   Real people at both ends (farmer and buyer), not product icons,
   so it reads as humans doing business rather than an abstract
   process diagram. The four-stage pipeline pulses in sequence to
   show the process moving; the full explanation lives in this
   slide's caption text (same caption slot every slide uses), so
   the story holds up even where the fine graphic detail is hidden
   on small screens. ────────────────────────────────────────────── */
function MarketplaceWorkflow() {
  return (
    <div className="hero__market">
      <svg className="hero__market-svg" viewBox="0 0 1000 400" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <path id="market-path-1" d="M 400 212 C 470 198, 530 182, 578 176" fill="none" />
          <path id="market-path-2" d="M 752 182 C 810 192, 860 208, 905 228" fill="none" />
        </defs>
        <use href="#market-path-1" className="hero__market-line" />
        <use href="#market-path-2" className="hero__market-line" />
        <circle r="4.5" className="hero__market-dot">
          <animateMotion dur="3s" repeatCount="indefinite"><mpath href="#market-path-1" /></animateMotion>
        </circle>
        <circle r="4.5" className="hero__market-dot">
          <animateMotion dur="3s" begin="1.5s" repeatCount="indefinite"><mpath href="#market-path-2" /></animateMotion>
        </circle>
      </svg>

      {/* Farmers — a real person, not a product icon */}
      <div className="hero__market-node" style={{ left: '40%', top: '53%' }}>
        <div className="hero__market-avatar">
          <Users size={18} />
        </div>
        <span>Livestock Farmers</span>
        <small>Cattle (Meat &amp; Milk) · Sheep · Goats</small>
      </div>

      {/* L-PRES Marketplace — the intermediary, with its 4-stage process */}
      <div className="hero__market-hub" style={{ left: '66.5%', top: '44%' }}>
        <span className="hero__market-hub-label">L-PRES Marketplace</span>
        <div className="hero__market-steps">
          {MARKET_STEPS.map((s, i) => (
            <div key={s.label} className="hero__market-step" style={{ animationDelay: `${i * 0.9}s` }}>
              <s.Icon size={13} />
            </div>
          ))}
        </div>
        <div className="hero__market-steps-labels">
          {MARKET_STEPS.map((s) => <span key={s.label}>{s.label}</span>)}
        </div>
      </div>

      {/* Buyers — also a real person, with a small globe accent for reach */}
      <div className="hero__market-node" style={{ left: '91%', top: '59%' }}>
        <div className="hero__market-avatar hero__market-avatar--buyer">
          <Users size={18} />
          <span className="hero__market-globe-badge"><Globe size={10} /></span>
        </div>
        <span>Global Buyers</span>
      </div>
    </div>
  );
}

/* Same hub-and-spoke coordinate space (1000×400) and elbow-bezier curve
   the dedicated Value Chains section uses (see ValueChains.jsx flowPath),
   so the motion language matches across the site. */
function vcFlowPath(hub, node) {
  const midX = hub.x + (node.x - hub.x) * 0.55;
  return `M ${hub.x} ${hub.y} C ${midX} ${hub.y}, ${midX} ${node.y}, ${node.x} ${node.y}`;
}

function ValueChainFlow() {
  const hub = { x: 380, y: 200 };

  return (
    <div className="hero__vc">
      <svg className="hero__vc-svg" viewBox="0 0 1000 400" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          {HERO_VALUE_CHAINS.map((c) => (
            <path key={c.id} id={`hero-vc-${c.id}`} d={vcFlowPath(hub, c.node)} fill="none" />
          ))}
        </defs>

        {HERO_VALUE_CHAINS.map((c) => (
          <use key={c.id} href={`#hero-vc-${c.id}`} className="hero__vc-line" stroke={c.color} />
        ))}

        {HERO_VALUE_CHAINS.map((c, i) => (
          <circle key={c.id} r="3.5" fill={c.color} style={{ color: c.color }} className="hero__vc-dot">
            <animateMotion dur={`${3.4 + i * 0.6}s`} begin={`${i * 0.7}s`} repeatCount="indefinite">
              <mpath href={`#hero-vc-${c.id}`} />
            </animateMotion>
          </circle>
        ))}
      </svg>

      {/* Herd — the shared source for every chain */}
      <div className="hero__market-node" style={{ left: '38%', top: '50%' }}>
        <div className="hero__market-avatar">
          <Users size={18} />
        </div>
        <span>Herd</span>
        <small>Cattle · Sheep · Goats</small>
      </div>

      {/* One node per priority value chain */}
      {HERO_VALUE_CHAINS.map((c) => (
        <div
          key={c.id}
          className="hero__vc-node"
          style={{ left: `${(c.node.x / 1000) * 100}%`, top: `${(c.node.y / 400) * 100}%`, '--vc': c.color }}
        >
          <c.Icon size={15} />
          <span>{c.label}</span>
        </div>
      ))}
    </div>
  );
}

/* ─── Photo carousel panel ───────────────────────────────────── */
/* Slides (and which one is active) now live in Hero(), which also needs
   to know the active slide's type — to show the floating stat chips only
   over real photos, and to drive slideshow auto-advance. This mirrors the
   same controlled-component pattern MapModalPanel already uses. */
function PhotoPanel({ slides, idx, setIdx }) {
  const total = slides.length;
  const prev = () => setIdx(i => (i - 1 + total) % total);
  const next = () => setIdx(i => (i + 1) % total);
  const photo = slides[idx] || slides[0];

  return (
    <div className="hero__photo-carousel">
      <div className="hero__photo-slide">
        {photo.type === 'graphic' ? <MarketplaceWorkflow />
          : photo.type === 'valuechain' ? <ValueChainFlow />
          : <img src={photo.src} alt={photo.title} className="hero__photo-img" />}
        <div className="hero__photo-caption">
          <h4 className="hero__photo-title">{photo.title}</h4>
          <p className="hero__photo-desc">{photo.desc}</p>
          {total > 1 && (
            <div className="hero__carousel-dots">
              {slides.map((_, i) => (
                <button
                  key={i}
                  className={`hero__carousel-dot${i === idx ? ' hero__carousel-dot--active' : ''}`}
                  onClick={() => setIdx(i)}
                  aria-label={`Photo ${i + 1}`}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {total > 1 && (
        <>
          <button className="hero__carousel-btn hero__carousel-prev" onClick={prev} aria-label="Previous">
            <ChevronLeft size={15} />
          </button>
          <button className="hero__carousel-btn hero__carousel-next" onClick={next} aria-label="Next">
            <ChevronRight size={15} />
          </button>
        </>
      )}
    </div>
  );
}

/* ─── Leaflet map panel ──────────────────────────────────────── */
function MapPanel() {
  const containerRef = useRef(null);
  const mapRef = useRef(null);

  useEffect(() => {
    if (mapRef.current || !containerRef.current) return;

    const map = L.map(containerRef.current, {
      center: [8.5, 4.7],
      zoom: 7,
      zoomControl: true,
      scrollWheelZoom: false,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© <a href="https://www.openstreetmap.org/copyright" target="_blank">OpenStreetMap</a>',
      maxZoom: 18,
    }).addTo(map);

    mapRef.current = map;

    fetch('/field-survey.json')
      .then(r => r.json())
      .then(geojson => {
        if (!mapRef.current) return;
        L.geoJSON(geojson, {
          pointToLayer: (feature, latlng) => {
            const color = FEATURE_COLORS[feature.properties.Features] || '#c49a3e';
            return L.circleMarker(latlng, {
              radius: 6,
              fillColor: color,
              color: '#fff',
              weight: 1.5,
              opacity: 1,
              fillOpacity: 0.85,
            });
          },
          onEachFeature: (feature, layer) => {
            const p = feature.properties;
            layer.bindPopup(
              `<div style="font-size:11px;line-height:1.6;min-width:150px">
                <b style="color:#1a3d1f;font-size:12px">${p['Location Name']}</b><br>
                <span style="color:#666;font-style:italic">${p.Features}</span><br>
                <span style="color:#888">Cluster: ${p.Cluster}</span>
              </div>`,
              { maxWidth: 220 }
            );
          },
        }).addTo(mapRef.current);
      })
      .catch(() => {});

    const onFullscreen = () => setTimeout(() => mapRef.current?.invalidateSize(), 200);
    document.addEventListener('fullscreenchange', onFullscreen);

    return () => {
      document.removeEventListener('fullscreenchange', onFullscreen);
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, []);

  return <div ref={containerRef} className="hero__leaflet-map" />;
}

/* ─── Survey map slide panel — lives inside the Map Gallery popup ──
   Navigable slideshow of the geospatial survey report's figures
   (Centre for Dryland Agriculture, BUK — July 2026), loaded from
   data/surveyMaps.js. Now that Map Gallery opens as its own modal
   there's room to show the full title/description directly, instead
   of squeezing it into the hero's background caption strip. ──────── */
function MapModalPanel({ idx, setIdx }) {
  const total = SURVEY_MAPS.length;
  const prev = () => setIdx(i => (i - 1 + total) % total);
  const next = () => setIdx(i => (i + 1) % total);
  const map = SURVEY_MAPS[idx];

  return (
    <div className="hero__map-modal">
      <div className="hero__map-modal-imgwrap">
        <img src={map.src} alt={map.title} className="hero__map-modal-img" />
        <button className="hero__carousel-btn hero__carousel-prev" onClick={prev} aria-label="Previous map">
          <ChevronLeft size={16} />
        </button>
        <button className="hero__carousel-btn hero__carousel-next" onClick={next} aria-label="Next map">
          <ChevronRight size={16} />
        </button>
        <span className="hero__map-modal-count">{idx + 1} / {total}</span>
      </div>
      <div className="hero__map-modal-caption">
        <span className="hero__map-figno">Figure {map.num}</span>
        <h4 className="hero__map-modal-title">{map.title}</h4>
        <p className="hero__map-modal-desc">{map.desc}</p>
      </div>
    </div>
  );
}

/* ─── Graphical popup shell — shared by Documentary & Map Gallery ── */
function GalleryModal({ title, onClose, children }) {
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [onClose]);

  return (
    <div className="hero__modal-backdrop" onClick={onClose}>
      <div
        className="hero__modal"
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="hero__modal-header">
          <span className="hero__modal-title">{title}</span>
          <button className="hero__modal-close" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>
        <div className="hero__modal-body">
          {children}
        </div>
      </div>
    </div>
  );
}

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e) => setReduced(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);
  return reduced;
}

/* ─── Corridor Flow — decorative animated overlay ─────────────────
   Echoes the GDSS's real subject matter (mapped livestock corridors)
   and the same flow-particle language used on the Value Chains
   section, so the motion reads as this site's signature rather than
   a generic stock effect. Purely decorative: aria-hidden, and the
   moving dots are skipped under prefers-reduced-motion. ──────────── */
const CORRIDOR_PATHS = [
  'M 40 330 C 280 300, 480 140, 970 70',
  'M 90 50 C 360 150, 600 300, 960 250',
  'M 20 190 C 300 230, 640 150, 980 190',
];

function CorridorFlow({ reducedMotion }) {
  return (
    <svg className="hero__corridor" viewBox="0 0 1000 400" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        {CORRIDOR_PATHS.map((d, i) => (
          <path key={i} id={`hero-corridor-${i}`} d={d} fill="none" />
        ))}
      </defs>

      {CORRIDOR_PATHS.map((_, i) => (
        <use key={i} href={`#hero-corridor-${i}`} className="hero__corridor-line" />
      ))}

      {!reducedMotion && CORRIDOR_PATHS.map((_, i) => (
        <circle key={i} r="3.5" className="hero__corridor-dot">
          <animateMotion dur={`${9 + i * 2.5}s`} begin={`${i * 1.6}s`} repeatCount="indefinite">
            <mpath href={`#hero-corridor-${i}`} />
          </animateMotion>
        </circle>
      ))}
    </svg>
  );
}

/* ─── Floating stat chips — real, already-verified figures ───────
   (same numbers as the Programme Impact section) drifting gently
   over the gallery, entrance-staggered on load. ──────────────────── */
const HERO_STATS = [
  { Icon: Users,   value: '124,913',  label: 'Direct Beneficiaries' },
  { Icon: Syringe, value: '248,173', label: 'Animals Vaccinated' },
  { Icon: MapPin,  value: '16',      label: 'LGAs Covered' },
];

function FloatingStats() {
  return (
    <div className="hero__stat-float" aria-hidden="true">
      {HERO_STATS.map((s, i) => (
        <div key={s.label} className="hero__stat-chip" style={{ animationDelay: `${0.9 + i * 0.18}s` }}>
          <div className="hero__stat-chip-float" style={{ animationDelay: `${1.6 + i * 0.25}s` }}>
            <s.Icon size={15} />
            <div>
              <strong>{s.value}</strong>
              <span>{s.label}</span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

/* ─── Hero section ───────────────────────────────────────────── */
export default function Hero() {
  const [activeGallery, setActiveGallery] = useState('photo');
  const [openModal, setOpenModal] = useState(null); // 'video' | 'map' | null
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [mapIdx, setMapIdx] = useState(0);
  const [slides, setSlides] = useState([DEFAULT_PHOTO, MARKETPLACE_SLIDE, VALUE_CHAIN_SLIDE]);
  const [slideIdx, setSlideIdx] = useState(0);
  const galleryRef = useRef(null);
  const reducedMotion = usePrefersReducedMotion();
  const activeSlide = slides[slideIdx] || slides[0];

  const scrollToAbout = () =>
    document.querySelector('#about')?.scrollIntoView({ behavior: 'smooth' });

  useEffect(() => {
    galleryAPI.list({ category: 'Hero', media_type: 'photo' })
      .then((res) => {
        const items = res.data || [];
        if (items.length > 0) {
          const fetched = items.map((item) => ({
            type: 'photo',
            src: resolveMediaUrl(item.file_url),
            title: item.title,
            desc: item.description,
          }));
          setSlides([...fetched, MARKETPLACE_SLIDE, VALUE_CHAIN_SLIDE]);
          setSlideIdx(0);
        }
      })
      .catch(() => { /* keep the default slides on error */ });
  }, []);

  /* Auto-advance the Happening Now slideshow. Self-resetting timeout
     (re-armed whenever slideIdx changes, whether by this timer or a
     manual click/dot) rather than a raw interval, so a manual nudge
     doesn't get immediately overridden by a timer that was already
     mid-countdown. Off entirely under prefers-reduced-motion. */
  useEffect(() => {
    if (reducedMotion || slides.length <= 1) return;
    const timer = setTimeout(() => {
      setSlideIdx((i) => (i + 1) % slides.length);
    }, 6000);
    return () => clearTimeout(timer);
  }, [slideIdx, slides.length, reducedMotion]);

  /* Documentary & Map Gallery open as a popup instead of taking over the
     hero background — the background stays on the Photo Gallery underneath.
     Happening Now just closes whatever popup is open, if any. */
  const selectTab = (id) => {
    setActiveGallery(id);
    setOpenModal(id === 'video' || id === 'map' ? id : null);
  };

  const closeModal = () => {
    setOpenModal(null);
    setActiveGallery('photo');
  };

  useEffect(() => {
    const onChange = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, []);

  const handleFullscreen = useCallback(() => {
    const el = galleryRef.current;
    if (!el) return;
    if (!document.fullscreenElement) {
      el.requestFullscreen?.();
    } else {
      document.exitFullscreen?.();
    }
  }, []);

  return (
    <section className="hero">
      {/* Full-bleed background — always the Photo Gallery; Documentary and
          Map Gallery open as their own popup instead of taking this over */}
      <div className="hero__map" ref={galleryRef}>
        <PhotoPanel slides={slides} idx={slideIdx} setIdx={setSlideIdx} />
      </div>
      <div className="hero__overlay" />
      <CorridorFlow reducedMotion={reducedMotion} />
      {/* Stat chips only over real photos — the Marketplace and Value Chain
          slides have their own dense animation, and the chips would sit
          right on top of it otherwise. */}
      {activeSlide.type === 'photo' && <FloatingStats />}

      {/* Glassmorphic social float — left edge */}
      <div className="hero__social-float">
        <a href="https://facebook.com/lpreskwara"         className="hero__social-icon" aria-label="Facebook"  target="_blank" rel="noopener noreferrer"><SocialIcons.Facebook /></a>
        <a href="https://twitter.com/lpreskwara"          className="hero__social-icon" aria-label="Twitter"   target="_blank" rel="noopener noreferrer"><SocialIcons.Twitter /></a>
        <a href="https://instagram.com/lpreskwara"        className="hero__social-icon" aria-label="Instagram" target="_blank" rel="noopener noreferrer"><SocialIcons.Instagram /></a>
        <a href="https://linkedin.com/company/lpreskwara" className="hero__social-icon" aria-label="LinkedIn"  target="_blank" rel="noopener noreferrer"><SocialIcons.LinkedIn /></a>
        <a href="https://youtube.com/@lpreskwara"         className="hero__social-icon" aria-label="YouTube"   target="_blank" rel="noopener noreferrer"><SocialIcons.YouTube /></a>
        <div className="hero__social-divider" />
        <span className="hero__social-label">Follow</span>
      </div>

      {/* Gallery label + live badge — top-right, floating over the image */}
      <div className="hero__coverage-header">
        <span className="hero__coverage-label">Kwara L-PRES TV</span>
        <span className="hero__coverage-live">
          <span className="hero__live-dot" /> Live · 16 LGAs
        </span>
      </div>

      {/* View Full Gallery */}
      <Link
        to="/gallery"
        className="hero__gallery-link-btn"
        title="View full gallery"
      >
        <ExternalLink size={12} />
        <span>Full Gallery</span>
      </Link>

      {/* Fullscreen toggle */}
      <button
        className="hero__fullscreen-btn"
        onClick={handleFullscreen}
        aria-label={isFullscreen ? 'Exit fullscreen' : 'Expand view'}
        title={isFullscreen ? 'Exit fullscreen' : 'Expand view'}
      >
        {isFullscreen ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
      </button>

      {/* Text content — overlaid on the gallery */}
      <div className="hero__content container">
        <div className="hero__left">
          <div className="hero__badge">
            <span className="hero__badge-dot" />
            Livestock Productivity &amp; Resilience Support Project
          </div>

          <h1 className="hero__title">
            <span className="hero__title-line hero__title-line--1">
              Livestock <em className="hero__title-accent">in motion.</em>
            </span>
            <br />
            <span className="hero__title-line hero__title-line--2">
              Communities <em className="hero__title-accent hero__title-accent--green">in bloom.</em>
            </span>
            <br />
            <span className="hero__title-line hero__title-line--3 hero__title-brand">
              Kwara State L-PRES
            </span>
          </h1>

          <p className="hero__subtitle">
            A statewide programme transforming livestock productivity,
            resilience, and commercialisation, built with the farmers,
            herders, and communities of Kwara.
          </p>

          <div className="hero__ctas">
            <button className="btn btn-primary hero__cta-main" onClick={scrollToAbout}>
              Explore the project
            </button>
            <Link to="/news" className="hero__cta-ghost">
              <span className="hero__play-btn"><Play size={14} /></span>
              Watch our story
            </Link>
          </div>
        </div>
      </div>

      {/* Gallery tab buttons — bottom, floating over the image */}
      <div className="hero__gallery-tabs">
        {[
          { id: 'video', label: 'Documentary',   Icon: VideoIcon },
          { id: 'photo', label: 'Happening Now', Icon: CameraIcon },
          { id: 'map',   label: 'Map Gallery',   Icon: MapPinIcon },
        ].map(({ id, label, Icon }) => (
          <button
            key={id}
            className={`hero__gallery-tab${activeGallery === id ? ' hero__gallery-tab--active' : ''}`}
            onClick={() => selectTab(id)}
          >
            <Icon />
            <span>{label}</span>
          </button>
        ))}
      </div>

      {/* Documentary & Map Gallery — graphical popup windows */}
      {openModal === 'video' && (
        <GalleryModal title="Documentary" onClose={closeModal}>
          <div className="hero__modal-video-wrap">
            <VideoPanel />
          </div>
        </GalleryModal>
      )}

      {openModal === 'map' && (
        <GalleryModal title="Map Gallery" onClose={closeModal}>
          <MapModalPanel idx={mapIdx} setIdx={setMapIdx} />
        </GalleryModal>
      )}
    </section>
  );
}
