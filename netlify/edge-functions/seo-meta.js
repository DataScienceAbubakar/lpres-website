import { HTMLRewriter } from "https://ghuc.cc/worker-tools/html-rewriter/index.ts";

// Rewrites <head> meta tags (and injects schema.org JSON-LD) for key routes
// server-side, at the edge, before the SPA's HTML reaches the browser or a
// crawler. This does NOT touch <body> — the React app hydrates exactly as
// before. It exists because the app is a client-rendered SPA: without this,
// every route shares the same static <title>/description from index.html
// and search engines / social-preview bots (which don't run the JS bundle)
// see generic or blank content for every page.

const SITE_NAME = 'L-PRES Kwara State';

// Mirrors the numbers in frontend/src/components/sections/ProgrammeImpact.jsx
// — keep in sync if those figures are updated.
const IMPACT_STATS = [
  { name: 'Direct Beneficiaries', value: 124913 },
  { name: 'Animals Vaccinated', value: 248173 },
  { name: 'LGAs Covered', value: 16 },
  { name: 'Value Chain Actors Profiled', value: 8951 },
  { name: 'Farmers Trained', value: 2330 },
  { name: 'Farmers Supported', value: 2912 },
  { name: 'Water Points Constructed or Rehabilitated', value: 67 },
  { name: 'Infrastructure Projects Completed', value: 284 },
  { name: 'Government Personnel Trained', value: 595 },
];

const STATIC_PAGES = {
  '/': {
    title: 'LPRES Kwara State — Livestock Productivity & Resilience Support Project',
    description: 'LPRES Kwara State: Livestock Productivity and Resilience Support. Transforming livestock value chains and livelihoods across all 16 LGAs of Kwara State.',
  },
  '/about': {
    title: 'About the Project | LPRES Kwara State',
    description: "Learn about the L-PRES project's background, mission, vision, and the Kwara State Coordinator's message.",
  },
  '/programs': {
    title: 'Our Programmes | LPRES Kwara State',
    description: 'Explore L-PRES programme components: livestock value chain enhancement, crisis prevention & conflict mitigation, dairy & aquaculture, and geospatial decision support across Kwara State.',
  },
  '/impact': {
    title: 'Programme Impact | LPRES Kwara State',
    description: '124,913 direct beneficiaries, 248,173 animals vaccinated, and measurable outcomes across all 16 LGAs of Kwara State.',
  },
  '/partners': {
    title: 'Our Partners | LPRES Kwara State',
    description: 'L-PRES is funded and supported by the World Bank Group, Kwara State Government, and the Federal Ministry of Livestock Development.',
  },
  '/gallery': {
    title: 'Photo & Video Gallery | LPRES Kwara State',
    description: 'Browse photos and videos from L-PRES field activities, training sessions, and infrastructure projects across Kwara State.',
  },
  '/contact': {
    title: 'Contact Us | LPRES Kwara State',
    description: 'Get in touch with the Kwara State L-PRES State Coordination Office — address, phone, and email for enquiries and partnership requests.',
  },
  '/newsletter': {
    title: 'Newsletter | LPRES Kwara State',
    description: 'Read the Kwara L-PRES Newsletter and subscribe for project updates.',
  },
  '/news': {
    title: 'News & Updates | LPRES Kwara State',
    description: 'Latest news, events, and announcements from the Kwara State Livestock Productivity & Resilience Support Project.',
  },
};

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function organizationJsonLd(origin) {
  return {
    '@context': 'https://schema.org',
    '@type': 'GovernmentOrganization',
    name: 'Kwara State Livestock Productivity and Resilience Support (L-PRES) Project',
    alternateName: 'L-PRES Kwara State',
    url: `${origin}/`,
    logo: `${origin}/lpres-logo.png`,
    areaServed: { '@type': 'State', name: 'Kwara State' },
    funder: [
      { '@type': 'Organization', name: 'World Bank Group' },
      { '@type': 'GovernmentOrganization', name: 'Kwara State Government' },
      { '@type': 'GovernmentOrganization', name: 'Federal Ministry of Livestock Development' },
    ],
  };
}

function impactDatasetJsonLd(origin) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Dataset',
    name: 'L-PRES Kwara State Programme Impact Statistics',
    description: 'Measurable outcomes of the Kwara State Livestock Productivity and Resilience Support Project.',
    url: `${origin}/impact`,
    spatialCoverage: { '@type': 'Place', name: 'Kwara State, Nigeria' },
    variableMeasured: IMPACT_STATS.map((s) => ({
      '@type': 'PropertyValue',
      name: s.name,
      value: s.value,
    })),
  };
}

