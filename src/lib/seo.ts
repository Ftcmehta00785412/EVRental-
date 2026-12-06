import { Vehicle } from '../types/ev';

export interface SeoConfig {
  title: string;
  description: string;
  path: string;
  image?: string;
  vehicle?: Vehicle | null;
}

const SITE_ORIGIN = 'https://lilypad.co.in';
const DEFAULT_OG_IMAGE = 'https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=1200&q=80';

function setMetaTag(attr: 'name' | 'property', key: string, value: string): void {
  let el = document.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', value);
}

function setCanonicalLink(url: string): void {
  let link = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', url);
}

export function applySeoMetadata({
  title,
  description,
  path,
  image = DEFAULT_OG_IMAGE,
  vehicle = null,
}: SeoConfig): void {
  const fullUrl = `${SITE_ORIGIN}${path}`;
  document.title = title;

  setMetaTag('name', 'description', description);
  setMetaTag('property', 'og:title', title);
  setMetaTag('property', 'og:description', description);
  setMetaTag('property', 'og:url', fullUrl);
  setMetaTag('property', 'og:image', image);
  setMetaTag('property', 'og:site_name', 'Lilypad EV');

  setMetaTag('name', 'twitter:card', 'summary_large_image');
  setMetaTag('name', 'twitter:title', title);
  setMetaTag('name', 'twitter:description', description);
  setMetaTag('name', 'twitter:image', image);

  setCanonicalLink(fullUrl);

  const scriptId = 'lilypad-ev-jsonld';
  let script = document.getElementById(scriptId) as HTMLScriptElement | null;
  if (!script) {
    script = document.createElement('script');
    script.id = scriptId;
    script.type = 'application/ld+json';
    document.head.appendChild(script);
  }

  if (vehicle) {
    script.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: vehicle.name,
      image: [vehicle.imagePath],
      description: vehicle.description,
      brand: {
        '@type': 'Brand',
        name: vehicle.brand,
      },
      offers: {
        '@type': 'AggregateOffer',
        priceCurrency: 'INR',
        lowPrice: vehicle.dailyRateInr,
        highPrice: vehicle.weeklyRateInr,
        offerCount: 1,
        availability: 'https://schema.org/InStock',
      },
    });
  } else {
    script.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'AutoRental',
      name: 'Lilypad EV Rentals',
      url: SITE_ORIGIN,
      description: 'Electric scooter and bike rentals across India with daily and weekly plans.',
      address: {
        '@type': 'PostalAddress',
        addressCountry: 'IN',
      },
    });
  }
}
