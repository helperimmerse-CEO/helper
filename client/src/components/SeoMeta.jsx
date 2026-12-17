import { useEffect } from 'react';

const SITE_URL = 'https://helperimmerse.in';
const DEFAULT_TITLE = 'HelperImmerse | Enterprise Software, ServiceNow Solutions & Tech Academy';
const DEFAULT_DESC =
  'HelperImmerse delivers ServiceNow all-modules development, custom MERN software, AI workflow automation, graphic design, live bilingual Hindi & English courses, and career support.';

function upsertMeta(attrName, attrValue, content) {
  let tag = document.head.querySelector(`meta[${attrName}="${attrValue}"]`);
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attrName, attrValue);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
}

export default function SeoMeta({
  title = DEFAULT_TITLE,
  description = DEFAULT_DESC,
  canonicalPath = '/',
  ogType = 'website',
  schema = null,
}) {
  useEffect(() => {
    document.title = title;
    const cleanPath = canonicalPath.startsWith('/') ? canonicalPath : `/${canonicalPath}`;
    const fullUrl = `${SITE_URL}${cleanPath === '/' ? '/' : cleanPath}`;

    upsertMeta('name', 'description', description);
    upsertMeta('property', 'og:title', title);
    upsertMeta('property', 'og:description', description);
    upsertMeta('property', 'og:type', ogType);
    upsertMeta('property', 'og:url', fullUrl);
    upsertMeta('name', 'twitter:title', title);
    upsertMeta('name', 'twitter:description', description);

    let canonical = document.head.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', fullUrl);

    const scriptId = 'helperimmerse-page-jsonld';
    let ldScript = document.getElementById(scriptId);
    if (schema) {
      if (!ldScript) {
        ldScript = document.createElement('script');
        ldScript.id = scriptId;
        ldScript.type = 'application/ld+json';
        document.head.appendChild(ldScript);
      }
      ldScript.textContent = JSON.stringify(schema);
    } else if (ldScript) {
      ldScript.remove();
    }
  }, [title, description, canonicalPath, ogType, schema]);

  return null;
}
