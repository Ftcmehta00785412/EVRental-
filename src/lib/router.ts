export type RouteView =
  | { page: 'home' }
  | { page: 'vehicles'; location?: string; category?: string; startDate?: string; endDate?: string }
  | { page: 'vehicle-detail'; slug: string }
  | { page: 'bookings' }
  | { page: 'account' }
  | { page: 'admin' }
  | { page: 'static'; slug: 'about' | 'contact' | 'terms' | 'privacy-policy' | 'refund-policy' };

export function parseRoute(pathname: string, search: string = ''): RouteView {
  const cleanPath = pathname.replace(/\/+$/, '') || '/';
  const urlParams = new URLSearchParams(search);

  if (cleanPath === '' || cleanPath === '/') {
    return { page: 'home' };
  }

  if (cleanPath === '/vehicles') {
    return {
      page: 'vehicles',
      location: urlParams.get('location') || undefined,
      category: urlParams.get('category') || undefined,
      startDate: urlParams.get('startDate') || undefined,
      endDate: urlParams.get('endDate') || undefined,
    };
  }

  if (cleanPath.startsWith('/vehicle/')) {
    const slug = cleanPath.replace('/vehicle/', '');
    return { page: 'vehicle-detail', slug };
  }

  if (cleanPath === '/bookings') {
    return { page: 'bookings' };
  }

  if (cleanPath === '/account') {
    return { page: 'account' };
  }

  if (cleanPath === '/admin') {
    return { page: 'admin' };
  }

  if (['/about', '/contact', '/terms', '/privacy-policy', '/refund-policy'].includes(cleanPath)) {
    return {
      page: 'static',
      slug: cleanPath.replace('/', '') as 'about' | 'contact' | 'terms' | 'privacy-policy' | 'refund-policy',
    };
  }

  // Fallback to home
  return { page: 'home' };
}

export function navigateTo(path: string, state?: Record<string, unknown>) {
  if (typeof window !== 'undefined') {
    window.history.pushState(state || {}, '', path);
    window.dispatchEvent(new PopStateEvent('popstate'));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}
