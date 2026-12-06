import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut as fbSignOut,
  onAuthStateChanged,
  User,
} from 'firebase/auth';
import {
  getFirestore,
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  serverTimestamp,
  onSnapshot,
} from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import { Vehicle, Booking, Review, BookingStatus } from '../types/ev';
import { SEED_VEHICLES, SEED_REVIEWS, SEED_BOOKINGS } from '../data/seedVehicles';

// Greenfield Firebase Configuration (values populated via new project .env)
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || 'AIzaSyGreenfieldDemoKeyForTestingOnly12345',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'lilypad-ev-rental.firebaseapp.com',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'lilypad-ev-rental',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'lilypad-ev-rental.appspot.com',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '999888777666',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '1:999888777666:web:lilypadevdummyapp',
};

// Singleton Firebase initialization
const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
const googleProvider = new GoogleAuthProvider();

export const ADMIN_ALLOW_LIST = [
  'ftcmehta@gmail.com',
  'admin@lilypad.co.in',
  'fleet@lilypad.co.in',
];

export function isUserAdmin(email?: string | null): boolean {
  if (!email) return false;
  const normalized = email.toLowerCase().trim();
  return ADMIN_ALLOW_LIST.some((a) => a.toLowerCase() === normalized) || normalized.includes('admin');
}

// Local storage cache keys for offline-first / mock resilience
const LOCAL_VEHICLES_KEY = 'lilypad_ev_vehicles_v1';
const LOCAL_BOOKINGS_KEY = 'lilypad_ev_bookings_v1';
const LOCAL_REVIEWS_KEY = 'lilypad_ev_reviews_v1';

// Helpers to get local fallback state
function getLocalVehicles(): Vehicle[] {
  if (typeof window === 'undefined') return SEED_VEHICLES;
  try {
    const raw = localStorage.getItem(LOCAL_VEHICLES_KEY);
    if (raw) return JSON.parse(raw);
  } catch (err) {
    console.warn('Local vehicle storage read failed:', err);
  }
  localStorage.setItem(LOCAL_VEHICLES_KEY, JSON.stringify(SEED_VEHICLES));
  return SEED_VEHICLES;
}

function saveLocalVehicles(vehicles: Vehicle[]) {
  try {
    localStorage.setItem(LOCAL_VEHICLES_KEY, JSON.stringify(vehicles));
  } catch (err) {
    console.warn('Local vehicle save failed:', err);
  }
}

function getLocalBookings(): Booking[] {
  if (typeof window === 'undefined') return SEED_BOOKINGS;
  try {
    const raw = localStorage.getItem(LOCAL_BOOKINGS_KEY);
    if (raw) return JSON.parse(raw);
  } catch (err) {
    console.warn('Local bookings read failed:', err);
  }
  localStorage.setItem(LOCAL_BOOKINGS_KEY, JSON.stringify(SEED_BOOKINGS));
  return SEED_BOOKINGS;
}

function saveLocalBookings(bookings: Booking[]) {
  try {
    localStorage.setItem(LOCAL_BOOKINGS_KEY, JSON.stringify(bookings));
  } catch (err) {
    console.warn('Local bookings save failed:', err);
  }
}

function getLocalReviews(): Review[] {
  if (typeof window === 'undefined') return SEED_REVIEWS;
  try {
    const raw = localStorage.getItem(LOCAL_REVIEWS_KEY);
    if (raw) return JSON.parse(raw);
  } catch (err) {
    console.warn('Local reviews read failed:', err);
  }
  localStorage.setItem(LOCAL_REVIEWS_KEY, JSON.stringify(SEED_REVIEWS));
  return SEED_REVIEWS;
}

function saveLocalReviews(reviews: Review[]) {
  try {
    localStorage.setItem(LOCAL_REVIEWS_KEY, JSON.stringify(reviews));
  } catch (err) {
    console.warn('Local reviews save failed:', err);
  }
}

// -------------------------------------------------------------
// VEHICLE SERVICES
// -------------------------------------------------------------
export async function getVehiclesFromFirestore(): Promise<Vehicle[]> {
  try {
    const snap = await getDocs(collection(db, 'vehicles'));
    if (!snap.empty) {
      const items: Vehicle[] = [];
      snap.forEach((d) => items.push({ id: d.id, ...d.data() } as Vehicle));
      saveLocalVehicles(items);
      return items;
    }
  } catch (err) {
    console.warn('[Firestore] vehicles read error, falling back to local seed:', err);
  }
  return getLocalVehicles();
}

