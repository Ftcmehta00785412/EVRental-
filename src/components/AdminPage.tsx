import React, { useState, useEffect } from 'react';
import { User } from 'firebase/auth';
import {
  ShieldAlert,
  ShieldCheck,
  Plus,
  Pencil,
  Trash2,
  RefreshCw,
  Search,
  CheckCircle,
  Clock,
  Car,
  Calendar,
  IndianRupee,
  MapPin,
  Zap,
  Filter,
  Check,
  X,
  AlertTriangle,
  Upload,
  ArrowUpDown,
  ExternalLink,
} from 'lucide-react';
import { Vehicle, Booking, BookingStatus, VehicleCategory } from '../types/ev';
import {
  isUserAdmin,
  saveVehicleToFirestore,
  deleteVehicleFromFirestore,
  seedVehiclesToFirestore,
  updateBookingStatusInFirestore,
  getAllBookings,
  getVehiclesFromFirestore,
} from '../lib/firebase';
import { CITIES } from '../data/seedVehicles';
import { navigateTo } from '../lib/router';

interface AdminPageProps {
  currentUser: User | null;
  vehicles: Vehicle[];
  onRefreshVehicles: () => void;
  onOpenAuthModal: () => void;
  onDemoLogin?: (type: 'rider' | 'admin') => void;
}

