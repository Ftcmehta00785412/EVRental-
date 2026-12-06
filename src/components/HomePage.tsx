import { FC, useState } from 'react';
import {
  Calendar,
  MapPin,
  Search,
  Zap,
  ShieldCheck,
  CheckCircle,
  ArrowRight,
  Sparkles,
  TrendingUp,
  Clock,
  Compass,
  Star,
  Award,
} from 'lucide-react';
import { Vehicle, VehicleCategory } from '../types/ev';
import { CITIES, CATEGORIES } from '../data/seedVehicles';
import { VehicleCard } from './VehicleCard';
import { navigateTo } from '../lib/router';

interface HomePageProps {
  vehicles: Vehicle[];
  onSelectVehicle: (vehicle: Vehicle) => void;
}

export const HomePage: FC<HomePageProps> = ({ vehicles, onSelectVehicle }) => {
  // Format today and 3 days later
  const todayStr = new Date().toISOString().split('T')[0];
  const inThreeDays = new Date();
  inThreeDays.setDate(inThreeDays.getDate() + 3);
  const defaultReturnStr = inThreeDays.toISOString().split('T')[0];

  const [selectedLocation, setSelectedLocation] = useState<string>('All');
  const [selectedCategory, setSelectedCategory] = useState<VehicleCategory | 'All'>('All');
  const [startDate, setStartDate] = useState<string>(todayStr);
  const [endDate, setEndDate] = useState<string>(defaultReturnStr);

  const featuredVehicles = vehicles.filter((v) => v.isFeatured && v.isActive);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (selectedLocation !== 'All') params.set('location', selectedLocation);
    if (selectedCategory !== 'All') params.set('category', selectedCategory);
    if (startDate) params.set('startDate', startDate);
    if (endDate) params.set('endDate', endDate);
    navigateTo(`/vehicles?${params.toString()}`);
  };

  return (
    <div className="space-y-16 sm:space-y-24 pb-20">
      {/* 1. Hero Section with Search Widget */}
      <section className="relative pt-8 sm:pt-14 pb-12 sm:pb-20 overflow-hidden">
        {/* Ambient Glow Background */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-[#D4FF00]/10 blur-[130px] rounded-full pointer-events-none -z-10" />

        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto space-y-4">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs font-mono font-bold text-[#D4FF00] uppercase tracking-wider">
              <Zap className="w-3.5 h-3.5 fill-[#D4FF00]" />
              <span>India’s Premium Electric Rental Fleet</span>
            </div>

            <h1 className="font-display font-black text-4xl sm:text-6xl lg:text-7xl tracking-tight text-white uppercase leading-[0.95]">
              Ride Clean. <br />
              <span className="text-[#D4FF00]">Rent Easy.</span>
            </h1>

            <p className="text-sm sm:text-base text-gray-300 max-w-2xl mx-auto leading-relaxed">
              Book high-performance electric scooters and motorcycles on daily or weekly plans. No fuel costs, zero emissions, and instant doorstep drop in Mumbai, Bengaluru, Delhi, Pune & Goa.
            </p>
          </div>

          {/* Search Widget Card */}
          <div className="mt-10 sm:mt-12 max-w-4xl mx-auto bg-[#111215]/95 backdrop-blur-xl border border-white/15 rounded-3xl p-5 sm:p-7 shadow-[0_20px_50px_rgba(0,0,0,0.5)]">
            <form onSubmit={handleSearch} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* City Location */}
                <div className="space-y-1.5 text-left">
                  <label className="text-[11px] font-mono font-bold uppercase tracking-wider text-gray-400 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#D4FF00]" />
                    <span>City / Hub</span>
                  </label>
                  <select
                    value={selectedLocation}
                    onChange={(e) => setSelectedLocation(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white font-semibold text-sm focus:outline-none focus:border-[#D4FF00] cursor-pointer"
                  >
                    <option value="All" className="bg-[#111215] text-white">All Metros (5 Hubs)</option>
                    {CITIES.map((c) => (
                      <option key={c} value={c} className="bg-[#111215] text-white">
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Vehicle Category */}
                <div className="space-y-1.5 text-left">
                  <label className="text-[11px] font-mono font-bold uppercase tracking-wider text-gray-400 flex items-center gap-1.5">
                    <Compass className="w-3.5 h-3.5 text-[#D4FF00]" />
                    <span>Category</span>
                  </label>
                  <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value as VehicleCategory | 'All')}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white font-semibold text-sm focus:outline-none focus:border-[#D4FF00] cursor-pointer"
                  >
                    <option value="All" className="bg-[#111215] text-white">All EV Types</option>
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat} className="bg-[#111215] text-white">
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Pickup Date */}
                <div className="space-y-1.5 text-left">
                  <label className="text-[11px] font-mono font-bold uppercase tracking-wider text-gray-400 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-[#D4FF00]" />
                    <span>Pickup Date</span>
                  </label>
                  <input
                    type="date"
                    min={todayStr}
                    value={startDate}
                    onChange={(e) => {
                      setStartDate(e.target.value);
                      if (endDate < e.target.value) setEndDate(e.target.value);
                    }}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white font-mono text-sm focus:outline-none focus:border-[#D4FF00] cursor-pointer"
                  />
                </div>

                {/* Return Date */}
                <div className="space-y-1.5 text-left">
                  <label className="text-[11px] font-mono font-bold uppercase tracking-wider text-gray-400 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-[#D4FF00]" />
                    <span>Return Date</span>
                  </label>
                  <input
                    type="date"
                    min={startDate || todayStr}
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white font-mono text-sm focus:outline-none focus:border-[#D4FF00] cursor-pointer"
                  />
                </div>
              </div>

              {/* Submit Row */}
              <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-4 text-xs font-mono text-gray-400">
                  <span className="flex items-center gap-1">
                    <CheckCircle className="w-3.5 h-3.5 text-[#D4FF00]" />
                    Instant KYC
                  </span>
                  <span>·</span>
                  <span className="flex items-center gap-1">
                    <CheckCircle className="w-3.5 h-3.5 text-[#D4FF00]" />
                    No Kilometer Cap
                  </span>
                  <span>·</span>
                  <span className="flex items-center gap-1">
                    <CheckCircle className="w-3.5 h-3.5 text-[#D4FF00]" />
                    ₹0 Fuel Expense
                  </span>
                </div>

                <button
                  type="submit"
                  className="w-full sm:w-auto px-8 py-3.5 rounded-2xl bg-[#D4FF00] hover:bg-[#c4ed00] text-[#0A0A0B] text-sm font-black uppercase tracking-wider flex items-center justify-center gap-2 transition-all shadow-[0_0_24px_rgba(212,255,0,0.35)] hover:scale-105 active:scale-95 cursor-pointer"
                >
                  <Search className="w-4 h-4 text-[#0A0A0B]" />
                  <span>Search Available Fleet</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>

      {/* 2. Trust Strip */}
      <section className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="p-6 sm:p-8 rounded-3xl bg-white/[0.03] border border-white/10 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          <div className="space-y-1">
            <p className="font-display text-3xl sm:text-4xl font-black text-[#D4FF00]">100%</p>
            <p className="text-xs font-bold uppercase tracking-wider text-white">Pure Electric</p>
            <p className="text-[11px] text-gray-400">Zero petrol stops or engine fumes</p>
          </div>

          <div className="space-y-1">
            <p className="font-display text-3xl sm:text-4xl font-black text-[#D4FF00]">₹299</p>
            <p className="text-xs font-bold uppercase tracking-wider text-white">Starting Daily Rate</p>
            <p className="text-[11px] text-gray-400">Affordable city commuter pricing</p>
          </div>

          <div className="space-y-1">
            <p className="font-display text-3xl sm:text-4xl font-black text-[#D4FF00]">3 Min</p>
            <p className="text-xs font-bold uppercase tracking-wider text-white">Fast Digital KYC</p>
            <p className="text-[11px] text-gray-400">Upload Driving License & ride</p>
          </div>

          <div className="space-y-1">
            <p className="font-display text-3xl sm:text-4xl font-black text-[#D4FF00]">24 / 7</p>
            <p className="text-xs font-bold uppercase tracking-wider text-white">Roadside Backup</p>
            <p className="text-[11px] text-gray-400">Puncture & charging support</p>
          </div>
        </div>
      </section>

      {/* 3. Featured EVs Grid */}
      <section className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-[#D4FF00] uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Top Rated Vehicles</span>
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-black text-white uppercase tracking-tight mt-1">
              Featured Electric Fleet
            </h2>
            <p className="text-xs sm:text-sm text-gray-400 mt-1">
              Fully insured, sanitised, and charged to 100% before every handover.
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigateTo('/vehicles')}
            className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#D4FF00] hover:text-white transition-colors cursor-pointer"
          >
            <span>View All ({vehicles.length})</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {(featuredVehicles.length > 0 ? featuredVehicles : vehicles.slice(0, 4)).map((ev) => (
            <VehicleCard
              key={ev.id}
              vehicle={ev}
              onSelect={onSelectVehicle}
            />
          ))}
        </div>
      </section>

      {/* 4. How It Works (3 Simple Steps) */}
      <section className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="p-8 sm:p-12 rounded-3xl bg-gradient-to-b from-white/[0.05] to-transparent border border-white/10 space-y-10">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-xs font-mono font-bold text-[#D4FF00] uppercase tracking-wider">
              Seamless 3-Step Process
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-black text-white uppercase tracking-tight">
              How Lilypad Rental Works
            </h2>
            <p className="text-xs sm:text-sm text-gray-400">
              No paper contracts, no hefty loan commitments. Rent high-end EV mobility on your terms.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
            {/* Step 1 */}
            <div className="bg-[#111215] border border-white/10 rounded-2xl p-6 sm:p-8 space-y-4 relative group hover:border-[#D4FF00] transition-colors">
              <div className="w-12 h-12 rounded-xl bg-[#D4FF00] text-[#0A0A0B] font-display text-2xl font-black flex items-center justify-center">
                01
              </div>
              <h3 className="font-display text-xl font-bold text-white uppercase">
                Choose EV & Dates
              </h3>
              <p className="text-xs text-gray-400 leading-relaxed">
                Browse our lineup of Ather, Ola, TVS, Ultraviolette & Revolt models. Select your rental days and pickup hub location.
              </p>
            </div>

            {/* Step 2 */}
            <div className="bg-[#111215] border border-white/10 rounded-2xl p-6 sm:p-8 space-y-4 relative group hover:border-[#D4FF00] transition-colors">
              <div className="w-12 h-12 rounded-xl bg-[#D4FF00] text-[#0A0A0B] font-display text-2xl font-black flex items-center justify-center">
                02
              </div>
              <h3 className="font-display text-xl font-bold text-white uppercase">
                Digital KYC & Book
              </h3>
              <p className="text-xs text-gray-400 leading-relaxed">
                Enter your driver’s license details, pay the rental fee with transparent refundable deposit, and receive instant booking confirmation.
              </p>
            </div>

            {/* Step 3 */}
            <div className="bg-[#111215] border border-white/10 rounded-2xl p-6 sm:p-8 space-y-4 relative group hover:border-[#D4FF00] transition-colors">
              <div className="w-12 h-12 rounded-xl bg-[#D4FF00] text-[#0A0A0B] font-display text-2xl font-black flex items-center justify-center">
                03
              </div>
              <h3 className="font-display text-xl font-bold text-white uppercase">
                Unlock & Ride Clean
              </h3>
              <p className="text-xs text-gray-400 leading-relaxed">
                Pick up your clean, 100% charged two-wheeler with complimentary helmet and smart portable charger. Enjoy pure electric torque!
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. City Hub Showcase */}
      <section className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="text-center max-w-xl mx-auto space-y-2">
          <span className="text-xs font-mono font-bold text-[#D4FF00] uppercase tracking-wider">
            Operational Metro Hubs
          </span>
          <h2 className="font-display text-3xl sm:text-4xl font-black text-white uppercase tracking-tight">
            Available In Major Cities
          </h2>
          <p className="text-xs sm:text-sm text-gray-400">
            Convenient depot hubs located near transit nodes, metro stations, and tech parks.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {CITIES.map((city) => {
            const count = vehicles.filter((v) => v.location === city && v.isActive).length;
            return (
              <button
                key={city}
                type="button"
                onClick={() => navigateTo(`/vehicles?location=${encodeURIComponent(city)}`)}
                className="group p-5 rounded-2xl bg-[#111215] border border-white/10 hover:border-[#D4FF00] text-left transition-all hover:-translate-y-1 cursor-pointer"
              >
                <MapPin className="w-5 h-5 text-[#D4FF00] mb-3 group-hover:scale-110 transition-transform" />
                <h4 className="font-display text-lg font-bold text-white group-hover:text-[#D4FF00] transition-colors">
                  {city}
                </h4>
                <p className="text-xs font-mono text-gray-400 mt-1">
                  {count > 0 ? `${count} EVs Ready` : 'Hub Open'}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* 6. Why Rent EV vs Petrol Comparison */}
      <section className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-[#111215] border border-white/10 p-8 sm:p-12 space-y-8">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div>
              <span className="text-xs font-mono font-bold text-[#D4FF00] uppercase tracking-wider">
                Cost & Environmental Economics
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-black text-white uppercase tracking-tight mt-1">
                Why Switch To Lilypad EV?
              </h2>
            </div>
            <div className="flex items-center gap-3">
              <div className="px-4 py-2 rounded-xl bg-[#D4FF00]/15 border border-[#D4FF00]/40 text-[#D4FF00] text-xs font-mono font-bold">
                Save ~₹4,500 / Month on Fuel
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4 border-t border-white/10">
            <div className="space-y-2">
              <p className="font-display text-lg font-bold text-white flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-[#D4FF00]" />
                Zero Fuel Volatility
              </p>
              <p className="text-xs text-gray-400 leading-relaxed">
                Electricity costs under ₹0.30 per kilometer compared to ₹2.50+ on petrol two-wheelers. Charge anywhere from a standard 15A socket.
              </p>
            </div>

            <div className="space-y-2">
              <p className="font-display text-lg font-bold text-white flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-[#D4FF00]" />
                Zero Maintenance Overhead
              </p>
              <p className="text-xs text-gray-400 leading-relaxed">
                No engine oil changes, no clutch wear, no spark plug replacements. We handle all routine servicing and battery health monitoring.
              </p>
            </div>

            <div className="space-y-2">
              <p className="font-display text-lg font-bold text-white flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-[#D4FF00]" />
                Silent High-Torque Performance
              </p>
              <p className="text-xs text-gray-400 leading-relaxed">
                Instant torque off the line means brisk overtakes without vibrations, heat, or noise pollution. Experience modern urban travel.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 7. Ready to ride banner */}
      <section className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative rounded-3xl bg-gradient-to-r from-[#D4FF00] to-[#b3dd00] p-8 sm:p-14 text-[#0A0A0B] flex flex-col md:flex-row items-center justify-between gap-8 overflow-hidden shadow-[0_20px_50px_rgba(212,255,0,0.2)]">
          <div className="space-y-2 text-center md:text-left max-w-xl">
            <span className="text-xs font-mono font-black uppercase tracking-wider bg-[#0A0A0B] text-[#D4FF00] px-3 py-1 rounded-full">
              Get Started In Minutes
            </span>
            <h2 className="font-display text-3xl sm:text-5xl font-black uppercase tracking-tight">
              Ready to ride electric today?
            </h2>
            <p className="text-xs sm:text-sm font-semibold opacity-85">
              Select your pickup station, book your favorite EV, and start your commute with zero emissions.
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigateTo('/vehicles')}
            className="px-8 py-4 rounded-2xl bg-[#0A0A0B] hover:bg-neutral-900 text-white text-sm font-black uppercase tracking-wider transition-all duration-200 shadow-xl hover:scale-105 active:scale-95 whitespace-nowrap cursor-pointer"
          >
            Explore All Vehicles →
          </button>
        </div>
      </section>
    </div>
  );
};