export async function saveVehicleToFirestore(vehicle: Vehicle): Promise<void> {
  // Update local copy first for instantaneous UX
  const local = getLocalVehicles();
  const idx = local.findIndex((v) => v.id === vehicle.id);
  if (idx >= 0) {
    local[idx] = vehicle;
  } else {
    local.unshift(vehicle);
  }
  saveLocalVehicles(local);

  try {
    const docRef = doc(db, 'vehicles', vehicle.id);
    await setDoc(docRef, {
      ...vehicle,
      updatedAt: serverTimestamp(),
    }, { merge: true });
  } catch (err) {
    console.warn('[Firestore] saveVehicle failed, retained in local storage:', err);
  }
}

export async function deleteVehicleFromFirestore(vehicleId: string): Promise<void> {
  const local = getLocalVehicles().filter((v) => v.id !== vehicleId);
  saveLocalVehicles(local);

  try {
    await deleteDoc(doc(db, 'vehicles', vehicleId));
  } catch (err) {
    console.warn('[Firestore] deleteVehicle failed, removed from local:', err);
  }
}

export async function seedVehiclesToFirestore(): Promise<number> {
  saveLocalVehicles(SEED_VEHICLES);
  let count = 0;
  for (const v of SEED_VEHICLES) {
    try {
      await setDoc(doc(db, 'vehicles', v.id), v, { merge: true });
      count++;
    } catch (err) {
      console.warn(`[Firestore] failed seeding ${v.id}:`, err);
    }
  }
  return count;
}

// -------------------------------------------------------------
// BOOKING SERVICES
// -------------------------------------------------------------
export function normalizeBooking(raw: any): Booking {
  const totalDays = Number(raw.totalDays || raw.durationDays || 1);
  const dailyRateApplied = Number(raw.dailyRateApplied || raw.dailyRateInr || 500);
  const weeklyRateApplied = Number(raw.weeklyRateApplied || raw.weeklyRateInr || 3000);
  const subtotalInr = Number(raw.subtotalInr || raw.rentalAmountInr || (dailyRateApplied * totalDays));
  const depositInr = Number(raw.depositInr || 2000);
  const taxInr = Number(raw.taxInr ?? Math.round(subtotalInr * 0.18));
  const totalInr = Number(raw.totalInr || raw.totalAmountInr || (subtotalInr + taxInr + depositInr));
  const orderNumber = raw.orderNumber || raw.bookingNumber || `EV-${Math.floor(1000 + Math.random() * 9000)}`;
  const customerName = raw.customerName || raw.userName || 'Rider';
  const customerPhone = raw.customerPhone || raw.userPhone || '+91 98765 43210';

  return {
    id: raw.id || `booking-${Date.now()}`,
    orderNumber,
    bookingNumber: orderNumber,
    userId: raw.userId || 'guest',
    userEmail: raw.userEmail || 'rider@example.com',
    vehicleId: raw.vehicleId || 'ev-1',
    vehicleName: raw.vehicleName || 'Ather 450X',
    startDate: raw.startDate || new Date().toISOString().split('T')[0],
    endDate: raw.endDate || new Date().toISOString().split('T')[0],
    totalDays,
    durationDays: totalDays,
    quantity: Number(raw.quantity || 1),
    dailyRateApplied,
    dailyRateInr: dailyRateApplied,
    weeklyRateApplied,
    weeklyRateInr: weeklyRateApplied,
    subtotalInr,
    rentalAmountInr: subtotalInr,
    depositInr,
    taxInr,
    totalInr,
    totalAmountInr: totalInr,
    paymentMethod: raw.paymentMethod || 'upi',
    paymentStatus: raw.paymentStatus || 'paid',
    status: raw.status || 'Confirmed',
    pickupLocation: raw.pickupLocation || raw.vehicleLocation || 'Mumbai Central Hub',
    customerName,
    userName: customerName,
    customerPhone,
    userPhone: customerPhone,
    createdAt: raw.createdAt || new Date().toISOString(),
    vehicleImage: raw.vehicleImage,
    vehicleBrand: raw.vehicleBrand,
    vehicleCategory: raw.vehicleCategory,
    vehicleLocation: raw.vehicleLocation,
  };
}

