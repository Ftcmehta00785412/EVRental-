import { FC } from 'react';
import { BatteryCharging, Gauge, MapPin, Star, Zap, ArrowRight, ShieldCheck } from 'lucide-react';
import { Vehicle } from '../types/ev';
import { navigateTo } from '../lib/router';

interface VehicleCardProps {
  vehicle: Vehicle;
  onSelect?: (vehicle: Vehicle) => void;
  selectedDates?: { startDate: string; endDate: string };
}

export const VehicleCard: FC<VehicleCardProps> = ({
  vehicle,
  onSelect,
  selectedDates,
}) => {
  const handleClick = () => {
    if (onSelect) {
      onSelect(vehicle);
    } else {
      navigateTo(`/vehicle/${vehicle.slug}`);
    }
  };

  const weeklySavings = Math.round(
    ((vehicle.dailyRateInr * 7 - vehicle.weeklyRateInr) / (vehicle.dailyRateInr * 7)) * 100
  );

  return (
    <article
      onClick={handleClick}
      className="group bg-[#111215] border border-white/10 hover:border-[#D4FF00] rounded-2xl overflow-hidden flex flex-col justify-between transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_12px_32px_rgba(212,255,0,0.12)] cursor-pointer"
    >
      <div>
        {/* Image & Badges Container */}
        <div className="relative aspect-[16/10] bg-[#18181B] overflow-hidden">
          <img
            src={vehicle.imagePath}
            alt={vehicle.name}
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#111215] via-transparent to-black/30 pointer-events-none" />

          {/* Top Badges */}
          <div className="absolute top-3 left-3 right-3 flex items-center justify-between pointer-events-none">
            <span className="px-2.5 py-1 rounded-lg bg-[#0A0A0B]/85 backdrop-blur-md text-[#D4FF00] text-[11px] font-mono font-bold uppercase tracking-wider border border-white/10 flex items-center gap-1">
              <Zap className="w-3 h-3 fill-[#D4FF00]" />
              {vehicle.category}
            </span>

            {vehicle.isFeatured && (
              <span className="px-2.5 py-1 rounded-lg bg-[#D4FF00] text-[#0A0A0B] text-[10px] font-black uppercase tracking-wider shadow-md">
                Featured
              </span>
            )}
          </div>

          {/* Location Badge */}
          <div className="absolute bottom-3 left-3 flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#0A0A0B]/80 backdrop-blur-md text-xs text-gray-200 border border-white/10">
            <MapPin className="w-3 h-3 text-[#D4FF00]" />
            <span>{vehicle.location}</span>
          </div>

          {/* Rating */}
          <div className="absolute bottom-3 right-3 flex items-center gap-1 px-2 py-1 rounded-md bg-[#0A0A0B]/80 backdrop-blur-md text-xs font-mono font-bold text-white border border-white/10">
            <Star className="w-3 h-3 fill-[#FBBF24] text-[#FBBF24]" />
            <span>{vehicle.rating.toFixed(1)}</span>
            <span className="text-gray-400 font-normal">({vehicle.reviewCount})</span>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-5 space-y-4">
          <div>
            <p className="text-xs font-mono uppercase tracking-wider text-gray-400">
              {vehicle.brand}
            </p>
            <h3 className="font-display text-xl font-bold text-white tracking-tight group-hover:text-[#D4FF00] transition-colors mt-0.5">
              {vehicle.name}
            </h3>
          </div>

          {/* Specs Highlights */}
          <div className="grid grid-cols-3 gap-2 py-3 border-y border-white/10 text-center text-xs">
            <div className="p-1.5 rounded-lg bg-white/5">
              <p className="text-[10px] font-mono uppercase text-gray-400 flex items-center justify-center gap-1">
                <BatteryCharging className="w-3 h-3 text-[#D4FF00]" />
                Range
              </p>
              <p className="font-bold text-white font-mono mt-0.5">{vehicle.specs.rangeKm} km</p>
            </div>

            <div className="p-1.5 rounded-lg bg-white/5">
              <p className="text-[10px] font-mono uppercase text-gray-400 flex items-center justify-center gap-1">
                <Gauge className="w-3 h-3 text-[#D4FF00]" />
                Speed
              </p>
              <p className="font-bold text-white font-mono mt-0.5">{vehicle.specs.topSpeedKph} km/h</p>
            </div>

            <div className="p-1.5 rounded-lg bg-white/5">
              <p className="text-[10px] font-mono uppercase text-gray-400 flex items-center justify-center gap-1">
                <ShieldCheck className="w-3 h-3 text-[#D4FF00]" />
                Charge
              </p>
              <p className="font-bold text-white font-mono mt-0.5">{vehicle.specs.chargingTimeHours}h</p>
            </div>
          </div>
        </div>
      </div>

      {/* Pricing & CTA Footer */}
      <div className="px-5 pb-5 pt-1 flex items-end justify-between gap-3">
        <div>
          <div className="flex items-baseline gap-1">
            <span className="font-display text-2xl font-black text-[#D4FF00] tabular-nums">
              ₹{vehicle.dailyRateInr.toLocaleString('en-IN')}
            </span>
            <span className="text-xs text-gray-400 font-mono">/ day</span>
          </div>

          {weeklySavings > 0 && (
            <p className="text-[11px] font-mono text-emerald-400">
              ₹{vehicle.weeklyRateInr.toLocaleString('en-IN')}/wk (Save {weeklySavings}%)
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            handleClick();
          }}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/10 hover:bg-[#D4FF00] text-white hover:text-[#0A0A0B] text-xs font-bold uppercase tracking-wider transition-all duration-200 cursor-pointer"
        >
          <span>Rent EV</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </article>
  );
};
