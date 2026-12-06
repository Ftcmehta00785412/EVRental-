import React, { useState } from 'react';
import {
  ArrowLeft,
  Zap,
  ShieldCheck,
  CheckCircle2,
  Mail,
  MapPin,
  Phone,
  Clock,
  AlertTriangle,
  RotateCcw,
  FileText,
  Send,
  Building,
} from 'lucide-react';
import { navigateTo } from '../lib/router';
import { CITIES } from '../data/seedVehicles';

export type StaticPageSlug = 'about' | 'contact' | 'terms' | 'privacy-policy' | 'refund-policy';

interface StaticPagesProps {
  page: StaticPageSlug;
}

export const StaticPages: React.FC<StaticPagesProps> = ({ page }) => {
  const [contactForm, setContactForm] = useState({
    name: '',
    email: '',
    phone: '',
    city: 'Mumbai',
    topic: 'Booking Inquiry',
    message: '',
  });
  const [contactSent, setContactSent] = useState(false);

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setContactSent(true);
    setTimeout(() => {
      setContactSent(false);
      setContactForm({
        name: '',
        email: '',
        phone: '',
        city: 'Mumbai',
        topic: 'Booking Inquiry',
        message: '',
      });
    }, 4000);
  };

  return (
    <div className="min-h-screen bg-[#0A0A0B] text-white py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Navigation Breadcrumb */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigateTo('/')}
            className="flex items-center gap-2 text-xs font-bold text-neutral-400 hover:text-white transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Home</span>
          </button>
        </div>

        {/* ===================== ABOUT PAGE ===================== */}
        {page === 'about' && (
          <div className="bg-[#141416] border border-white/10 rounded-3xl p-6 sm:p-10 space-y-8">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#D4FF00]/10 border border-[#D4FF00]/20 text-[#D4FF00] text-xs font-bold uppercase tracking-wider mb-3">
                <Zap className="w-3.5 h-3.5" />
                <span>Our Vision</span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-white">
                Accelerating India’s Clean Mobility Revolution
              </h1>
              <p className="text-neutral-400 text-sm sm:text-base mt-3 leading-relaxed">
                Lilypad EV is India’s premier electric vehicle rental aggregator, inspired by sustainable European micro-mobility standards and engineered specifically for Indian urban roads. We empower commuters, delivery entrepreneurs, weekend explorers, and tourists to experience world-class EV performance without the burden of vehicle ownership, high maintenance, or soaring petrol expenses.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-white/10">
              <div className="p-5 rounded-2xl bg-white/[0.02] border border-white/10">
                <span className="text-3xl font-black text-[#D4FF00]">500k+</span>
                <p className="text-xs font-bold text-white mt-1">Zero-Emission Kilometers</p>
                <p className="text-[11px] text-neutral-400 mt-1">Clocked across Mumbai, Bengaluru & Delhi hubs</p>
              </div>
              <div className="p-5 rounded-2xl bg-white/[0.02] border border-white/10">
                <span className="text-3xl font-black text-emerald-400">₹42L+</span>
                <p className="text-xs font-bold text-white mt-1">Rider Fuel Expenses Saved</p>
                <p className="text-[11px] text-neutral-400 mt-1">Real savings over traditional petrol two-wheelers</p>
              </div>
              <div className="p-5 rounded-2xl bg-white/[0.02] border border-white/10">
                <span className="text-3xl font-black text-teal-400">99.4%</span>
                <p className="text-xs font-bold text-white mt-1">Uptime & Fleet Reliability</p>
                <p className="text-[11px] text-neutral-400 mt-1">Inspected, sanitized and fully charged before every ride</p>
              </div>
            </div>

            <div className="space-y-4 pt-4 border-t border-white/10 text-neutral-300 text-sm leading-relaxed">
              <h2 className="text-xl font-bold text-white">Why Rent With Lilypad?</h2>
              <p>
                Whether you need an agile <strong>Ather 450X</strong> for rapid city errands, a rugged <strong>Revolt RV400</strong> electric bike for touring, or a high-capacity <strong>Ola S1 Pro</strong> for weekly intercity travel, Lilypad provides transparent daily and discounted weekly pricing with refundable security deposits processed directly to your bank account.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="flex items-start gap-3 p-4 rounded-xl bg-[#1c1c1f]">
                  <CheckCircle2 className="w-5 h-5 text-[#D4FF00] shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-xs font-bold text-white">Free Charging Adapter & Dock Access</h4>
                    <p className="text-[11px] text-neutral-400 mt-0.5">Plug into any standard 15A 3-pin household wall socket.</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-4 rounded-xl bg-[#1c1c1f]">
                  <CheckCircle2 className="w-5 h-5 text-[#D4FF00] shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-xs font-bold text-white">Full Comprehensive Insurance</h4>
                    <p className="text-[11px] text-neutral-400 mt-0.5">Third-party liability & zero-depreciation coverage on all rentals.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ===================== CONTACT PAGE ===================== */}
        {page === 'contact' && (
          <div className="bg-[#141416] border border-white/10 rounded-3xl p-6 sm:p-10 space-y-8">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#D4FF00]/10 border border-[#D4FF00]/20 text-[#D4FF00] text-xs font-bold uppercase tracking-wider mb-3">
                <Phone className="w-3.5 h-3.5" />
                <span>24x7 Roadside & Rental Support</span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-white">
                Get in Touch with Fleet Operations
              </h1>
              <p className="text-neutral-400 text-sm mt-2">
                Have questions about booking availability, extended weekly packages, or need roadside breakdown support? Our fleet team is on standby 24 hours a day.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-5 rounded-2xl bg-white/[0.02] border border-white/10">
                <Phone className="w-5 h-5 text-[#D4FF00] mb-2" />
                <h4 className="text-xs font-bold text-white uppercase tracking-wider">Helpline & RSA</h4>
                <p className="text-sm font-bold text-[#D4FF00] mt-1">+91 800-LILYPAD</p>
                <p className="text-[11px] text-neutral-400 mt-0.5">Toll-free 24x7 assistance</p>
              </div>

              <div className="p-5 rounded-2xl bg-white/[0.02] border border-white/10">
                <Mail className="w-5 h-5 text-emerald-400 mb-2" />
                <h4 className="text-xs font-bold text-white uppercase tracking-wider">Email Support</h4>
                <p className="text-sm font-bold text-white mt-1">support@lilypad.co.in</p>
                <p className="text-[11px] text-neutral-400 mt-0.5">Response within 2 hours</p>
              </div>

              <div className="p-5 rounded-2xl bg-white/[0.02] border border-white/10">
                <Building className="w-5 h-5 text-teal-400 mb-2" />
                <h4 className="text-xs font-bold text-white uppercase tracking-wider">Fleet Hubs</h4>
                <p className="text-sm font-bold text-white mt-1">5 Major Metros</p>
                <p className="text-[11px] text-neutral-400 mt-0.5">Mumbai, BLR, Delhi, Pune, Goa</p>
              </div>
            </div>

            {/* Hub Details */}
            <div className="p-5 rounded-2xl bg-[#1c1c1f] border border-white/10 space-y-3">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#D4FF00]" />
                <span>Primary Pickup & Battery Stations</span>
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-neutral-300">
                <div>
                  <strong className="text-white">Mumbai Hub:</strong> Bandra West (near Station Road) & Andheri MIDC Hub
                </div>
                <div>
                  <strong className="text-white">Bengaluru Hub:</strong> Indiranagar 100ft Road & Koramangala 4th Block
                </div>
                <div>
                  <strong className="text-white">Delhi NCR Hub:</strong> Connaught Place Outer Circle & DLF CyberCity Gurgaon
                </div>
                <div>
                  <strong className="text-white">Pune & Goa:</strong> Koregaon Park (Pune) & Panaji Ferry Terminal (Goa)
                </div>
              </div>
            </div>

            {/* Contact Form */}
            <form onSubmit={handleContactSubmit} className="space-y-4 pt-4 border-t border-white/10">
              <h3 className="text-base font-bold text-white">Send a Message to Support</h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-neutral-400 mb-1">Your Name *</label>
                  <input
                    type="text"
                    required
                    value={contactForm.name}
                    onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                    className="w-full bg-[#1c1c1f] border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-[#D4FF00]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-neutral-400 mb-1">Email Address *</label>
                  <input
                    type="email"
                    required
                    value={contactForm.email}
                    onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                    className="w-full bg-[#1c1c1f] border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-[#D4FF00]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-neutral-400 mb-1">City Hub</label>
                  <select
                    value={contactForm.city}
                    onChange={(e) => setContactForm({ ...contactForm, city: e.target.value })}
                    className="w-full bg-[#1c1c1f] border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-[#D4FF00]"
                  >
                    {CITIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-neutral-400 mb-1">Topic</label>
                  <select
                    value={contactForm.topic}
                    onChange={(e) => setContactForm({ ...contactForm, topic: e.target.value })}
                    className="w-full bg-[#1c1c1f] border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-[#D4FF00]"
                  >
                    <option value="Booking Inquiry">Booking Inquiry</option>
                    <option value="Weekly / Long Term Rental">Weekly / Long Term Rental</option>
                    <option value="Refund & Security Deposit">Refund & Security Deposit</option>
                    <option value="Breakdown / Roadside Support">Breakdown / Roadside Support</option>
                    <option value="Corporate / Fleet Partnership">Corporate / Fleet Partnership</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-400 mb-1">Your Message *</label>
                <textarea
                  rows={4}
                  required
                  value={contactForm.message}
                  onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                  placeholder="Tell us your questions, booking dates, or roadside location..."
                  className="w-full bg-[#1c1c1f] border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-[#D4FF00]"
                />
              </div>

              <button
                type="submit"
                className="py-3 px-6 rounded-xl bg-[#D4FF00] text-[#0A0A0B] text-xs font-bold uppercase tracking-wider hover:bg-[#c2ea00] transition-colors flex items-center gap-2 cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>Submit Inquiry</span>
              </button>

              {contactSent && (
                <div className="p-4 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-xs font-medium flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>Thank you! Your inquiry has been dispatched to the Lilypad fleet dispatch desk.</span>
                </div>
              )}
            </form>
          </div>
        )}

        {/* ===================== TERMS PAGE ===================== */}
        {page === 'terms' && (
          <div className="bg-[#141416] border border-white/10 rounded-3xl p-6 sm:p-10 space-y-6 text-neutral-300 text-sm leading-relaxed">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#D4FF00]/10 border border-[#D4FF00]/20 text-[#D4FF00] text-xs font-bold uppercase tracking-wider mb-3">
                <FileText className="w-3.5 h-3.5" />
                <span>Rental Agreement</span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-white">
                Terms of Rental & Fleet Policy
              </h1>
              <p className="text-xs text-neutral-400 mt-1">Last revised: October 2026</p>
            </div>

            <div className="space-y-4 pt-4 border-t border-white/10">
              <h3 className="text-base font-bold text-white">1. Rider Eligibility & Documentation</h3>
              <p>
                Riders renting electric scooters or bikes must be at least 18 years of age and hold an original, valid Indian Two-Wheeler Driving License (or an International Driving Permit). A valid government photo ID (Aadhaar, Passport, or Voter ID) must be verified at vehicle pickup. For E-Cycles, a driving license is not required, but government photo ID is mandatory.
              </p>

              <h3 className="text-base font-bold text-white">2. Security Deposit & Payment</h3>
              <p>
                A refundable security deposit (typically ₹2,000 for scooters and ₹3,000 for high-performance bikes) is charged along with the rental fare. The deposit is held as collateral against potential vehicle damage, traffic challans, or excessive delay. The deposit is refunded within 24 hours of successful vehicle check-in.
              </p>

              <h3 className="text-base font-bold text-white">3. Daily Kilometer Allowance</h3>
              <p>
                All rentals include a generous <strong>120 kilometers per day</strong> (or 840 km per week). Excess kilometers driven beyond the allowance are billed at a flat rate of ₹3 per km during check-in.
              </p>

              <h3 className="text-base font-bold text-white">4. Zero Intoxication & Safe Riding</h3>
              <p>
                Operating any Lilypad vehicle under the influence of alcohol, narcotics, or prohibited substances is strictly prohibited and results in immediate forfeiture of the security deposit, seizure of the vehicle, and reporting to law enforcement authorities.
              </p>

              <h3 className="text-base font-bold text-white">5. Battery Charging & Care</h3>
              <p>
                Vehicles are handed over with at least 80% state-of-charge (SoC). Riders may recharge using the complimentary home 15A wall charger or at compatible public fast chargers. Do not allow the battery to drain completely to 0% to prevent cell degradation.
              </p>
            </div>
          </div>
        )}

        {/* ===================== PRIVACY POLICY ===================== */}
        {page === 'privacy-policy' && (
          <div className="bg-[#141416] border border-white/10 rounded-3xl p-6 sm:p-10 space-y-6 text-neutral-300 text-sm leading-relaxed">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#D4FF00]/10 border border-[#D4FF00]/20 text-[#D4FF00] text-xs font-bold uppercase tracking-wider mb-3">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Data Protection</span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-white">
                Privacy Policy & KYC Safeguards
              </h1>
              <p className="text-xs text-neutral-400 mt-1">Compliant with the Digital Personal Data Protection Act (DPDP), India</p>
            </div>

            <div className="space-y-4 pt-4 border-t border-white/10">
              <h3 className="text-base font-bold text-white">1. Information We Collect</h3>
              <p>
                To provide safe vehicle rentals and fulfill statutory motor vehicle regulations, Lilypad collects: rider contact information (name, email, phone), verified Driving License and KYC document copies, billing details, and trip duration.
              </p>

              <h3 className="text-base font-bold text-white">2. Vehicle Telemetry & GPS</h3>
              <p>
                Our fleet vehicles are equipped with telematics control units (TCU) that monitor battery state-of-charge, speedometer readings, vehicle health, and real-time GPS location. This data is strictly utilized for fleet maintenance, battery swapping guidance, anti-theft geofencing, and emergency roadside breakdown assistance.
              </p>

              <h3 className="text-base font-bold text-white">3. Third-Party Sharing</h3>
              <p>
                We never sell or monetise rider data. Information is only shared with authorized insurance providers in the event of an accident or claims filing, and with certified payment gateways (e.g. Razorpay) for transaction settlement.
              </p>

              <h3 className="text-base font-bold text-white">4. Data Deletion Requests</h3>
              <p>
                Riders can request complete erasure of their account data after all active bookings and deposit refund cycles have concluded by emailing privacy@lilypad.co.in.
              </p>
            </div>
          </div>
        )}

        {/* ===================== REFUND POLICY ===================== */}
        {page === 'refund-policy' && (
          <div className="bg-[#141416] border border-white/10 rounded-3xl p-6 sm:p-10 space-y-6 text-neutral-300 text-sm leading-relaxed">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#D4FF00]/10 border border-[#D4FF00]/20 text-[#D4FF00] text-xs font-bold uppercase tracking-wider mb-3">
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Customer Assurance</span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-white">
                Refund & Cancellation Policy
              </h1>
              <p className="text-xs text-neutral-400 mt-1">Clear, fair and transparent return terms</p>
            </div>

            <div className="space-y-4 pt-4 border-t border-white/10">
              <h3 className="text-base font-bold text-white">1. Security Deposit Refund Cycle</h3>
              <p>
                Your security deposit (₹2,000 to ₹3,000) is held securely in an escrow account. Upon return of the vehicle and a quick 5-minute visual inspection by our hub staff, 100% of the deposit is released to your original source payment method within <strong>24 hours</strong>.
              </p>

              <h3 className="text-base font-bold text-white">2. Trip Cancellation Policy</h3>
              <ul className="list-disc pl-5 space-y-2 text-xs sm:text-sm">
                <li>
                  <strong className="text-white">More than 6 hours before pickup:</strong> 100% full refund of both rental fare and security deposit with zero cancellation fee.
                </li>
                <li>
                  <strong className="text-white">Between 2 to 6 hours before pickup:</strong> 80% refund of rental fare; 100% refund of security deposit.
                </li>
                <li>
                  <strong className="text-white">Less than 2 hours or No-Show:</strong> 50% refund of rental fare; 100% refund of security deposit.
                </li>
              </ul>

              <h3 className="text-base font-bold text-white">3. Early Returns</h3>
              <p>
                If you return your EV earlier than the scheduled return date on daily bookings, pro-rated rental fare for unused full 24-hour days will be refunded in the form of Lilypad Ride Credits valid for 12 months.
              </p>

              <h3 className="text-base font-bold text-white">4. Technical Breakdown Guarantee</h3>
              <p>
                In the rare event of an unexpected mechanical or electrical fault not caused by rider negligence, our 24x7 roadside team will deliver a replacement EV within 45 minutes, or provide a 100% pro-rated refund for the impacted rental duration.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