function newsArticleJsonLd(origin, path, article) {
  return {
    '@context': 'https://schema.org',
    '@type': 'NewsArticle',
    headline: article.title,
    description: article.excerpt || '',
    image: article.featured_image ? [article.featured_image] : undefined,
    datePublished: article.event_date || article.created_at || undefined,
    dateModified: article.updated_at || article.created_at || undefined,
    author: { '@type': 'Organization', name: SITE_NAME },
    publisher: {
      '@type': 'Organization',
      name: SITE_NAME,
      logo: { '@type': 'ImageObject', url: `${origin}/lpres-logo.png` },
    },
    mainEntityOfPage: { '@type': 'WebPage', '@id': `${origin}${path}` },
  };
}

async function resolveMeta(url) {
  const path = url.pathname.replace(/\/+$/, '') || '/';
  const origin = url.origin;

  if (STATIC_PAGES[path]) {
    const jsonLd = path === '/' ? organizationJsonLd(origin)
      : path === '/impact' ? impactDatasetJsonLd(origin)
      : null;
    return { ...STATIC_PAGES[path], canonical: `${origin}${path}`, image: `${origin}/hero-bg.jpg`, jsonLd, type: 'website' };
  }

  if (path.startsWith('/news/')) {
    const slug = path.slice('/news/'.length);
    try {
      const res = await fetch(`${origin}/api/news/${slug}`);
      if (res.ok) {
        const article = await res.json();
        return {
          title: `${article.title} | ${SITE_NAME}`,
          description: article.excerpt || STATIC_PAGES['/news'].description,
          canonical: `${origin}${path}`,
          image: article.featured_image || `${origin}/hero-bg.jpg`,
          jsonLd: newsArticleJsonLd(origin, path, article),
          type: 'article',
        };
      }
    } catch {
      // fall through to default news meta below
    }
    return { ...STATIC_PAGES['/news'], canonical: `${origin}${path}`, image: `${origin}/hero-bg.jpg`, jsonLd: null, type: 'article' };
  }

  return null;
}

export default async (request, context) => {
  const url = new URL(request.url);
  const response = await context.next();

  const contentType = response.headers.get('content-type') || '';
  if (!contentType.includes('text/html')) return response;

  const meta = await resolveMeta(url);
  if (!meta) return response;

  const title = escapeHtml(meta.title);
  const description = escapeHtml(meta.description);
  const image = escapeHtml(meta.image);
  const canonical = escapeHtml(meta.canonical);
  const jsonLdScript = meta.jsonLd
    ? `<script type="application/ld+json">${JSON.stringify(meta.jsonLd).replace(/</g, '\\u003c')}</script>`
    : '';

  const rewriter = new HTMLRewriter()
    .on('title', {
      element(el) { el.setInnerContent(meta.title); },
    })
    .on('meta[name="description"]', {
      element(el) { el.setAttribute('content', meta.description); },
    })
    // index.html ships static og:*/twitter: tags as a fallback for contexts
    // where this edge function doesn't run (e.g. plain `vite dev`). Strip
    // them here so we don't end up with duplicates — most crawlers/social
    // parsers use the *first* tag they see, which would otherwise be the
    // generic fallback instead of this route's real values.
    .on('meta[property^="og:"], meta[name^="twitter:"], link[rel="canonical"]', {
      element(el) { el.remove(); },
    })
    .on('head', {
      element(el) {
        el.append(`<link rel="canonical" href="${canonical}" />`, { html: true });
        el.append(`<meta property="og:type" content="${meta.type}" />`, { html: true });
        el.append(`<meta property="og:site_name" content="${SITE_NAME}" />`, { html: true });
        el.append(`<meta property="og:title" content="${title}" />`, { html: true });
        el.append(`<meta property="og:description" content="${description}" />`, { html: true });
        el.append(`<meta property="og:url" content="${canonical}" />`, { html: true });
        el.append(`<meta property="og:image" content="${image}" />`, { html: true });
        el.append(`<meta name="twitter:card" content="summary_large_image" />`, { html: true });
        el.append(`<meta name="twitter:title" content="${title}" />`, { html: true });
        el.append(`<meta name="twitter:description" content="${description}" />`, { html: true });
        el.append(`<meta name="twitter:image" content="${image}" />`, { html: true });
        if (jsonLdScript) el.append(jsonLdScript, { html: true });
      },
    });

  const transformed = rewriter.transform(response);
  // The rewritten body is a different length than the original stream
  // declared — drop the now-stale header so it doesn't get truncated.
  transformed.headers.delete('content-length');
  return transformed;
};

export const config = {
  path: ['/', '/about', '/programs', '/impact', '/partners', '/gallery', '/contact', '/newsletter', '/news', '/news/*'],
};
