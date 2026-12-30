import { useEffect, useRef, useState } from 'react';
import { Beef, Milk, Rabbit, PawPrint, Users } from 'lucide-react';
import './ValueChains.css';

/* Shared coordinate space for the SVG paths and the HTML nodes positioned
   over them (percentages below are derived from this same box, so the two
   layers always line up regardless of the rendered width). */
const BOX = { w: 1000, h: 400 };
const HUB = { x: 90, y: 200 };

const CHAINS = [
  {
    id: 'beef',
    icon: Beef,
    color: '#c49a3e',
    node: { x: 920, y: 46 },
    label: 'Beef',
    parent: 'Cattle',
    title: 'Cattle — Beef Value Chain',
    desc: 'The beef value chain plays an important role in meeting the growing demand for quality meat products while supporting livestock producers, traders, processors, and marketers. The project supports initiatives aimed at improving productivity, animal health, feed availability, market access, and value addition within the beef sector.',
    tags: ['Breed Improvement', 'Fattening', 'Animal Health', 'Market Access'],
  },
  {
    id: 'milk',
    icon: Milk,
    color: '#0891b2',
    node: { x: 920, y: 155 },
    label: 'Milk',
    parent: 'Cattle',
    title: 'Cattle — Dairy Value Chain',
    desc: 'The dairy value chain offers significant opportunities for increased milk production, value addition, and income generation. The project promotes interventions that enhance dairy production systems, improve access to services, and strengthen opportunities for commercialisation across Kwara State.',
    tags: ['Milk Collection', 'Cold Chain', 'Processing', 'Commercialisation'],
  },
  {
    id: 'sheep',
    icon: Rabbit,
    color: '#7c3aed',
    node: { x: 920, y: 264 },
    label: 'Sheep',
    parent: 'Sheep',
    title: 'Sheep Value Chain',
    desc: 'Sheep production contributes to household income, food security, and livestock-based livelihoods across many communities in Kwara State. The project supports improved production practices, animal health management, and access to market opportunities within the sheep value chain.',
    tags: ['Production', 'Animal Health', 'Market Access', 'Livelihoods'],
  },
  {
    id: 'goat',
    icon: PawPrint,
    color: '#16a34a',
    node: { x: 920, y: 354 },
    label: 'Goats',
    parent: 'Goats',
    title: 'Goat Value Chain',
    desc: 'Goat production remains an important livelihood activity for many rural households, particularly women and smallholder livestock producers. The project promotes interventions that improve productivity, strengthen resilience, and expand market opportunities for goat producers across the state.',
    tags: ['Smallholder Support', 'Resilience', 'Women & Youth', 'Market Linkages'],
  },
];

/* Smooth "elbow" bezier from the hub to a node — an organic S-curve rather
   than a rigid right-angled connector. */
function flowPath(node) {
  const midX = HUB.x + (node.x - HUB.x) * 0.55;
  return `M ${HUB.x} ${HUB.y} C ${midX} ${HUB.y}, ${midX} ${node.y}, ${node.x} ${node.y}`;
}

function pct(v, total) {
  return `${(v / total) * 100}%`;
}

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(mq.matches);
    const onChange = (e) => setReduced(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);
  return reduced;
}

export default function ValueChains() {
  const [activeId, setActiveId] = useState('beef');
  const reducedMotion = usePrefersReducedMotion();
  const sectionRef = useRef(null);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { setStarted(true); obs.disconnect(); } },
      { threshold: 0.2 }
    );
    if (sectionRef.current) obs.observe(sectionRef.current);
    return () => obs.disconnect();
  }, []);

  const active = CHAINS.find((c) => c.id === activeId);

  return (
    <section className="vc section" id="value-chains" ref={sectionRef}>
      <div className="container">
        <div className="vc__header text-center">
          <span className="section-label">Strategic Focus</span>
          <h2 className="section-title">Priority Value Chains</h2>
          <p className="section-subtitle mx-auto text-center">
            Kwara L-PRES follows livestock from herd to market — tap a chain below to see
            how each one is being strengthened.
          </p>
        </div>

        {/* ── Desktop / tablet: animation card (3) + active chain card (2), side by side ── */}
        <div className="vc__layout">
        <div className="vc__diagram">
          <svg
            className="vc__svg"
            viewBox={`0 0 ${BOX.w} ${BOX.h}`}
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <defs>
              {CHAINS.map((c) => (
                <path key={c.id} id={`vc-path-${c.id}`} d={flowPath(c.node)} fill="none" />
              ))}
            </defs>

            {CHAINS.map((c) => (
              <use
                key={c.id}
                href={`#vc-path-${c.id}`}
                stroke={c.color}
                strokeWidth={activeId === c.id ? 2.5 : 1.5}
                opacity={activeId === c.id ? 0.9 : 0.35}
                style={{ transition: 'opacity 0.25s ease, stroke-width 0.25s ease' }}
              />
            ))}

            {started && !reducedMotion && CHAINS.map((c) => (
              [0, 1, 2].map((i) => (
                <circle key={`${c.id}-${i}`} r="4" fill={c.color}>
                  <animateMotion
                    dur="3.6s"
                    begin={`${i * 1.2}s`}
                    repeatCount="indefinite"
                  >
                    <mpath href={`#vc-path-${c.id}`} />
                  </animateMotion>
                </circle>
              ))
            ))}
          </svg>

          {/* Hub node */}
          <div
            className="vc__node vc__node--hub"
            style={{ left: pct(HUB.x, BOX.w), top: pct(HUB.y, BOX.h) }}
          >
            <Users size={20} />
            <span>Herd</span>
          </div>

          {/* Output nodes */}
          {CHAINS.map((c) => (
            <button
              key={c.id}
              type="button"
              className={`vc__node vc__node--out${activeId === c.id ? ' vc__node--active' : ''}`}
              style={{ left: pct(c.node.x, BOX.w), top: pct(c.node.y, BOX.h), '--vc': c.color }}
              onClick={() => setActiveId(c.id)}
              aria-pressed={activeId === c.id}
            >
              <c.icon size={18} />
              <span>{c.label}</span>
            </button>
          ))}
        </div>

        {/* Expanded detail for the selected chain — same content for every chain,
            shared by the desktop diagram and the mobile list below */}
        {active && (
          <div className="vc__panel" key={active.id} style={{ '--vc': active.color }}>
            <span className="vc__panel-eyebrow">{active.parent} Value Chain</span>
            <h3 className="vc__panel-title">{active.title}</h3>
            <p className="vc__panel-desc">{active.desc}</p>
            <div className="vc__tags">
              {active.tags.map((t) => <span key={t} className="vc__tag">{t}</span>)}
            </div>
          </div>
        )}
        </div>{/* /.vc__layout */}

        {/* ── Mobile: simple vertical flow, no SVG ── */}
        <div className="vc__mobile-list">
          <div className="vc__mobile-hub"><Users size={16} /> Herd</div>
          {CHAINS.map((c) => (
            <button
              key={c.id}
              type="button"
              className={`vc__mobile-row${activeId === c.id ? ' vc__mobile-row--active' : ''}`}
              style={{ '--vc': c.color }}
              onClick={() => setActiveId(c.id)}
              aria-pressed={activeId === c.id}
            >
              <c.icon size={18} />
              <span>{c.label}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
