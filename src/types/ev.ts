export type VehicleCategory = 'Scooter' | 'Bike' | 'E-Cycle';

export interface VehicleSpecs {
  rangeKm: number;
  topSpeedKph: number;
  batteryKwh: number;
  chargingTimeHours: number;
  weightKg: number;
}

export interface Vehicle {
  id: string;
  slug: string;
  name: string;
  brand: string;
  category: VehicleCategory;
  description: string;
  imagePath: string;
  imagePaths: string[];
  specs: VehicleSpecs;
  dailyRateInr: number;
  weeklyRateInr: number; // Must be < dailyRate * 7
  depositInr: number;
  location: string;
  isActive: boolean;
  isFeatured: boolean;
  rating: number;
  reviewCount: number;
  createdAt: string;
}

export type BookingStatus = 'Confirmed' | 'Active' | 'Completed' | 'Cancelled';
export type PaymentMethod = 'razorpay' | 'cod' | 'upi';
export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'refunded';

export interface Booking {
  id: string;
  orderNumber: string; // e.g., "EV-1042"
  userId: string; // Firebase Auth UID
  userEmail: string;
  vehicleId: string;
  vehicleName: string;
  startDate: string; // ISO "2026-12-10"
  endDate: string; // ISO
  totalDays: number;
  quantity: number;
  dailyRateApplied: number;
  weeklyRateApplied: number;
  subtotalInr: number;
  depositInr: number;
  taxInr: number; // 18% GST
  totalInr: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  status: BookingStatus; // "Confirmed" | "Active" | "Completed" | "Cancelled"
  pickupLocation: string;
  customerName: string;
  customerPhone: string;
  createdAt: string;

  // Display and auxiliary helpers
  vehicleImage?: string;
  vehicleBrand?: string;
  vehicleCategory?: VehicleCategory;
  vehicleLocation?: string;
  drivingLicenseNumber?: string;
  bookingNumber?: string; // alias for orderNumber
  durationDays?: number; // alias for totalDays
  userName?: string; // alias for customerName
  userPhone?: string; // alias for customerPhone
  totalAmountInr?: number; // alias for totalInr
  rentalAmountInr?: number; // alias for subtotalInr
  dailyRateInr?: number; // alias for dailyRateApplied
  weeklyRateInr?: number; // alias for weeklyRateApplied
}


export interface Review {
  id: string;
  vehicleId: string;
  userId: string;
  userName: string;
  rating: number;
  comment: string;
  date: string;
}

export interface SearchParams {
  location: string;
  startDate: string;
  endDate: string;
  category?: VehicleCategory | 'All';
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  phoneNumber?: string;
  drivingLicense?: string;
  city?: string;
  isAdmin?: boolean;
}
