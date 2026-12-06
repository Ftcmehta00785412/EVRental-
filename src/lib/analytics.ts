import { Vehicle, Booking } from '../types/ev';

declare global {
  interface Window {
    dataLayer?: Array<Record<string, unknown> | unknown[]>;
    gtag?: (...args: unknown[]) => void;
  }
}

const GA4_ID = (import.meta.env.VITE_GA4_MEASUREMENT_ID || '').trim();
let ga4Initialized = false;

export function initGa4(): void {
  if (ga4Initialized || typeof window === 'undefined') return;
  ga4Initialized = true;

  window.dataLayer = window.dataLayer || [];
  if (!window.gtag) {
    window.gtag = function gtag(...args: unknown[]) {
      window.dataLayer?.push(args);
    };
  }

  if (!GA4_ID) return;

  const existing = document.querySelector(`script[data-lilypad-ga4="${GA4_ID}"]`);
  if (!existing) {
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA4_ID)}`;
    script.setAttribute('data-lilypad-ga4', GA4_ID);
    document.head.appendChild(script);
  }

  window.gtag('js', new Date());
  window.gtag('config', GA4_ID, { send_page_view: true });
}

function emitGa4Event(eventName: string, params: Record<string, unknown>): void {
  if (typeof window === 'undefined') return;
  initGa4();
  window.gtag?.('event', eventName, params);
}

export function trackViewVehicle(vehicle: Vehicle): void {
  emitGa4Event('view_item', {
    currency: 'INR',
    value: vehicle.dailyRateInr,
    items: [
      {
        item_id: vehicle.id,
        item_name: vehicle.name,
        item_brand: vehicle.brand,
        item_category: vehicle.category,
        price: vehicle.dailyRateInr,
      },
    ],
  });
}

export function trackBookingCreated(booking: Booking): void {
  emitGa4Event('purchase', {
    transaction_id: booking.bookingNumber,
    currency: 'INR',
    value: booking.totalAmountInr,
    items: [
      {
        item_id: booking.vehicleId,
        item_name: booking.vehicleName,
        item_category: booking.vehicleCategory,
        price: booking.rentalAmountInr,
      },
    ],
  });
}
