import { FC, useState, useMemo } from 'react';
import {
  Filter,
  MapPin,
  Search,
  SlidersHorizontal,
  X,
  Zap,
  ArrowUpDown,
  Calendar,
  RotateCcw,
} from 'lucide-react';
import { Vehicle, VehicleCategory } from '../types/ev';
import { CITIES, CATEGORIES } from '../data/seedVehicles';
import { VehicleCard } from './VehicleCard';

interface VehiclesPageProps {
  vehicles: Vehicle[];
  initialLocation?: string;
  initialCategory?: string;
  initialStartDate?: string;
  initialEndDate?: string;
  onSelectVehicle: (vehicle: Vehicle) => void;
}

type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'range-desc' | 'rating-desc';

export const VehiclesPage: FC<VehiclesPageProps> = ({
  vehicles,
  initialLocation,
  initialCategory,
  initialStartDate,
  initialEndDate,
  onSelectVehicle,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLocation, setSelectedLocation] = useState<string>(initialLocation || 'All');
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory || 'All');
  const [selectedBrand, setSelectedBrand] = useState<string>('All');
  const [maxPrice, setMaxPrice] = useState<number>(1500);
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [startDate, setStartDate] = useState<string>(initialStartDate || '');
  const [endDate, setEndDate] = useState<string>(initialEndDate || '');
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  // Extract unique brands
  const brands = useMemo(() => {
    const set = new Set<string>();
    vehicles.forEach((v) => set.add(v.brand));
    return Array.from(set);
  }, [vehicles]);

  // Filter & sort
  const filteredVehicles = useMemo(() => {
    return vehicles
      .filter((v) => {
        if (!v.isActive) return false;
        if (selectedLocation !== 'All' && v.location !== selectedLocation) return false;
        if (selectedCategory !== 'All' && v.category !== selectedCategory) return false;
        if (selectedBrand !== 'All' && v.brand !== selectedBrand) return false;
        if (v.dailyRateInr > maxPrice) return false;
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase().trim();
          const matchName = v.name.toLowerCase().includes(q);
          const matchBrand = v.brand.toLowerCase().includes(q);
          const matchCat = v.category.toLowerCase().includes(q);
          if (!matchName && !matchBrand && !matchCat) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'price-asc') return a.dailyRateInr - b.dailyRateInr;
        if (sortBy === 'price-desc') return b.dailyRateInr - a.dailyRateInr;
        if (sortBy === 'range-desc') return b.specs.rangeKm - a.specs.rangeKm;
        if (sortBy === 'rating-desc') return b.rating - a.rating;
        // featured default
        if (a.isFeatured && !b.isFeatured) return -1;
        if (!a.isFeatured && b.isFeatured) return 1;
        return 0;
      });
  }, [vehicles, selectedLocation, selectedCategory, selectedBrand, maxPrice, searchQuery, sortBy]);

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedLocation('All');
    setSelectedCategory('All');
    setSelectedBrand('All');
    setMaxPrice(1500);
    setSortBy('featured');
    setStartDate('');
    setEndDate('');
  };

  const activeFilterCount =
    (selectedLocation !== 'All' ? 1 : 0) +
    (selectedCategory !== 'All' ? 1 : 0) +
    (selectedBrand !== 'All' ? 1 : 0) +
    (searchQuery.trim() ? 1 : 0) +
    (maxPrice < 1500 ? 1 : 0);

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      {/* Top Banner & Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-white/10">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono font-bold text-[#D4FF00] uppercase tracking-wider">
            <Zap className="w-4 h-4 fill-[#D4FF00]" />
            <span>Instant Electric Rentals</span>
          </div>
          <h1 className="font-display font-black text-3xl sm:text-5xl text-white uppercase tracking-tight mt-1">
            Browse Electric Fleet
          </h1>
          <p className="text-xs sm:text-sm text-gray-400 mt-1">
            Showing {filteredVehicles.length} of {vehicles.length} verified electric two-wheelers ready for rent.
          </p>
        </div>

        {/* Search Bar + Sort */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Search box */}
          <div className="relative flex-1 sm:w-64">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Ather, Ola, Revolt..."
              className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-gray-500 focus:outline-none focus:border-[#D4FF00]"
            />
          </div>

          {/* Sort selector */}
          <div className="relative">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="px-3.5 py-2 text-xs font-semibold rounded-xl bg-white/5 border border-white/10 text-white focus:outline-none focus:border-[#D4FF00] cursor-pointer"
            >
              <option value="featured" className="bg-[#111215] text-white">Sort: Featured</option>
              <option value="price-asc" className="bg-[#111215] text-white">Price: Low to High</option>
              <option value="price-desc" className="bg-[#111215] text-white">Price: High to Low</option>
              <option value="range-desc" className="bg-[#111215] text-white">Range: Highest First</option>
              <option value="rating-desc" className="bg-[#111215] text-white">Rating: Top Rated</option>
            </select>
          </div>

          {/* Mobile Filter toggle */}
          <button
            type="button"
            onClick={() => setMobileFilterOpen((p) => !p)}
            className="lg:hidden px-3.5 py-2 text-xs font-bold rounded-xl border border-white/15 bg-white/5 text-white flex items-center gap-1.5 cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#D4FF00]" />
            <span>Filters {activeFilterCount > 0 ? `(${activeFilterCount})` : ''}</span>
          </button>
        </div>
      </div>

      {/* Main Grid + Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
        {/* Desktop Sidebar Filters */}
        <aside
          className={`lg:block ${
            mobileFilterOpen ? 'block' : 'hidden'
          } bg-[#111215] border border-white/10 rounded-2xl p-5 sm:p-6 space-y-6 lg:sticky lg:top-28`}
        >
          <div className="flex items-center justify-between pb-3 border-b border-white/10">
            <span className="font-display font-bold uppercase tracking-wider text-sm text-white flex items-center gap-2">
              <Filter className="w-4 h-4 text-[#D4FF00]" />
              Filter Fleet
            </span>
            {activeFilterCount > 0 && (
              <button
                type="button"
                onClick={resetFilters}
                className="text-[11px] font-mono text-gray-400 hover:text-[#D4FF00] flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                Reset
              </button>
            )}
          </div>

          {/* City / Hub Filter */}
          <div className="space-y-2">
            <label className="text-xs font-mono font-bold uppercase tracking-wider text-gray-400">
              City / Metro Hub
            </label>
            <div className="space-y-1">
              <button
                type="button"
                onClick={() => setSelectedLocation('All')}
                className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                  selectedLocation === 'All'
                    ? 'bg-[#D4FF00] text-[#0A0A0B]'
                    : 'text-gray-300 hover:bg-white/5 hover:text-white'
                }`}
              >
                All Cities
              </button>
              {CITIES.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setSelectedLocation(c)}
                  className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer flex items-center justify-between ${
                    selectedLocation === c
                      ? 'bg-[#D4FF00] text-[#0A0A0B]'
                      : 'text-gray-300 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <span>{c}</span>
                  <span className="text-[10px] opacity-70">
                    {vehicles.filter((v) => v.location === c && v.isActive).length}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Category Filter */}
          <div className="space-y-2 pt-4 border-t border-white/10">
            <label className="text-xs font-mono font-bold uppercase tracking-wider text-gray-400">
              Vehicle Type
            </label>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => setSelectedCategory('All')}
                className={`px-3 py-2 rounded-xl text-xs font-semibold text-center border transition-colors cursor-pointer ${
                  selectedCategory === 'All'
                    ? 'bg-[#D4FF00] text-[#0A0A0B] border-[#D4FF00]'
                    : 'border-white/10 text-gray-300 hover:border-white/20'
                }`}
              >
                All Types
              </button>
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-2 rounded-xl text-xs font-semibold text-center border transition-colors cursor-pointer ${
                    selectedCategory === cat
                      ? 'bg-[#D4FF00] text-[#0A0A0B] border-[#D4FF00]'
                      : 'border-white/10 text-gray-300 hover:border-white/20'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Max Price Range Filter */}
          <div className="space-y-2 pt-4 border-t border-white/10">
            <div className="flex items-center justify-between">
              <label className="text-xs font-mono font-bold uppercase tracking-wider text-gray-400">
                Max Daily Rate
              </label>
              <span className="font-mono text-xs font-bold text-[#D4FF00]">
                ₹{maxPrice}/day
              </span>
            </div>
            <input
              type="range"
              min="299"
              max="1500"
              step="50"
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="w-full accent-[#D4FF00] cursor-pointer"
            />
            <div className="flex justify-between text-[10px] font-mono text-gray-500">
              <span>₹299</span>
              <span>₹1,500+</span>
            </div>
          </div>

          {/* Brand Filter */}
          <div className="space-y-2 pt-4 border-t border-white/10">
            <label className="text-xs font-mono font-bold uppercase tracking-wider text-gray-400">
              Manufacturer / Brand
            </label>
            <div className="space-y-1">
              <button
                type="button"
                onClick={() => setSelectedBrand('All')}
                className={`w-full text-left px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  selectedBrand === 'All'
                    ? 'text-[#D4FF00] font-bold'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                All Brands
              </button>
              {brands.map((b) => (
                <button
                  key={b}
                  type="button"
                  onClick={() => setSelectedBrand(b)}
                  className={`w-full text-left px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer flex items-center justify-between ${
                    selectedBrand === b
                      ? 'text-[#D4FF00] font-bold'
                      : 'text-gray-400 hover:text-white'
                  }`}
                >
                  <span>{b}</span>
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* Vehicles Cards Grid */}
        <div className="lg:col-span-3">
          {filteredVehicles.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {filteredVehicles.map((v) => (
                <VehicleCard
                  key={v.id}
                  vehicle={v}
                  onSelect={onSelectVehicle}
                  selectedDates={startDate && endDate ? { startDate, endDate } : undefined}
                />
              ))}
            </div>
          ) : (
            /* Empty State */
            <div className="p-12 text-center rounded-3xl bg-[#111215] border border-white/10 space-y-4">
              <div className="w-16 h-16 rounded-full bg-white/5 border border-white/10 flex items-center justify-center mx-auto text-gray-400">
                <Search className="w-8 h-8" />
              </div>
              <h3 className="font-display text-2xl font-bold uppercase text-white">
                No Vehicles Match Your Filters
              </h3>
              <p className="text-xs text-gray-400 max-w-md mx-auto">
                Try switching city locations, increasing your price range, or selecting "All EV Types" to view available models.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="px-6 py-2.5 rounded-xl bg-[#D4FF00] text-[#0A0A0B] text-xs font-bold uppercase tracking-wider hover:bg-[#c4ed00] transition-colors cursor-pointer"
              >
                Reset All Filters
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
