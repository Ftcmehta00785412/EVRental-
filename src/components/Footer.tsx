import { FC } from 'react';
import { Zap, ShieldCheck, Phone, Mail, MapPin, Award, CheckCircle2 } from 'lucide-react';
import { navigateTo } from '../lib/router';
import { CITIES } from '../data/seedVehicles';

export const Footer: FC = () => {
  return (
    <footer className="bg-[#080809] border-t border-white/10 text-white select-none">
      {/* Trust & Guarantee Strip */}
      <div className="border-b border-white/10 py-10 bg-white/[0.02]">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-[#D4FF00]/10 border border-[#D4FF00]/30 flex items-center justify-center shrink-0">
                <Zap className="w-5 h-5 text-[#D4FF00]" />
              </div>
              <div>
                <h4 className="text-sm font-bold uppercase tracking-wider text-white">100% Electric Fleet</h4>
                <p className="text-xs text-gray-400 mt-1 leading-relaxed">
                  Zero tailpipe emissions. Cut urban travel fuel costs by up to 85% per kilometer.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-[#D4FF00]/10 border border-[#D4FF00]/30 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-5 h-5 text-[#D4FF00]" />
              </div>
              <div>
                <h4 className="text-sm font-bold uppercase tracking-wider text-white">Instant Deposit Refund</h4>
                <p className="text-xs text-gray-400 mt-1 leading-relaxed">
                  Fast automatic refund of your security deposit directly to your original bank account upon return.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-[#D4FF00]/10 border border-[#D4FF00]/30 flex items-center justify-center shrink-0">
                <Award className="w-5 h-5 text-[#D4FF00]" />
              </div>
              <div>
                <h4 className="text-sm font-bold uppercase tracking-wider text-white">Free Helmets & Roadside</h4>
                <p className="text-xs text-gray-400 mt-1 leading-relaxed">
                  Complimentary ISI-certified helmets and 24/7 pan-city roadside puncture & breakdown assistance.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-[#D4FF00]/10 border border-[#D4FF00]/30 flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-5 h-5 text-[#D4FF00]" />
              </div>
              <div>
                <h4 className="text-sm font-bold uppercase tracking-wider text-white">Flexible Rental Plans</h4>
                <p className="text-xs text-gray-400 mt-1 leading-relaxed">
                  Rent daily from ₹299/day or save over 25% with weekly and monthly commuter subscription tiers.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Content */}
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          {/* Brand Column */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#D4FF00] flex items-center justify-center text-[#0A0A0B]">
                <Zap className="w-5 h-5 fill-[#0A0A0B]" />
              </div>
              <span className="font-display font-black text-2xl tracking-tight text-white">
                LILYPAD <span className="text-[#D4FF00]">EV</span>
              </span>
            </div>
            <p className="text-xs text-gray-400 leading-relaxed max-w-sm">
              India’s next-generation electric mobility rental platform. We make premium electric two-wheelers accessible for daily city commutes, weekend road trips, and gig deliveries with zero maintenance headaches.
            </p>
            <div className="flex items-center gap-4 text-xs font-mono text-gray-400 pt-2">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#D4FF00]" />
                Operating in 5+ Metros
              </span>
              <span>·</span>
              <span className="inline-flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-[#D4FF00]" />
                24x7 Helpline
              </span>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-3">
            <h5 className="font-mono text-xs font-bold uppercase tracking-wider text-[#D4FF00]">
              Fleet & Categories
            </h5>
            <ul className="space-y-2 text-xs text-gray-400">
              <li>
                <button type="button" onClick={() => navigateTo('/vehicles')} className="hover:text-white transition-colors cursor-pointer">
                  All Electric Two-Wheelers
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigateTo('/vehicles?category=Scooter')} className="hover:text-white transition-colors cursor-pointer">
                  Electric Scooters (Ather, Ola, TVS)
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigateTo('/vehicles?category=Bike')} className="hover:text-white transition-colors cursor-pointer">
                  Electric Motorcycles (Ultraviolette, Revolt)
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigateTo('/vehicles?category=E-Cycle')} className="hover:text-white transition-colors cursor-pointer">
                  Electric Cycles (EMotorad)
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigateTo('/about')} className="hover:text-white transition-colors cursor-pointer">
                  Weekly & Monthly Subscription Rates
                </button>
              </li>
            </ul>
          </div>

          {/* Rental Hubs */}
          <div className="space-y-3">
            <h5 className="font-mono text-xs font-bold uppercase tracking-wider text-[#D4FF00]">
              Rental Hubs
            </h5>
            <ul className="space-y-2 text-xs text-gray-400">
              {CITIES.map((city) => (
                <li key={city}>
                  <button
                    type="button"
                    onClick={() => navigateTo(`/vehicles?location=${encodeURIComponent(city)}`)}
                    className="hover:text-white transition-colors cursor-pointer flex items-center gap-1.5"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-[#D4FF00]" />
                    <span>{city} Fleet Hub</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Policies & Support */}
          <div className="space-y-3">
            <h5 className="font-mono text-xs font-bold uppercase tracking-wider text-[#D4FF00]">
              Trust & Legal
            </h5>
            <ul className="space-y-2 text-xs text-gray-400">
              <li>
                <button type="button" onClick={() => navigateTo('/terms')} className="hover:text-white transition-colors cursor-pointer">
                  Rental Terms & Agreement
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigateTo('/privacy-policy')} className="hover:text-white transition-colors cursor-pointer">
                  Privacy Policy & Data Security
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigateTo('/refund-policy')} className="hover:text-white transition-colors cursor-pointer">
                  Cancellation & Refund Policy
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigateTo('/contact')} className="hover:text-white transition-colors cursor-pointer">
                  Customer Care & Station Locator
                </button>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-white/10 py-6 bg-[#060607]">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-gray-500">
          <p>© {new Date().getFullYear()} Lilypad EV Fleet Rentals Pvt. Ltd. All rights reserved.</p>
          <div className="flex items-center gap-6 font-mono text-[11px]">
            <span>Prices in INR (₹)</span>
            <span>·</span>
            <span>Security Deposits 100% Refundable</span>
            <span>·</span>
            <span className="text-[#D4FF00]">Green Clean Mobility</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