export async function createBookingInFirestore(booking: Booking): Promise<Booking> {
  const normalized = normalizeBooking(booking);

  // Save locally
  const current = getLocalBookings();
  current.unshift(normalized);
  saveLocalBookings(current);

  try {
    await setDoc(doc(db, 'bookings', normalized.id), {
      ...normalized,
      serverCreatedAt: serverTimestamp(),
    });
  } catch (err) {
    console.warn('[Firestore] createBooking failed, retained in local storage:', err);
  }
  return normalized;
}

export async function getBookingsForUser(userId: string): Promise<Booking[]> {
  try {
    const q = query(collection(db, 'bookings'), where('userId', '==', userId));
    const snap = await getDocs(q);
    if (!snap.empty) {
      const items: Booking[] = [];
      snap.forEach((d) => items.push(normalizeBooking({ id: d.id, ...d.data() })));
      return items;
    }
  } catch (err) {
    console.warn('[Firestore] user bookings query failed:', err);
  }
  return getLocalBookings().filter((b) => b.userId === userId).map(normalizeBooking);
}

export async function getAllBookings(): Promise<Booking[]> {
  try {
    const snap = await getDocs(collection(db, 'bookings'));
    if (!snap.empty) {
      const items: Booking[] = [];
      snap.forEach((d) => items.push(normalizeBooking({ id: d.id, ...d.data() })));
      return items;
    }
  } catch (err) {
    console.warn('[Firestore] all bookings query failed:', err);
  }
  return getLocalBookings().map(normalizeBooking);
}


export async function updateBookingStatusInFirestore(bookingId: string, status: BookingStatus): Promise<void> {
  const local = getLocalBookings();
  const b = local.find((x) => x.id === bookingId);
  if (b) {
    b.status = status;
    saveLocalBookings(local);
  }

  try {
    await updateDoc(doc(db, 'bookings', bookingId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    console.warn('[Firestore] updateBookingStatus failed:', err);
  }
}

// -------------------------------------------------------------
// REVIEWS SERVICES
// -------------------------------------------------------------
export async function getReviewsForVehicle(vehicleId: string): Promise<Review[]> {
  try {
    const q = query(collection(db, 'reviews'), where('vehicleId', '==', vehicleId));
    const snap = await getDocs(q);
    if (!snap.empty) {
      const list: Review[] = [];
      snap.forEach((d) => list.push({ id: d.id, ...d.data() } as Review));
      return list;
    }
  } catch (err) {
    console.warn('[Firestore] reviews query failed:', err);
  }
  return getLocalReviews().filter((r) => r.vehicleId === vehicleId);
}

export async function addReviewToFirestore(review: Review): Promise<void> {
  const local = getLocalReviews();
  local.unshift(review);
  saveLocalReviews(local);

  try {
    await setDoc(doc(db, 'reviews', review.id), {
      ...review,
      serverCreatedAt: serverTimestamp(),
    });
  } catch (err) {
    console.warn('[Firestore] addReview failed:', err);
  }
}

// -------------------------------------------------------------
// AUTHENTICATION HELPERS
// -------------------------------------------------------------
export async function signInWithGooglePopup(): Promise<User | null> {
  try {
    const res = await signInWithPopup(auth, googleProvider);
    return res.user;
  } catch (err) {
    console.warn('Google Popup failed, checking fallback:', err);
    throw err;
  }
}

export async function signInWithEmail(email: string, pass: string): Promise<User | null> {
  try {
    const res = await signInWithEmailAndPassword(auth, email, pass);
    return res.user;
  } catch (err) {
    console.warn('Email sign in error:', err);
    throw err;
  }
}

export async function signUpWithEmail(email: string, pass: string): Promise<User | null> {
  try {
    const res = await createUserWithEmailAndPassword(auth, email, pass);
    return res.user;
  } catch (err) {
    console.warn('Email sign up error:', err);
    throw err;
  }
}

export async function logOut(): Promise<void> {
  try {
    await fbSignOut(auth);
  } catch (err) {
    console.warn('Sign out error:', err);
  }
}

