import { FC, useState } from 'react';
import {
  Calendar,
  CheckCircle,
  Clock,
  MapPin,
  ShieldCheck,
  Zap,
  ArrowRight,
  AlertCircle,
  PhoneCall,
  FileText,
  XCircle,
} from 'lucide-react';
import { Booking, BookingStatus } from '../types/ev';
import { navigateTo } from '../lib/router';
import { updateBookingStatusInFirestore } from '../lib/firebase';

interface BookingsPageProps {
  bookings: Booking[];
  onRefreshBookings?: () => void;
}

export const BookingsPage: FC<BookingsPageProps> = ({
  bookings,
  onRefreshBookings,
}) => {
  const [activeTab, setActiveTab] = useState<'all' | 'active' | 'completed'>('all');
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  const filteredBookings = bookings.filter((b) => {
    if (activeTab === 'active') return b.status === 'Confirmed' || b.status === 'Active';
    if (activeTab === 'completed') return b.status === 'Completed' || b.status === 'Cancelled';
    return true;
  });

  const handleCancelBooking = async (bookingId: string) => {
    if (!window.confirm('Are you sure you want to cancel this booking? Your deposit and rental fee will be refunded.')) {
      return;
    }
    setCancellingId(bookingId);
    try {
      await updateBookingStatusInFirestore(bookingId, 'Cancelled');
      if (onRefreshBookings) onRefreshBookings();
    } catch (err) {
      console.error('Failed to cancel booking:', err);
    } finally {
      setCancellingId(null);
    }
  };

  const getStatusBadge = (status: BookingStatus) => {
    switch (status) {
      case 'Confirmed':
        return (
          <span className="px-3 py-1 rounded-full text-xs font-mono font-bold uppercase tracking-wider bg-[#D4FF00]/15 text-[#D4FF00] border border-[#D4FF00]/30 flex items-center gap-1.5">
            <CheckCircle className="w-3.5 h-3.5" />
            Confirmed
          </span>
        );
      case 'Active':
        return (
          <span className="px-3 py-1 rounded-full text-xs font-mono font-bold uppercase tracking-wider bg-cyan-500/15 text-cyan-400 border border-cyan-500/30 flex items-center gap-1.5">
            <Zap className="w-3.5 h-3.5" />
            Active Ride
          </span>
        );
      case 'Completed':
        return (
          <span className="px-3 py-1 rounded-full text-xs font-mono font-bold uppercase tracking-wider bg-gray-500/15 text-gray-300 border border-gray-500/30 flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5" />
            Completed
          </span>
        );
      case 'Cancelled':
        return (
          <span className="px-3 py-1 rounded-full text-xs font-mono font-bold uppercase tracking-wider bg-red-500/15 text-red-400 border border-red-500/30 flex items-center gap-1.5">
            <XCircle className="w-3.5 h-3.5" />
            Cancelled
          </span>
        );
    }
  };

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-white/10">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono font-bold text-[#D4FF00] uppercase tracking-wider">
            <Calendar className="w-4 h-4" />
            <span>Rental Records</span>
          </div>
          <h1 className="font-display font-black text-3xl sm:text-5xl text-white uppercase tracking-tight mt-1">
            My EV Bookings
          </h1>
          <p className="text-xs sm:text-sm text-gray-400 mt-1">
            Manage your ongoing rentals, view pickup station details, and download digital rental slips.
          </p>
        </div>

        {/* Tab Filters */}
        <div className="flex p-1 bg-white/5 border border-white/10 rounded-2xl text-xs font-semibold">
          <button
            type="button"
            onClick={() => setActiveTab('all')}
            className={`px-4 py-2 rounded-xl transition-colors cursor-pointer ${
              activeTab === 'all' ? 'bg-[#D4FF00] text-[#0A0A0B] font-bold' : 'text-gray-400 hover:text-white'
            }`}
          >
            All ({bookings.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('active')}
            className={`px-4 py-2 rounded-xl transition-colors cursor-pointer ${
              activeTab === 'active' ? 'bg-[#D4FF00] text-[#0A0A0B] font-bold' : 'text-gray-400 hover:text-white'
            }`}
          >
            Upcoming & Active
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('completed')}
            className={`px-4 py-2 rounded-xl transition-colors cursor-pointer ${
              activeTab === 'completed' ? 'bg-[#D4FF00] text-[#0A0A0B] font-bold' : 'text-gray-400 hover:text-white'
            }`}
          >
            Past Rides
          </button>
        </div>
      </div>

      {/* Bookings List */}
      {filteredBookings.length > 0 ? (
        <div className="space-y-6">
          {filteredBookings.map((b) => (
            <div
              key={b.id}
              className="bg-[#111215] border border-white/10 rounded-3xl p-6 sm:p-8 space-y-6 hover:border-white/20 transition-all"
            >
              {/* Top Row: Booking ID, Vehicle Name, Status */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/10">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-white/5 overflow-hidden shrink-0 border border-white/10">
                    <img src={b.vehicleImage} alt={b.vehicleName} className="w-full h-full object-cover" />
                  </div>
                  <div>
                    <span className="text-[11px] font-mono font-bold text-[#D4FF00] uppercase tracking-wider block">
                      Order: {b.orderNumber || b.bookingNumber}
                    </span>
                    <h3 className="font-display text-xl sm:text-2xl font-bold text-white mt-0.5">
                      {b.vehicleName}
                    </h3>
                    <p className="text-xs text-gray-400 flex items-center gap-1.5 mt-0.5">
                      <MapPin className="w-3.5 h-3.5 text-[#D4FF00]" />
                      <span>{b.pickupLocation}</span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  {getStatusBadge(b.status)}
                </div>
              </div>

              {/* Dates & Rental Metrics */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 rounded-2xl bg-white/[0.02] border border-white/5 text-xs">
                <div>
                  <span className="text-gray-400 text-[10px] uppercase font-mono block">Pickup Date</span>
                  <p className="font-mono font-bold text-white mt-0.5">{b.startDate}</p>
                </div>
                <div>
                  <span className="text-gray-400 text-[10px] uppercase font-mono block">Return Date</span>
                  <p className="font-mono font-bold text-white mt-0.5">{b.endDate}</p>
                </div>
                <div>
                  <span className="text-gray-400 text-[10px] uppercase font-mono block">Total Days</span>
                  <p className="font-mono font-bold text-white mt-0.5">
                    {b.totalDays || b.durationDays} {(b.totalDays || b.durationDays) === 1 ? 'Day' : 'Days'}
                  </p>
                  <span className="text-[10px] text-gray-500">Qty: {b.quantity || 1}</span>
                </div>
                <div>
                  <span className="text-gray-400 text-[10px] uppercase font-mono block">Total (Rent + GST + Dep)</span>
                  <p className="font-display text-lg font-black text-[#D4FF00]">
                    ₹{(b.totalInr || b.totalAmountInr || 0).toLocaleString('en-IN')}
                  </p>
                  <span className="text-[10px] text-gray-500 block">
                    Fare: ₹{b.subtotalInr} · Tax: ₹{b.taxInr} · Dep: ₹{b.depositInr}
                  </span>
                </div>
              </div>

              {/* Rider Info & Action Buttons */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
                <div className="text-xs text-gray-400 font-mono">
                  <span>Rider: {b.customerName || b.userName} · {b.customerPhone || b.userPhone}</span>
                  <span className="block text-[11px] text-gray-500">
                    Payment: <span className="uppercase text-white font-semibold">{b.paymentMethod || 'UPI'}</span> ({b.paymentStatus || 'paid'})
                  </span>
                  {b.drivingLicenseNumber && (
                    <span className="block text-[11px] text-gray-500">DL: {b.drivingLicenseNumber}</span>
                  )}
                </div>


                <div className="flex flex-wrap items-center gap-3">
                  {/* Roadside Assistance trigger */}
                  <a
                    href="tel:+919876543210"
                    className="px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
                  >
                    <PhoneCall className="w-3.5 h-3.5 text-[#D4FF00]" />
                    <span>24x7 Roadside</span>
                  </a>

                  {/* Cancel Booking if Confirmed */}
                  {b.status === 'Confirmed' && (
                    <button
                      type="button"
                      disabled={cancellingId === b.id}
                      onClick={() => handleCancelBooking(b.id)}
                      className="px-3.5 py-2 rounded-xl border border-red-500/30 text-red-400 hover:bg-red-500/10 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50"
                    >
                      {cancellingId === b.id ? 'Cancelling...' : 'Cancel Booking'}
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* Empty State */
        <div className="p-12 sm:p-16 text-center rounded-3xl bg-[#111215] border border-white/10 space-y-4">
          <div className="w-16 h-16 rounded-full bg-[#D4FF00]/10 border border-[#D4FF00]/30 text-[#D4FF00] flex items-center justify-center mx-auto">
            <Zap className="w-8 h-8 fill-[#D4FF00]" />
          </div>
          <h3 className="font-display text-2xl font-black uppercase text-white">
            No Rental Bookings Found
          </h3>
          <p className="text-xs text-gray-400 max-w-md mx-auto leading-relaxed">
            You don't have any reservations under this tab yet. Choose from our lineup of Ather, Ola, Ultraviolette, and TVS vehicles and hit the road!
          </p>
          <button
            type="button"
            onClick={() => navigateTo('/vehicles')}
            className="px-7 py-3 rounded-2xl bg-[#D4FF00] text-[#0A0A0B] text-xs font-black uppercase tracking-wider hover:bg-[#c4ed00] transition-transform hover:scale-105 active:scale-95 cursor-pointer"
          >
            Explore & Book an EV →
          </button>
        </div>
      )}
    </div>
  );
};
