import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

/**
 * SEO component that sets document title and meta tags
 * 
 * TODO: Replace with react-helmet-async or similar for full SSR support
 * TODO: Add structured data (JSON-LD) for banking/fintech pages
 * TODO: Add canonical URLs when domain is finalized
 */
export default function SEO({
  title = 'AltoFi | Modern Online Banking',
  description = 'AltoFi is a modern online banking platform designed to make money management simple, secure, and accessible. Join the waitlist today.',
  ogImage = '/og-image.png',
}) {
  const location = useLocation();

  useEffect(() => {
    // Set document title
    document.title = title;

    // Set meta description
    let metaDesc = document.querySelector('meta[name="description"]');
    if (!metaDesc) {
      metaDesc = document.createElement('meta');
      metaDesc.setAttribute('name', 'description');
      document.head.appendChild(metaDesc);
    }
    metaDesc.setAttribute('content', description);

    // Open Graph
    setMeta('og:title', title);
    setMeta('og:description', description);
    setMeta('og:type', 'website');
    setMeta('og:image', ogImage);
    setMeta('og:url', `https://altofi.com${location.pathname}`);
    setMeta('og:site_name', 'AltoFi');

    // Twitter Card
    setMeta('twitter:card', 'summary_large_image');
    setMeta('twitter:title', title);
    setMeta('twitter:description', description);
    setMeta('twitter:image', ogImage);
  }, [title, description, ogImage, location.pathname]);

  return null;
}

function setMeta(property, content) {
  let meta = document.querySelector(`meta[property="${property}"]`) ||
    document.querySelector(`meta[name="${property}"]`);
  if (!meta) {
    meta = document.createElement('meta');
    if (property.startsWith('og:')) {
      meta.setAttribute('property', property);
    } else {
      meta.setAttribute('name', property);
    }
    document.head.appendChild(meta);
  }
  meta.setAttribute('content', content);
}
