import { useState, FC } from 'react';
import {
  Zap,
  Calendar,
  User as UserIcon,
  Shield,
  Menu,
  X,
  MapPin,
  ChevronRight,
  LogOut,
} from 'lucide-react';
import { User } from 'firebase/auth';
import { navigateTo } from '../lib/router';
import { CITIES } from '../data/seedVehicles';

interface HeaderProps {
  currentUser: User | null;
  isAdmin: boolean;
  activePath: string;
  onOpenAuthModal?: () => void;
  onSignOut?: () => void;
  bookingCount?: number;
}

export const Header: FC<HeaderProps> = ({
  currentUser,
  isAdmin,
  activePath,
  onOpenAuthModal,
  onSignOut,
  bookingCount = 0,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNav = (path: string) => {
    setMobileMenuOpen(false);
    navigateTo(path);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#0A0A0B]/95 backdrop-blur-md border-b border-white/10 text-white select-none">
      {/* Top micro banner */}
      <div className="bg-[#D4FF00] text-[#0A0A0B] px-4 py-1.5 text-center text-[11px] sm:text-xs font-bold tracking-wide uppercase flex items-center justify-center gap-2">
        <Zap className="w-3.5 h-3.5 fill-[#0A0A0B]" />
        <span>Zero Emissions · No Fuel Costs · Free Helmet & Roadside Assistance Included</span>
      </div>

      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between gap-4">
        {/* Brand Logo */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => handleNav('/')}
            className="flex items-center gap-2.5 text-left group cursor-pointer"
            aria-label="Lilypad EV Rentals Home"
          >
            <div className="w-10 h-10 rounded-xl bg-[#D4FF00] flex items-center justify-center text-[#0A0A0B] shadow-[0_0_20px_rgba(212,255,0,0.35)] transition-transform group-hover:scale-105">
              <Zap className="w-6 h-6 fill-[#0A0A0B]" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-display font-black text-xl sm:text-2xl tracking-tight text-white group-hover:text-[#D4FF00] transition-colors">
                  LILYPAD
                </span>
                <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-bold bg-[#D4FF00]/15 text-[#D4FF00] border border-[#D4FF00]/30 uppercase">
                  EV
                </span>
              </div>
              <p className="text-[10px] font-mono tracking-wider text-gray-400 -mt-1 hidden sm:block">
                FLEET RENTALS INDIA
              </p>
            </div>
          </button>
        </div>

        {/* Desktop Navigation Links */}
        <nav aria-label="Main Navigation" className="hidden lg:flex items-center gap-7 text-sm font-semibold tracking-wide">
          <button
            type="button"
            onClick={() => handleNav('/vehicles')}
            className={`transition-colors cursor-pointer ${
              activePath === '/vehicles' ? 'text-[#D4FF00]' : 'text-gray-300 hover:text-white'
            }`}
          >
            Explore Fleet
          </button>

          <button
            type="button"
            onClick={() => handleNav('/vehicles?category=Scooter')}
            className="text-gray-300 hover:text-white transition-colors cursor-pointer"
          >
            Scooters
          </button>

          <button
            type="button"
            onClick={() => handleNav('/vehicles?category=Bike')}
            className="text-gray-300 hover:text-white transition-colors cursor-pointer"
          >
            Motorcycles
          </button>

          <button
            type="button"
            onClick={() => handleNav('/about')}
            className={`transition-colors cursor-pointer ${
              activePath === '/about' ? 'text-[#D4FF00]' : 'text-gray-300 hover:text-white'
            }`}
          >
            How It Works
          </button>

          <button
            type="button"
            onClick={() => handleNav('/contact')}
            className={`transition-colors cursor-pointer ${
              activePath === '/contact' ? 'text-[#D4FF00]' : 'text-gray-300 hover:text-white'
            }`}
          >
            Support & Hubs
          </button>
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2.5 sm:gap-3.5">
          {/* My Bookings link */}
          <button
            type="button"
            onClick={() => handleNav('/bookings')}
            className={`hidden sm:inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold uppercase tracking-wider border transition-colors cursor-pointer ${
              activePath === '/bookings'
                ? 'bg-[#18181B] border-[#D4FF00] text-[#D4FF00]'
                : 'bg-white/5 border-white/15 text-gray-200 hover:border-white/30 hover:text-white'
            }`}
          >
            <Calendar className="w-3.5 h-3.5 text-[#D4FF00]" />
            <span>My Bookings</span>
            {bookingCount > 0 && (
              <span className="w-5 h-5 rounded-full bg-[#D4FF00] text-[#0A0A0B] text-[10px] font-black flex items-center justify-center tabular-nums">
                {bookingCount}
              </span>
            )}
          </button>

          {/* Admin link (if admin) */}
          {isAdmin && (
            <button
              type="button"
              onClick={() => handleNav('/admin')}
              className={`hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold uppercase tracking-wider border transition-colors cursor-pointer ${
                activePath === '/admin'
                  ? 'bg-[#D4FF00] text-[#0A0A0B] border-[#D4FF00]'
                  : 'bg-[#D4FF00]/10 border-[#D4FF00]/40 text-[#D4FF00] hover:bg-[#D4FF00]/20'
              }`}
            >
              <Shield className="w-3.5 h-3.5" />
              <span>Admin</span>
            </button>
          )}

          {/* Account / User state */}
          {currentUser ? (
            <button
              type="button"
              onClick={() => handleNav('/account')}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-white/15 bg-white/5 text-xs font-bold text-white hover:border-[#D4FF00] transition-colors cursor-pointer"
            >
              <div className="w-5 h-5 rounded-full bg-[#D4FF00] text-[#0A0A0B] flex items-center justify-center text-[10px] font-black">
                {currentUser.displayName ? currentUser.displayName[0].toUpperCase() : 'U'}
              </div>
              <span className="hidden md:inline max-w-[120px] truncate">
                {currentUser.displayName || currentUser.email?.split('@')[0]}
              </span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => (onOpenAuthModal ? onOpenAuthModal() : handleNav('/account'))}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-white/15 bg-white/5 text-xs font-bold text-white hover:border-[#D4FF00] hover:text-[#D4FF00] transition-colors cursor-pointer"
            >
              <UserIcon className="w-3.5 h-3.5" />
              <span>Sign In</span>
            </button>
          )}

          {/* Book EV primary button */}
          <button
            type="button"
            onClick={() => handleNav('/vehicles')}
            className="px-4 py-2 sm:px-5 sm:py-2.5 rounded-xl bg-[#D4FF00] hover:bg-[#c4ed00] text-[#0A0A0B] text-xs font-black uppercase tracking-wider transition-all duration-200 shadow-[0_0_20px_rgba(212,255,0,0.3)] hover:scale-105 active:scale-95 cursor-pointer"
          >
            Rent an EV
          </button>

          {/* Mobile hamburger */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((o) => !o)}
            className="lg:hidden w-10 h-10 rounded-xl border border-white/15 flex items-center justify-center text-white hover:border-[#D4FF00] cursor-pointer"
            aria-label="Toggle Navigation Menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-white/10 bg-[#0A0A0B] px-5 py-6 space-y-4 animate-in slide-in-from-top-4 duration-200">
          <div className="grid grid-cols-2 gap-2 text-xs font-bold uppercase tracking-wider">
            <button
              type="button"
              onClick={() => handleNav('/vehicles')}
              className="p-3 rounded-xl bg-white/5 border border-white/10 text-left text-white hover:border-[#D4FF00] cursor-pointer"
            >
              All EV Fleet
            </button>
            <button
              type="button"
              onClick={() => handleNav('/bookings')}
              className="p-3 rounded-xl bg-white/5 border border-white/10 text-left text-[#D4FF00] hover:border-[#D4FF00] flex items-center justify-between cursor-pointer"
            >
              <span>My Bookings</span>
              {bookingCount > 0 && (
                <span className="w-5 h-5 rounded-full bg-[#D4FF00] text-[#0A0A0B] text-[10px] font-black flex items-center justify-center">
                  {bookingCount}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => handleNav('/vehicles?category=Scooter')}
              className="p-3 rounded-xl bg-white/5 border border-white/10 text-left text-white hover:border-[#D4FF00] cursor-pointer"
            >
              Scooters
            </button>
            <button
              type="button"
              onClick={() => handleNav('/vehicles?category=Bike')}
              className="p-3 rounded-xl bg-white/5 border border-white/10 text-left text-white hover:border-[#D4FF00] cursor-pointer"
            >
              Bikes
            </button>
          </div>

          <div className="pt-2 border-t border-white/10">
            <p className="text-[11px] font-mono uppercase tracking-wider text-gray-400 mb-2">
              Popular Rental Hubs
            </p>
            <div className="flex flex-wrap gap-2">
              {CITIES.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => handleNav(`/vehicles?location=${encodeURIComponent(c)}`)}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium bg-white/5 border border-white/10 text-gray-200 hover:text-white hover:border-[#D4FF00] flex items-center gap-1 cursor-pointer"
                >
                  <MapPin className="w-3 h-3 text-[#D4FF00]" />
                  <span>{c}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="pt-2 border-t border-white/10 flex flex-col gap-2">
            <button
              type="button"
              onClick={() => handleNav('/about')}
              className="text-left text-xs font-medium text-gray-300 hover:text-white py-1.5"
            >
              How It Works & Pricing
            </button>
            <button
              type="button"
              onClick={() => handleNav('/contact')}
              className="text-left text-xs font-medium text-gray-300 hover:text-white py-1.5"
            >
              Hub Locations & Contact
            </button>
            {isAdmin && (
              <button
                type="button"
                onClick={() => handleNav('/admin')}
                className="text-left text-xs font-bold text-[#D4FF00] py-1.5 flex items-center gap-1.5"
              >
                <Shield className="w-3.5 h-3.5" />
                <span>Admin Fleet Console</span>
              </button>
            )}
            {currentUser && onSignOut && (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onSignOut();
                }}
                className="text-left text-xs font-medium text-red-400 hover:text-red-300 py-1.5 flex items-center gap-1.5"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
