import React, { useState, useEffect } from 'react';
import { User } from 'firebase/auth';
import {
  User as UserIcon,
  ShieldCheck,
  CreditCard,
  Calendar,
  LogOut,
  LogIn,
  CheckCircle2,
  FileCheck,
  AlertCircle,
  Zap,
  Leaf,
  Fuel,
  Phone,
  Mail,
  MapPin,
  ChevronRight,
  ShieldAlert,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import { Booking } from '../types/ev';
import { navigateTo } from '../lib/router';
import { isUserAdmin } from '../lib/firebase';

interface AccountPageProps {
  user: User | null;
  bookings: Booking[];
  onOpenAuthModal: () => void;
  onSignOut: () => Promise<void>;
  onDemoLogin?: (type: 'rider' | 'admin') => void;
}

export const AccountPage: React.FC<AccountPageProps> = ({
  user,
  bookings,
  onOpenAuthModal,
  onSignOut,
  onDemoLogin,
}) => {
  const [phone, setPhone] = useState<string>('');
  const [drivingLicense, setDrivingLicense] = useState<string>('');
  const [city, setCity] = useState<string>('Mumbai');
  const [savedSuccess, setSavedSuccess] = useState(false);

  // Load saved local profile preferences if any
  useEffect(() => {
    if (user?.uid) {
      try {
        const stored = localStorage.getItem(`lilypad_profile_${user.uid}`);
        if (stored) {
          const parsed = JSON.parse(stored);
          if (parsed.phone) setPhone(parsed.phone);
          if (parsed.drivingLicense) setDrivingLicense(parsed.drivingLicense);
          if (parsed.city) setCity(parsed.city);
        }
      } catch (err) {
        console.warn('Profile parse error:', err);
      }
    }
  }, [user]);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (user?.uid) {
      try {
        localStorage.setItem(
          `lilypad_profile_${user.uid}`,
          JSON.stringify({ phone, drivingLicense, city })
        );
        setSavedSuccess(true);
        setTimeout(() => setSavedSuccess(false), 3000);
      } catch (err) {
        console.warn('Failed to save profile locally:', err);
      }
    }
  };

  const isAdmin = isUserAdmin(user?.email);
  const activeBookings = bookings.filter((b) => b.status === 'Active' || b.status === 'Confirmed');
  const completedBookings = bookings.filter((b) => b.status === 'Completed');

  // Eco impact metrics
  const totalDaysRented = bookings.reduce((sum, b) => sum + (b.durationDays || 1), 0);
  const estimatedKmDriven = totalDaysRented * 45; // avg 45 km/day
  const fuelCostSaved = Math.round(estimatedKmDriven * 2.8); // ₹2.8/km vs petrol
  const co2AvoidedKg = Math.round(estimatedKmDriven * 0.11); // ~110g/km avoided

  if (!user) {
    return (
      <div className="min-h-screen bg-[#0A0A0B] text-white py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md mx-auto bg-[#141416] border border-white/10 rounded-3xl p-8 sm:p-10 text-center shadow-2xl">
          <div className="w-16 h-16 rounded-2xl bg-[#D4FF00]/10 border border-[#D4FF00]/20 text-[#D4FF00] flex items-center justify-center mx-auto mb-6">
            <UserIcon className="w-8 h-8" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight mb-2">
            Rider Account
          </h1>
          <p className="text-sm text-neutral-400 mb-8 leading-relaxed">
            Sign in to view your bookings, verify your driving license for instant approvals, and track your zero-emission green kilometers.
          </p>

          <button
            type="button"
            onClick={onOpenAuthModal}
            className="w-full py-3.5 px-6 rounded-xl bg-[#D4FF00] text-[#0A0A0B] font-bold text-sm tracking-wide uppercase hover:bg-[#c2ea00] transition-all shadow-[0_0_20px_rgba(212,255,0,0.25)] flex items-center justify-center gap-2 cursor-pointer mb-4"
          >
            <LogIn className="w-4 h-4" />
            <span>Sign In / Register</span>
          </button>

          {onDemoLogin && (
            <div className="pt-4 border-t border-white/10 flex flex-col gap-2.5">
              <span className="text-xs uppercase font-semibold text-neutral-500">Quick Testing Modes</span>
              <button
                type="button"
                onClick={() => onDemoLogin('rider')}
                className="py-2.5 px-4 rounded-xl bg-white/5 hover:bg-white/10 text-white text-xs font-semibold border border-white/10 transition-colors flex items-center justify-center gap-2"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#D4FF00]" />
                <span>Continue as Demo Rider (Arjun Sharma)</span>
              </button>
              <button
                type="button"
                onClick={() => onDemoLogin('admin')}
                className="py-2.5 px-4 rounded-xl bg-white/5 hover:bg-white/10 text-white text-xs font-semibold border border-white/10 transition-colors flex items-center justify-center gap-2"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-lime-400" />
                <span>Continue as Fleet Admin (ftcmehta@gmail.com)</span>
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0A0A0B] text-white py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Profile Header */}
        <div className="bg-[#141416] border border-white/10 rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-tr from-[#D4FF00] to-emerald-400 text-[#0A0A0B] flex items-center justify-center font-black text-2xl sm:text-3xl shadow-lg">
              {user.displayName ? user.displayName.charAt(0).toUpperCase() : user.email?.charAt(0).toUpperCase() || 'R'}
            </div>
            <div>
              <div className="flex items-center gap-3 flex-wrap">
                <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
                  {user.displayName || 'Lilypad Rider'}
                </h1>
                {isAdmin && (
                  <span className="px-2.5 py-0.5 rounded-full bg-[#D4FF00]/15 text-[#D4FF00] border border-[#D4FF00]/30 text-xs font-extrabold tracking-wider uppercase">
                    Fleet Admin
                  </span>
                )}
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 text-xs font-bold flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3" />
                  Verified Rider
                </span>
              </div>
              <p className="text-sm text-neutral-400 mt-1 flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-neutral-500" />
                {user.email}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 w-full md:w-auto">
            {isAdmin && (
              <button
                type="button"
                onClick={() => navigateTo('/admin')}
                className="flex-1 md:flex-initial py-2.5 px-4 rounded-xl bg-[#D4FF00] text-[#0A0A0B] font-bold text-xs uppercase tracking-wider hover:bg-[#c2ea00] transition-colors flex items-center justify-center gap-2"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Admin Console</span>
              </button>
            )}
            <button
              type="button"
              onClick={onSignOut}
              className="flex-1 md:flex-initial py-2.5 px-4 rounded-xl bg-white/5 hover:bg-white/10 text-neutral-300 hover:text-white border border-white/10 text-xs font-semibold transition-colors flex items-center justify-center gap-2"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        {/* Green Impact Banner */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-[#141416] border border-white/10 rounded-2xl p-5 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-[#D4FF00]/10 border border-[#D4FF00]/20 text-[#D4FF00] flex items-center justify-center shrink-0">
              <Zap className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xs text-neutral-400 uppercase tracking-wider font-semibold">Clean Distance</span>
              <p className="text-2xl font-black text-white">{estimatedKmDriven} km</p>
              <span className="text-[11px] text-neutral-500">Zero tailpipe emissions</span>
            </div>
          </div>

          <div className="bg-[#141416] border border-white/10 rounded-2xl p-5 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
              <Fuel className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xs text-neutral-400 uppercase tracking-wider font-semibold">Fuel Cost Saved</span>
              <p className="text-2xl font-black text-[#D4FF00]">₹{fuelCostSaved.toLocaleString('en-IN')}</p>
              <span className="text-[11px] text-neutral-500">vs petrol at ₹106/L</span>
            </div>
          </div>

          <div className="bg-[#141416] border border-white/10 rounded-2xl p-5 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-teal-500/10 border border-teal-500/20 text-teal-400 flex items-center justify-center shrink-0">
              <Leaf className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xs text-neutral-400 uppercase tracking-wider font-semibold">CO₂ Offset</span>
              <p className="text-2xl font-black text-emerald-400">{co2AvoidedKg} kg</p>
              <span className="text-[11px] text-neutral-500">Green mobility score</span>
            </div>
          </div>
        </div>

        {/* Two-column layout: KYC / Info & Quick Bookings */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column: KYC & Rider Credentials */}
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-[#141416] border border-white/10 rounded-3xl p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold flex items-center gap-2">
                  <FileCheck className="w-5 h-5 text-[#D4FF00]" />
                  <span>Rider KYC & License</span>
                </h2>
                <span className="text-[11px] px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 font-semibold">
                  Active
                </span>
              </div>
              <p className="text-xs text-neutral-400 mb-5 leading-relaxed">
                A valid Indian Driving License (Two-wheeler with/without gear) is required at vehicle pickup for EV scooters & bikes.
              </p>

              <form onSubmit={handleSaveProfile} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-1.5">
                    Driving License Number
                  </label>
                  <input
                    type="text"
                    value={drivingLicense}
                    onChange={(e) => setDrivingLicense(e.target.value.toUpperCase())}
                    placeholder="MH-01-2022-0012345"
                    className="w-full bg-[#1c1c1f] border border-white/10 focus:border-[#D4FF00] rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-neutral-500 focus:outline-none transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-1.5">
                    Contact Phone Number
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full bg-[#1c1c1f] border border-white/10 focus:border-[#D4FF00] rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-neutral-500 focus:outline-none transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-1.5">
                    Preferred City Hub
                  </label>
                  <select
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full bg-[#1c1c1f] border border-white/10 focus:border-[#D4FF00] rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none transition-colors"
                  >
                    <option value="Mumbai">Mumbai</option>
                    <option value="Bengaluru">Bengaluru</option>
                    <option value="Delhi NCR">Delhi NCR</option>
                    <option value="Pune">Pune</option>
                    <option value="Goa">Goa</option>
                  </select>
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 px-4 rounded-xl bg-[#D4FF00] text-[#0A0A0B] font-bold text-xs uppercase tracking-wider hover:bg-[#c2ea00] transition-colors cursor-pointer"
                >
                  Save Profile Info
                </button>

                {savedSuccess && (
                  <p className="text-xs text-emerald-400 text-center font-medium">
                    ✓ Profile credentials updated successfully
                  </p>
                )}
              </form>
            </div>

            {/* Quick Guidelines */}
            <div className="bg-[#141416] border border-white/10 rounded-3xl p-6">
              <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#D4FF00]" />
                <span>Rental Inclusions</span>
              </h3>
              <ul className="text-xs text-neutral-400 space-y-2.5">
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#D4FF00]" />
                  <span>1 ISI-certified premium helmet provided free</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#D4FF00]" />
                  <span>24x7 Roadside Assistance & breakdown towing</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#D4FF00]" />
                  <span>Free home charging cable + dock adapter</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#D4FF00]" />
                  <span>Comprehensive third-party liability insurance</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Right Column: Bookings Overview */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-[#141416] border border-white/10 rounded-3xl p-6 sm:p-8">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-xl font-bold flex items-center gap-2.5">
                    <Calendar className="w-5 h-5 text-[#D4FF00]" />
                    <span>Active & Upcoming Rentals</span>
                  </h2>
                  <p className="text-xs text-neutral-400 mt-1">
                    Manage current bookings, view pickup locations, and roadside helpline
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => navigateTo('/bookings')}
                  className="text-xs font-bold text-[#D4FF00] hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <span>View All ({bookings.length})</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {activeBookings.length === 0 ? (
                <div className="border border-dashed border-white/15 rounded-2xl p-8 text-center bg-white/[0.02]">
                  <p className="text-sm text-neutral-400 mb-4">You have no active or upcoming EV rentals.</p>
                  <button
                    type="button"
                    onClick={() => navigateTo('/vehicles')}
                    className="py-2.5 px-5 rounded-xl bg-[#D4FF00] text-[#0A0A0B] text-xs font-bold uppercase tracking-wider hover:bg-[#c2ea00] transition-colors inline-flex items-center gap-2 cursor-pointer"
                  >
                    <span>Browse Fleet</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {activeBookings.map((b) => (
                    <div
                      key={b.id}
                      className="bg-[#1c1c1f] border border-white/10 rounded-2xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                    >
                      <div className="flex items-center gap-4">
                        <img
                          src={b.vehicleImage}
                          alt={b.vehicleName}
                          className="w-16 h-16 rounded-xl object-cover bg-neutral-900 border border-white/10"
                        />
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-base text-white">{b.vehicleName}</span>
                            <span className="text-xs font-mono font-bold text-[#D4FF00]">#{b.orderNumber || b.bookingNumber}</span>
                            <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-[#D4FF00]/15 text-[#D4FF00] border border-[#D4FF00]/30">
                              {b.status}
                            </span>
                          </div>
                          <p className="text-xs text-neutral-400 mt-1 flex items-center gap-1.5">
                            <MapPin className="w-3.5 h-3.5 text-neutral-500" />
                            <span>{b.pickupLocation} · {b.totalDays || b.durationDays} Days</span>
                          </p>
                          <p className="text-xs text-neutral-500 mt-0.5">
                            {b.startDate} to {b.endDate}
                          </p>
                        </div>
                      </div>

                      <div className="flex sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto pt-3 sm:pt-0 border-t sm:border-t-0 border-white/10 gap-1">
                        <span className="text-base font-black text-[#D4FF00]">
                          ₹{(b.totalInr || b.totalAmountInr || 0).toLocaleString('en-IN')}
                        </span>
                        <button
                          type="button"
                          onClick={() => navigateTo('/bookings')}
                          className="text-xs text-neutral-300 hover:text-white underline cursor-pointer"
                        >
                          Booking Details
                        </button>
                      </div>

                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div
                onClick={() => navigateTo('/vehicles')}
                className="bg-[#141416] hover:bg-[#1a1a1e] border border-white/10 rounded-2xl p-5 transition-colors cursor-pointer group"
              >
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-bold text-sm text-white group-hover:text-[#D4FF00] transition-colors">
                    Rent Another EV
                  </h3>
                  <ChevronRight className="w-4 h-4 text-neutral-500 group-hover:text-[#D4FF00] transition-colors" />
                </div>
                <p className="text-xs text-neutral-400">
                  Explore top electric scooters and bikes across Mumbai, Bengaluru, Delhi & Pune.
                </p>
              </div>

              <div
                onClick={() => navigateTo('/contact')}
                className="bg-[#141416] hover:bg-[#1a1a1e] border border-white/10 rounded-2xl p-5 transition-colors cursor-pointer group"
              >
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-bold text-sm text-white group-hover:text-[#D4FF00] transition-colors">
                    24x7 Roadside Support
                  </h3>
                  <Phone className="w-4 h-4 text-neutral-500 group-hover:text-[#D4FF00] transition-colors" />
                </div>
                <p className="text-xs text-neutral-400">
                  Immediate emergency breakdown, flat tyre assistance or swap station support.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
