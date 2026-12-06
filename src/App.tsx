import React, { useState, useEffect, useCallback } from 'react';
import { User, onAuthStateChanged } from 'firebase/auth';
import {
  auth,
  isUserAdmin,
  getVehiclesFromFirestore,
  getBookingsForUser,
  getAllBookings,
  logOut,
} from './lib/firebase';
import { Vehicle, Booking } from './types/ev';
import { parseRoute, RouteView, navigateTo } from './lib/router';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { HomePage } from './components/HomePage';
import { VehiclesPage } from './components/VehiclesPage';
import { VehicleDetailPage } from './components/VehicleDetailPage';
import { BookingsPage } from './components/BookingsPage';
import { AccountPage } from './components/AccountPage';
import { AdminPage } from './components/AdminPage';
import { StaticPages, StaticPageSlug } from './components/StaticPages';
import { AuthModal } from './components/AuthModal';

export function App() {
  const [route, setRoute] = useState<RouteView>(() =>
    parseRoute(window.location.pathname, window.location.search)
  );
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [simulatedUser, setSimulatedUser] = useState<User | null>(null);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [loadingInitial, setLoadingInitial] = useState(true);

  // Sync route state on popstate events
  useEffect(() => {
    const handlePopState = () => {
      setRoute(parseRoute(window.location.pathname, window.location.search));
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Listen to Firebase Auth state
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      if (user) {
        setCurrentUser(user);
        setSimulatedUser(null);
      } else {
        setCurrentUser(null);
      }
      setLoadingInitial(false);
    });
    return () => unsub();
  }, []);

  // Fetch Fleet Vehicles
  const refreshVehicles = useCallback(async () => {
    try {
      const data = await getVehiclesFromFirestore();
      setVehicles(data);
    } catch (err) {
      console.warn('Failed to load vehicles:', err);
    }
  }, []);

  useEffect(() => {
    refreshVehicles();
  }, [refreshVehicles]);

  // Active user (Firebase user or simulated test user)
  const activeUser = currentUser || simulatedUser;
  const isAdmin = isUserAdmin(activeUser?.email);

  // Fetch Bookings for Active User
  const refreshBookings = useCallback(async () => {
    if (activeUser?.uid) {
      try {
        const b = await getBookingsForUser(activeUser.uid);
        setBookings(b);
      } catch (err) {
        console.warn('Failed to load bookings:', err);
      }
    } else {
      // In guest or local mode, load recent local bookings
      try {
        const all = await getAllBookings();
        setBookings(all.slice(0, 5));
      } catch {
        setBookings([]);
      }
    }
  }, [activeUser]);

  useEffect(() => {
    refreshBookings();
  }, [refreshBookings]);

  // Demo Login Handler for effortless instant testing
  const handleDemoLogin = (type: 'rider' | 'admin') => {
    if (type === 'rider') {
      const mockRider = {
        uid: 'demo-rider-123',
        email: 'arjun.sharma@example.com',
        displayName: 'Arjun Sharma',
        photoURL: null,
      } as unknown as User;
      setSimulatedUser(mockRider);
    } else {
      const mockAdmin = {
        uid: 'demo-admin-999',
        email: 'ftcmehta@gmail.com',
        displayName: 'Fleet Operations (FTC Mehta)',
        photoURL: null,
      } as unknown as User;
      setSimulatedUser(mockAdmin);
    }
  };

  const handleSignOut = async () => {
    setSimulatedUser(null);
    await logOut();
    setBookings([]);
  };

  const handleBookingCreated = (newBooking: Booking) => {
    setBookings((prev) => [newBooking, ...prev]);
    navigateTo('/bookings');
  };

  return (
    <div className="min-h-screen bg-[#0A0A0B] text-white flex flex-col font-sans selection:bg-[#D4FF00] selection:text-[#0A0A0B]">
      {/* Header */}
      <Header
        currentUser={activeUser}
        isAdmin={isAdmin}
        activePath={window.location.pathname}
        onOpenAuthModal={() => setAuthModalOpen(true)}
        onSignOut={handleSignOut}
        bookingCount={bookings.length}
      />

      {/* Main View Router */}
      <main className="flex-1">
        {route.page === 'home' && (
          <HomePage
            vehicles={vehicles}
            onSelectVehicle={(v) => navigateTo(`/vehicle/${v.slug}`)}
          />
        )}

        {route.page === 'vehicles' && (
          <VehiclesPage
            vehicles={vehicles}
            initialLocation={route.location}
            initialCategory={route.category}
            initialStartDate={route.startDate}
            initialEndDate={route.endDate}
            onSelectVehicle={(v) => navigateTo(`/vehicle/${v.slug}`)}
          />
        )}

        {route.page === 'vehicle-detail' && (
          <VehicleDetailPage
            slug={route.slug}
            vehicles={vehicles}
            currentUser={activeUser}
            onBookingSuccess={handleBookingCreated}
          />
        )}

        {route.page === 'bookings' && (
          <BookingsPage
            bookings={bookings}
            onRefreshBookings={refreshBookings}
          />
        )}

        {route.page === 'account' && (
          <AccountPage
            user={activeUser}
            bookings={bookings}
            onOpenAuthModal={() => setAuthModalOpen(true)}
            onSignOut={handleSignOut}
            onDemoLogin={handleDemoLogin}
          />
        )}

        {route.page === 'admin' && (
          <AdminPage
            currentUser={activeUser}
            vehicles={vehicles}
            onRefreshVehicles={refreshVehicles}
            onOpenAuthModal={() => setAuthModalOpen(true)}
            onDemoLogin={handleDemoLogin}
          />
        )}

        {route.page === 'static' && (
          <StaticPages page={route.slug as StaticPageSlug} />
        )}
      </main>

      {/* Footer */}
      <Footer />

      {/* Global Auth Modal */}
      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onDemoLogin={handleDemoLogin}
      />
    </div>
  );
}

export default App;
