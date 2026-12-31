import { useEffect } from 'react';

// Keeps document.title / meta description in sync during client-side SPA
// navigation. The initial HTML for each route already carries the right
// title/description server-side (see netlify/edge-functions/seo-meta.js) —
// this covers the case where a user navigates between routes without a
// full page reload, so the tab title and any in-page checks stay accurate.
export function useSeo({ title, description }) {
  useEffect(() => {
    if (title) document.title = title;

    if (description) {
      let tag = document.querySelector('meta[name="description"]');
      if (!tag) {
        tag = document.createElement('meta');
        tag.setAttribute('name', 'description');
        document.head.appendChild(tag);
      }
      tag.setAttribute('content', description);
    }
  }, [title, description]);
}