export const AdminPage: React.FC<AdminPageProps> = ({
  currentUser,
  vehicles,
  onRefreshVehicles,
  onOpenAuthModal,
  onDemoLogin,
}) => {
  const [activeTab, setActiveTab] = useState<'vehicles' | 'bookings'>('vehicles');
  const [allBookings, setAllBookings] = useState<Booking[]>([]);
  const [loadingBookings, setLoadingBookings] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Vehicle Edit / Add Modal State
  const [editingVehicle, setEditingVehicle] = useState<Partial<Vehicle> | null>(null);
  const [isNewVehicle, setIsNewVehicle] = useState(false);
  const [savingVehicle, setSavingVehicle] = useState(false);
  const [seedStatus, setSeedStatus] = useState<string | null>(null);

  const isAdmin = isUserAdmin(currentUser?.email);

  // Fetch all bookings when switching to bookings tab
  useEffect(() => {
    if (activeTab === 'bookings' && isAdmin) {
      loadBookings();
    }
  }, [activeTab, isAdmin]);

  const loadBookings = async () => {
    setLoadingBookings(true);
    try {
      const b = await getAllBookings();
      setAllBookings(b);
    } catch (err) {
      console.warn('Failed to load all bookings:', err);
    } finally {
      setLoadingBookings(false);
    }
  };

  const handleUpdateStatus = async (bookingId: string, newStatus: BookingStatus) => {
    try {
      await updateBookingStatusInFirestore(bookingId, newStatus);
      setAllBookings((prev) =>
        prev.map((b) => (b.id === bookingId ? { ...b, status: newStatus } : b))
      );
    } catch (err) {
      console.error('Failed to update status:', err);
    }
  };

  const handleDeleteVehicle = async (id: string, name: string) => {
    if (window.confirm(`Are you sure you want to delete "${name}" from the fleet?`)) {
      await deleteVehicleFromFirestore(id);
      onRefreshVehicles();
    }
  };

  const handleOpenAddVehicle = () => {
    setIsNewVehicle(true);
    setEditingVehicle({
      id: `ev-${Date.now()}`,
      slug: `custom-ev-${Date.now()}`,
      name: '',
      brand: 'Ather',
      category: 'Scooter',
      description: 'High-performance smart electric vehicle built for city commutes and long distance touring.',
      imagePath: 'https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=1200&q=80',
      imagePaths: [
        'https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=1200&q=80'
      ],
      specs: {
        rangeKm: 100,
        topSpeedKph: 80,
        batteryKwh: 3.7,
        chargingTimeHours: 4,
        weightKg: 108,
      },
      dailyRateInr: 499,
      weeklyRateInr: 2999,
      depositInr: 2000,
      location: 'Mumbai',
      isActive: true,
      isFeatured: false,
      rating: 4.8,
      reviewCount: 0,
      createdAt: new Date().toISOString(),
    });
  };

  const handleOpenEditVehicle = (v: Vehicle) => {
    setIsNewVehicle(false);
    setEditingVehicle({ ...v });
  };

  const handleSaveVehicleForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingVehicle || !editingVehicle.name) return;

    setSavingVehicle(true);
    try {
      const slug =
        editingVehicle.slug ||
        editingVehicle.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');

      const fullVehicle: Vehicle = {
        id: editingVehicle.id || `ev-${Date.now()}`,
        slug,
        name: editingVehicle.name,
        brand: editingVehicle.brand || 'Ather',
        category: (editingVehicle.category as VehicleCategory) || 'Scooter',
        description: editingVehicle.description || '',
        imagePath: editingVehicle.imagePath || 'https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=1200&q=80',
        imagePaths: editingVehicle.imagePaths?.length ? editingVehicle.imagePaths : [editingVehicle.imagePath || ''],
        specs: {
          rangeKm: Number(editingVehicle.specs?.rangeKm) || 100,
          topSpeedKph: Number(editingVehicle.specs?.topSpeedKph) || 80,
          batteryKwh: Number(editingVehicle.specs?.batteryKwh) || 3.5,
          chargingTimeHours: Number(editingVehicle.specs?.chargingTimeHours) || 4,
          weightKg: Number(editingVehicle.specs?.weightKg) || 105,
        },
        dailyRateInr: Number(editingVehicle.dailyRateInr) || 499,
        weeklyRateInr: Number(editingVehicle.weeklyRateInr) || 2999,
        depositInr: Number(editingVehicle.depositInr) || 2000,
        location: editingVehicle.location || 'Mumbai',
        isActive: editingVehicle.isActive ?? true,
        isFeatured: editingVehicle.isFeatured ?? false,
        rating: editingVehicle.rating ?? 4.8,
        reviewCount: editingVehicle.reviewCount ?? 1,
        createdAt: editingVehicle.createdAt || new Date().toISOString(),
      };

      await saveVehicleToFirestore(fullVehicle);
      setEditingVehicle(null);
      onRefreshVehicles();
    } catch (err) {
      console.error('Error saving vehicle:', err);
    } finally {
      setSavingVehicle(false);
    }
  };

  const handleSeedData = async () => {
    if (window.confirm('Reset/Seed default 8 Indian EVs into Firestore and local catalog?')) {
      setSeedStatus('Seeding vehicles...');
      try {
        const count = await seedVehiclesToFirestore();
        setSeedStatus(`Successfully seeded ${count} vehicles!`);
        onRefreshVehicles();
        setTimeout(() => setSeedStatus(null), 3500);
      } catch (err) {
        setSeedStatus('Seeding failed. Check console.');
      }
    }
  };

  // If user is not authorized
  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-[#0A0A0B] text-white py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md mx-auto bg-[#141416] border border-white/10 rounded-3xl p-8 sm:p-10 text-center shadow-2xl">
          <div className="w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center mx-auto mb-6">
            <ShieldAlert className="w-8 h-8" />
          </div>
          <h1 className="text-2xl font-black mb-2">Admin Console Restricted</h1>
          <p className="text-sm text-neutral-400 mb-6 leading-relaxed">
            {currentUser?.email ? (
              <>Signed in as <strong className="text-white">{currentUser.email}</strong>, which is not on the admin allow-list.</>
            ) : (
              'You must be signed in with an authorized fleet operator account to manage vehicles and bookings.'
            )}
          </p>

          <div className="space-y-3">
            <button
              type="button"
              onClick={onOpenAuthModal}
              className="w-full py-3 px-5 rounded-xl bg-[#D4FF00] text-[#0A0A0B] font-bold text-xs uppercase tracking-wider hover:bg-[#c2ea00] transition-colors cursor-pointer"
            >
              Sign In with Admin Account
            </button>

            {onDemoLogin && (
              <button
                type="button"
                onClick={() => onDemoLogin('admin')}
                className="w-full py-2.5 px-4 rounded-xl bg-white/5 hover:bg-white/10 text-white text-xs font-semibold border border-white/10 transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4 text-[#D4FF00]" />
                <span>Simulate Admin Access (ftcmehta@gmail.com)</span>
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Filter vehicles
  const filteredVehicles = vehicles.filter((v) => {
    const matchesSearch =
      v.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.brand.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.location.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSearch;
  });

  // Filter bookings
  const filteredBookings = allBookings.filter((b) => {
    const matchesStatus = statusFilter === 'All' || b.status === statusFilter;
    const matchesSearch =
      (b.vehicleName || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (b.userName || b.customerName || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (b.userEmail || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (b.bookingNumber || b.orderNumber || '').toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  return (
    <div className="min-h-screen bg-[#0A0A0B] text-white py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Admin Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[#141416] border border-white/10 rounded-3xl p-6 sm:p-8">
          <div>
            <div className="flex items-center gap-3">
              <span className="w-2.5 h-2.5 rounded-full bg-[#D4FF00] animate-pulse" />
              <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
                Fleet & Bookings Console
              </h1>
              <span className="px-2.5 py-0.5 rounded-full bg-[#D4FF00]/15 text-[#D4FF00] border border-[#D4FF00]/30 text-xs font-extrabold uppercase">
                Admin
              </span>
            </div>
            <p className="text-xs text-neutral-400 mt-1">
              Active Admin: <span className="text-white font-medium">{currentUser?.email}</span> · Real-time fleet sync
            </p>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            <button
              type="button"
              onClick={handleSeedData}
              className="py-2.5 px-4 rounded-xl bg-white/5 hover:bg-white/10 text-white text-xs font-semibold border border-white/10 transition-colors flex items-center gap-2 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5 text-[#D4FF00]" />
              <span>Reset / Seed 8 EVs</span>
            </button>
            <button
              type="button"
              onClick={handleOpenAddVehicle}
              className="py-2.5 px-4 rounded-xl bg-[#D4FF00] text-[#0A0A0B] font-bold text-xs uppercase tracking-wider hover:bg-[#c2ea00] transition-colors flex items-center gap-2 cursor-pointer shadow-[0_0_15px_rgba(212,255,0,0.25)]"
            >
              <Plus className="w-4 h-4" />
              <span>Add Vehicle</span>
            </button>
          </div>
        </div>

        {seedStatus && (
          <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-2xl p-4 text-emerald-400 text-sm flex items-center gap-2">
            <CheckCircle className="w-4 h-4" />
            <span>{seedStatus}</span>
          </div>
        )}

        {/* Tab Switcher & Search Bar */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 border-b border-white/10 pb-4">
          <div className="flex items-center gap-2 bg-[#141416] p-1 rounded-2xl border border-white/10">
            <button
              type="button"
              onClick={() => setActiveTab('vehicles')}
              className={`py-2 px-5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
                activeTab === 'vehicles'
                  ? 'bg-[#D4FF00] text-[#0A0A0B] shadow-sm'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              <Car className="w-3.5 h-3.5" />
              <span>Vehicles ({vehicles.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('bookings')}
              className={`py-2 px-5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
                activeTab === 'bookings'
                  ? 'bg-[#D4FF00] text-[#0A0A0B] shadow-sm'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>Bookings ({allBookings.length || '•'})</span>
            </button>
          </div>

          {/* Search bar */}
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 text-neutral-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                activeTab === 'vehicles'
                  ? 'Search vehicle, brand, city...'
                  : 'Search by booking #, name, email...'
              }
              className="w-full bg-[#141416] border border-white/10 rounded-xl pl-9 pr-4 py-2 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-[#D4FF00]"
            />
          </div>
        </div>

        {/* VEHICLES TAB */}
        {activeTab === 'vehicles' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredVehicles.map((v) => (
                <div
                  key={v.id}
                  className="bg-[#141416] border border-white/10 rounded-3xl overflow-hidden flex flex-col justify-between group hover:border-[#D4FF00]/40 transition-colors"
                >
                  <div className="relative aspect-[16/10] bg-neutral-900 overflow-hidden">
                    <img
                      src={v.imagePath}
                      alt={v.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute top-3 left-3 flex gap-1.5 flex-wrap">
                      <span className="px-2.5 py-0.5 rounded-full bg-[#0A0A0B]/80 backdrop-blur-md text-[#D4FF00] border border-white/10 text-[10px] font-bold">
                        {v.category}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-[#0A0A0B]/80 backdrop-blur-md text-white border border-white/10 text-[10px] font-semibold">
                        {v.location}
                      </span>
                    </div>

                    <div className="absolute top-3 right-3 flex gap-1.5">
                      {v.isFeatured && (
                        <span className="px-2 py-0.5 rounded-full bg-[#D4FF00] text-[#0A0A0B] text-[10px] font-extrabold uppercase">
                          Featured
                        </span>
                      )}
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          v.isActive
                            ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                            : 'bg-red-500/20 text-red-400 border border-red-500/30'
                        }`}
                      >
                        {v.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs uppercase font-extrabold text-[#D4FF00] tracking-wider">
                          {v.brand}
                        </span>
                        <span className="text-xs text-neutral-400 font-medium">
                          ★ {v.rating} ({v.reviewCount})
                        </span>
                      </div>
                      <h3 className="text-lg font-black text-white mt-0.5">{v.name}</h3>
                      <p className="text-xs text-neutral-400 line-clamp-2 mt-1">
                        {v.description}
                      </p>

                      <div className="grid grid-cols-3 gap-2 mt-3 pt-3 border-t border-white/10 text-center">
                        <div className="bg-white/[0.03] p-1.5 rounded-lg">
                          <span className="text-[10px] text-neutral-400 block">Range</span>
                          <span className="text-xs font-bold text-white">{v.specs.rangeKm} km</span>
                        </div>
                        <div className="bg-white/[0.03] p-1.5 rounded-lg">
                          <span className="text-[10px] text-neutral-400 block">Top Speed</span>
                          <span className="text-xs font-bold text-white">{v.specs.topSpeedKph} km/h</span>
                        </div>
                        <div className="bg-white/[0.03] p-1.5 rounded-lg">
                          <span className="text-[10px] text-neutral-400 block">Battery</span>
                          <span className="text-xs font-bold text-white">{v.specs.batteryKwh} kWh</span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between mt-3 pt-3 border-t border-white/10">
                        <div>
                          <span className="text-[10px] text-neutral-400 block">Daily / Weekly</span>
                          <span className="text-xs font-black text-white">
                            ₹{v.dailyRateInr} / ₹{v.weeklyRateInr}
                          </span>
                        </div>
                        <div className="text-right">
                          <span className="text-[10px] text-neutral-400 block">Deposit</span>
                          <span className="text-xs font-semibold text-neutral-300">
                            ₹{v.depositInr}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pt-3 border-t border-white/10">
                      <button
                        type="button"
                        onClick={() => handleOpenEditVehicle(v)}
                        className="flex-1 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-white text-xs font-semibold border border-white/10 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5 text-[#D4FF00]" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => navigateTo(`/vehicle/${v.slug}`)}
                        className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-neutral-400 hover:text-white border border-white/10 transition-colors cursor-pointer"
                        title="View Public Page"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteVehicle(v.id, v.name)}
                        className="p-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 transition-colors cursor-pointer"
                        title="Delete Vehicle"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* BOOKINGS TAB */}
        {activeTab === 'bookings' && (
          <div className="space-y-4">
            {/* Filter buttons */}
            <div className="flex items-center gap-2 overflow-x-auto pb-2">
              {['All', 'Confirmed', 'Active', 'Completed', 'Cancelled'].map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap cursor-pointer transition-colors ${
                    statusFilter === st
                      ? 'bg-[#D4FF00] text-[#0A0A0B]'
                      : 'bg-[#141416] text-neutral-400 hover:text-white border border-white/10'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>

            {loadingBookings ? (
              <div className="text-center py-12 text-sm text-neutral-400">Loading bookings...</div>
            ) : filteredBookings.length === 0 ? (
              <div className="bg-[#141416] border border-white/10 rounded-3xl p-12 text-center text-neutral-400">
                No bookings match the selected criteria.
              </div>
            ) : (
              <div className="space-y-4">
                {filteredBookings.map((b) => (
                  <div
                    key={b.id}
                    className="bg-[#141416] border border-white/10 rounded-2xl p-5 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4"
                  >
                    <div className="flex items-start sm:items-center gap-4">
                      <img
                        src={b.vehicleImage}
                        alt={b.vehicleName}
                        className="w-16 h-16 rounded-xl object-cover bg-neutral-900 border border-white/10 shrink-0"
                      />
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-bold text-white text-base">{b.vehicleName}</span>
                          <span className="text-xs text-[#D4FF00] font-mono font-bold">#{b.orderNumber || b.bookingNumber}</span>
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase ${
                              b.status === 'Active'
                                ? 'bg-lime-500/15 text-[#D4FF00] border border-lime-500/30'
                                : b.status === 'Confirmed'
                                ? 'bg-blue-500/15 text-blue-400 border border-blue-500/30'
                                : b.status === 'Completed'
                                ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                                : 'bg-red-500/15 text-red-400 border border-red-500/30'
                            }`}
                          >
                            {b.status}
                          </span>
                        </div>

                        <p className="text-xs text-neutral-400 mt-1">
                          Rider: <strong className="text-white">{b.customerName || b.userName}</strong> ({b.userEmail}) · Ph: {b.customerPhone || b.userPhone || 'N/A'}
                        </p>
                        <p className="text-xs text-neutral-400 flex items-center gap-1.5 mt-0.5">
                          <MapPin className="w-3.5 h-3.5 text-neutral-500" />
                          <span>{b.pickupLocation} · {b.startDate} to {b.endDate} ({b.totalDays || b.durationDays} days) · Payment: <span className="uppercase text-white font-semibold">{b.paymentMethod || 'UPI'}</span> ({b.paymentStatus || 'paid'})</span>
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-center gap-4 w-full lg:w-auto pt-3 lg:pt-0 border-t lg:border-t-0 border-white/10 justify-between">
                      <div className="text-left sm:text-right">
                        <span className="text-xs text-neutral-400 block">Total (Rent + GST + Dep)</span>
                        <span className="text-lg font-black text-[#D4FF00]">
                          ₹{(b.totalInr || b.totalAmountInr || 0).toLocaleString('en-IN')}
                        </span>
                        <span className="text-[10px] text-neutral-500 block">
                          Fare: ₹{b.subtotalInr} | Tax: ₹{b.taxInr} | Dep: ₹{b.depositInr}
                        </span>
                      </div>


                      <div className="flex items-center gap-2">
                        {b.status === 'Confirmed' && (
                          <button
                            type="button"
                            onClick={() => handleUpdateStatus(b.id, 'Active')}
                            className="py-1.5 px-3 rounded-lg bg-[#D4FF00] text-[#0A0A0B] text-xs font-bold uppercase hover:bg-[#c2ea00] cursor-pointer"
                          >
                            Handover EV (Active)
                          </button>
                        )}
                        {b.status === 'Active' && (
                          <button
                            type="button"
                            onClick={() => handleUpdateStatus(b.id, 'Completed')}
                            className="py-1.5 px-3 rounded-lg bg-emerald-500 text-[#0A0A0B] text-xs font-bold uppercase hover:bg-emerald-400 cursor-pointer"
                          >
                            Complete & Refund
                          </button>
                        )}
                        {b.status !== 'Cancelled' && b.status !== 'Completed' && (
                          <button
                            type="button"
                            onClick={() => handleUpdateStatus(b.id, 'Cancelled')}
                            className="py-1.5 px-3 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 text-xs font-semibold border border-red-500/20 cursor-pointer"
                          >
                            Cancel
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* EDIT / ADD VEHICLE MODAL */}
      {editingVehicle && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm overflow-y-auto">
          <div className="bg-[#141416] border border-white/10 rounded-3xl w-full max-w-2xl p-6 sm:p-8 text-white max-h-[90vh] overflow-y-auto space-y-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <h2 className="text-xl font-black">
                {isNewVehicle ? 'Add New Fleet Vehicle' : `Edit: ${editingVehicle.name}`}
              </h2>
              <button
                type="button"
                onClick={() => setEditingVehicle(null)}
                className="p-1 rounded-lg hover:bg-white/10 text-neutral-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveVehicleForm} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-neutral-400 mb-1">Vehicle Name *</label>
                  <input
                    type="text"
                    required
                    value={editingVehicle.name || ''}
                    onChange={(e) => setEditingVehicle({ ...editingVehicle, name: e.target.value })}
                    placeholder="e.g. Ather 450X Gen 3"
                    className="w-full bg-[#1c1c1f] border border-white/10 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-[#D4FF00]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-neutral-400 mb-1">Brand *</label>
                  <input
                    type="text"
                    required
                    value={editingVehicle.brand || ''}
                    onChange={(e) => setEditingVehicle({ ...editingVehicle, brand: e.target.value })}
                    placeholder="Ather, Ola, TVS, Revolt..."
                    className="w-full bg-[#1c1c1f] border border-white/10 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-[#D4FF00]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-neutral-400 mb-1">Category</label>
                  <select
                    value={editingVehicle.category || 'Scooter'}
                    onChange={(e) =>
                      setEditingVehicle({ ...editingVehicle, category: e.target.value as VehicleCategory })
                    }
                    className="w-full bg-[#1c1c1f] border border-white/10 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-[#D4FF00]"
                  >
                    <option value="Scooter">Scooter</option>
                    <option value="Bike">Bike</option>
                    <option value="E-Cycle">E-Cycle</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-neutral-400 mb-1">City Hub</label>
                  <select
                    value={editingVehicle.location || 'Mumbai'}
                    onChange={(e) => setEditingVehicle({ ...editingVehicle, location: e.target.value })}
                    className="w-full bg-[#1c1c1f] border border-white/10 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-[#D4FF00]"
                  >
                    {CITIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-neutral-400 mb-1">Custom Slug</label>
                  <input
                    type="text"
                    value={editingVehicle.slug || ''}
                    onChange={(e) => setEditingVehicle({ ...editingVehicle, slug: e.target.value })}
                    placeholder="ather-450x"
                    className="w-full bg-[#1c1c1f] border border-white/10 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-[#D4FF00]"
                  />
                </div>
              </div>

              {/* Pricing */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 bg-white/[0.02] border border-white/10 rounded-2xl">
                <div>
                  <label className="block text-xs font-semibold text-neutral-400 mb-1">Daily Rate (₹)</label>
                  <input
                    type="number"
                    min="100"
                    value={editingVehicle.dailyRateInr || 499}
                    onChange={(e) =>
                      setEditingVehicle({ ...editingVehicle, dailyRateInr: Number(e.target.value) })
                    }
                    className="w-full bg-[#1c1c1f] border border-white/10 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-[#D4FF00]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-neutral-400 mb-1">Weekly Rate (₹)</label>
                  <input
                    type="number"
                    min="500"
                    value={editingVehicle.weeklyRateInr || 2999}
                    onChange={(e) =>
                      setEditingVehicle({ ...editingVehicle, weeklyRateInr: Number(e.target.value) })
                    }
                    className="w-full bg-[#1c1c1f] border border-white/10 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-[#D4FF00]"
                  />
                  <span className="text-[10px] text-neutral-500">Should be &lt; Daily × 7</span>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-neutral-400 mb-1">Security Deposit (₹)</label>
                  <input
                    type="number"
                    min="0"
                    value={editingVehicle.depositInr || 2000}
                    onChange={(e) =>
                      setEditingVehicle({ ...editingVehicle, depositInr: Number(e.target.value) })
                    }
                    className="w-full bg-[#1c1c1f] border border-white/10 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-[#D4FF00]"
                  />
                </div>
              </div>

              {/* Specs */}
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 p-4 bg-white/[0.02] border border-white/10 rounded-2xl">
                <div>
                  <label className="block text-[11px] font-semibold text-neutral-400 mb-1">Range (km)</label>
                  <input
                    type="number"
                    value={editingVehicle.specs?.rangeKm || 100}
                    onChange={(e) =>
                      setEditingVehicle({
                        ...editingVehicle,
                        specs: { ...editingVehicle.specs!, rangeKm: Number(e.target.value) },
                      })
                    }
                    className="w-full bg-[#1c1c1f] border border-white/10 rounded-xl px-2.5 py-1.5 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-neutral-400 mb-1">Top Speed (kph)</label>
                  <input
                    type="number"
                    value={editingVehicle.specs?.topSpeedKph || 80}
                    onChange={(e) =>
                      setEditingVehicle({
                        ...editingVehicle,
                        specs: { ...editingVehicle.specs!, topSpeedKph: Number(e.target.value) },
                      })
                    }
                    className="w-full bg-[#1c1c1f] border border-white/10 rounded-xl px-2.5 py-1.5 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-neutral-400 mb-1">Battery (kWh)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={editingVehicle.specs?.batteryKwh || 3.7}
                    onChange={(e) =>
                      setEditingVehicle({
                        ...editingVehicle,
                        specs: { ...editingVehicle.specs!, batteryKwh: Number(e.target.value) },
                      })
                    }
                    className="w-full bg-[#1c1c1f] border border-white/10 rounded-xl px-2.5 py-1.5 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-neutral-400 mb-1">Charge (hrs)</label>
                  <input
                    type="number"
                    step="0.5"
                    value={editingVehicle.specs?.chargingTimeHours || 4}
                    onChange={(e) =>
                      setEditingVehicle({
                        ...editingVehicle,
                        specs: { ...editingVehicle.specs!, chargingTimeHours: Number(e.target.value) },
                      })
                    }
                    className="w-full bg-[#1c1c1f] border border-white/10 rounded-xl px-2.5 py-1.5 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-neutral-400 mb-1">Weight (kg)</label>
                  <input
                    type="number"
                    value={editingVehicle.specs?.weightKg || 108}
                    onChange={(e) =>
                      setEditingVehicle({
                        ...editingVehicle,
                        specs: { ...editingVehicle.specs!, weightKg: Number(e.target.value) },
                      })
                    }
                    className="w-full bg-[#1c1c1f] border border-white/10 rounded-xl px-2.5 py-1.5 text-xs text-white"
                  />
                </div>
              </div>

              {/* Main Image */}
              <div>
                <label className="block text-xs font-semibold text-neutral-400 mb-1">Main Image URL</label>
                <input
                  type="url"
                  value={editingVehicle.imagePath || ''}
                  onChange={(e) => setEditingVehicle({ ...editingVehicle, imagePath: e.target.value })}
                  placeholder="https://images.unsplash.com/photo-..."
                  className="w-full bg-[#1c1c1f] border border-white/10 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-[#D4FF00]"
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs font-semibold text-neutral-400 mb-1">Description</label>
                <textarea
                  rows={3}
                  value={editingVehicle.description || ''}
                  onChange={(e) => setEditingVehicle({ ...editingVehicle, description: e.target.value })}
                  className="w-full bg-[#1c1c1f] border border-white/10 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-[#D4FF00]"
                />
              </div>

              {/* Toggles */}
              <div className="flex items-center gap-6 pt-2">
                <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold">
                  <input
                    type="checkbox"
                    checked={editingVehicle.isActive ?? true}
                    onChange={(e) => setEditingVehicle({ ...editingVehicle, isActive: e.target.checked })}
                    className="w-4 h-4 rounded text-[#D4FF00] accent-[#D4FF00]"
                  />
                  <span>Active for Bookings</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold">
                  <input
                    type="checkbox"
                    checked={editingVehicle.isFeatured ?? false}
                    onChange={(e) => setEditingVehicle({ ...editingVehicle, isFeatured: e.target.checked })}
                    className="w-4 h-4 rounded text-[#D4FF00] accent-[#D4FF00]"
                  />
                  <span>Featured on Homepage</span>
                </label>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setEditingVehicle(null)}
                  className="py-2.5 px-5 rounded-xl bg-white/5 hover:bg-white/10 text-white text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingVehicle}
                  className="py-2.5 px-6 rounded-xl bg-[#D4FF00] text-[#0A0A0B] text-xs font-bold uppercase tracking-wider hover:bg-[#c2ea00] disabled:opacity-50 cursor-pointer"
                >
                  {savingVehicle ? 'Saving...' : 'Save Vehicle'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
