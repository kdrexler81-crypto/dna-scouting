// src/hooks/usePageMeta.js
import { useEffect } from 'react';

const DEFAULT_TITLE = 'DNA Flag Ratings | National Girls Flag Football Rankings';
const DEFAULT_DESCRIPTION =
  'Verified laser-timed girls flag football combine metrics, national prospect rankings, 320+ college programs, and parent-moderated recruiting communication.';

export const usePageMeta = ({ title, description } = {}) => {
  useEffect(() => {
    const resolvedTitle = title || DEFAULT_TITLE;
    const resolvedDescription = description || DEFAULT_DESCRIPTION;

    document.title = resolvedTitle;

    let metaDesc = document.querySelector('meta[name="description"]');
    if (!metaDesc) {
      metaDesc = document.createElement('meta');
      metaDesc.setAttribute('name', 'description');
      document.head.appendChild(metaDesc);
    }
    metaDesc.setAttribute('content', resolvedDescription);

    return () => {
      document.title = DEFAULT_TITLE;
    };
  }, [title, description]);
};
