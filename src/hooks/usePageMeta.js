// src/hooks/usePageMeta.js
import { useEffect } from 'react';
import { BRAND_NAME, getCanonicalUrl } from '../config/site';

const DEFAULT_TITLE = `${BRAND_NAME} | Verified Flag Football Rankings & Recruiting`;
const DEFAULT_DESCRIPTION =
  'The Standard for Verified Flag Football Rankings & Recruiting. Powered by DNA Athletics.';

export const usePageMeta = ({
  title,
  description,
  ogTitle,
  ogDescription,
  canonicalPath,
} = {}) => {
  useEffect(() => {
    const resolvedTitle = title || DEFAULT_TITLE;
    const resolvedDescription = description || DEFAULT_DESCRIPTION;
    const resolvedOgTitle = ogTitle || resolvedTitle;
    const resolvedOgDescription = ogDescription || resolvedDescription;
    const resolvedPath =
      canonicalPath || (typeof window !== 'undefined' ? window.location.pathname : '/');
    const canonicalHref = getCanonicalUrl(resolvedPath);

    document.title = resolvedTitle;

    const setMeta = (selector, attrName, attrValue, content) => {
      let el = document.querySelector(selector);
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attrName, attrValue);
        document.head.appendChild(el);
      }
      el.setAttribute('content', content);
    };

    setMeta('meta[name="description"]', 'name', 'description', resolvedDescription);
    setMeta('meta[property="og:title"]', 'property', 'og:title', resolvedOgTitle);
    setMeta('meta[property="og:description"]', 'property', 'og:description', resolvedOgDescription);
    setMeta('meta[property="og:url"]', 'property', 'og:url', canonicalHref);
    setMeta('meta[name="twitter:title"]', 'name', 'twitter:title', resolvedOgTitle);
    setMeta('meta[name="twitter:description"]', 'name', 'twitter:description', resolvedOgDescription);

    let canonicalEl = document.querySelector('link[rel="canonical"]');
    if (!canonicalEl) {
      canonicalEl = document.createElement('link');
      canonicalEl.setAttribute('rel', 'canonical');
      document.head.appendChild(canonicalEl);
    }
    canonicalEl.setAttribute('href', canonicalHref);

    return () => {
      document.title = DEFAULT_TITLE;
    };
  }, [title, description, ogTitle, ogDescription, canonicalPath]);
};
