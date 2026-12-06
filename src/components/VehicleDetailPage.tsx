import { FC, useState, useEffect, useMemo } from 'react';
import {
  ArrowLeft,
  BatteryCharging,
  Gauge,
  MapPin,
  ShieldCheck,
  Star,
  Zap,
  Calendar,
  CheckCircle,
  HelpCircle,
  Clock,
  Weight,
  Send,
  Sparkles,
  PhoneCall,
  Info,
} from 'lucide-react';
import { User } from 'firebase/auth';
import { Vehicle, Review, Booking } from '../types/ev';
import { navigateTo } from '../lib/router';
import {
  getReviewsForVehicle,
  addReviewToFirestore,
  createBookingInFirestore,
} from '../lib/firebase';

interface VehicleDetailPageProps {
  slug: string;
  vehicles: Vehicle[];
  currentUser: User | null;
  onBookingSuccess?: (booking: Booking) => void;
}

export const VehicleDetailPage: FC<VehicleDetailPageProps> = ({
  slug,
  vehicles,
  currentUser,
  onBookingSuccess,
}) => {
  const vehicle = vehicles.find((v) => v.slug === slug) || vehicles[0];

  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loadingReviews, setLoadingReviews] = useState(true);

  // Booking Form State
  const todayStr = new Date().toISOString().split('T')[0];
  const inThreeDays = new Date();
  inThreeDays.setDate(inThreeDays.getDate() + 3);
  const defaultReturnStr = inThreeDays.toISOString().split('T')[0];

  const [startDate, setStartDate] = useState<string>(todayStr);
  const [endDate, setEndDate] = useState<string>(defaultReturnStr);
  const [fullName, setFullName] = useState<string>(currentUser?.displayName || '');
  const [email, setEmail] = useState<string>(currentUser?.email || '');
  const [phone, setPhone] = useState<string>('');
  const [licenseNumber, setLicenseNumber] = useState<string>('');
  const [pickupHub, setPickupHub] = useState<string>(`${vehicle?.location || 'Central'} Metro Depot`);
  const [isSubmittingBooking, setIsSubmittingBooking] = useState(false);
  const [bookingError, setBookingError] = useState<string | null>(null);

  // Review Form State
  const [newRating, setNewRating] = useState<number>(5);
  const [reviewerName, setReviewerName] = useState<string>(currentUser?.displayName || '');
  const [reviewComment, setReviewComment] = useState<string>('');
  const [submittingReview, setSubmittingReview] = useState<boolean>(false);

  // Load reviews
  useEffect(() => {
    if (!vehicle) return;
    let isMounted = true;
    getReviewsForVehicle(vehicle.id).then((revs) => {
      if (isMounted) {
        setReviews(revs);
        setLoadingReviews(false);
      }
    });
    return () => {
      isMounted = false;
    };
  }, [vehicle]);

  // Gallery images array
  const gallery = useMemo(() => {
    if (!vehicle) return [];
    if (vehicle.imagePaths && vehicle.imagePaths.length > 0) {
      return vehicle.imagePaths;
    }
    return [vehicle.imagePath];
  }, [vehicle]);

  // Calculate rental duration in days
  const durationDays = useMemo(() => {
    if (!startDate || !endDate) return 1;
    const start = new Date(startDate).getTime();
    const end = new Date(endDate).getTime();
    const diff = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
    return Math.max(1, diff);
  }, [startDate, endDate]);

  // Optimal pricing calculation (applies weekly rates if duration >= 7 days)
  const pricingBreakdown = useMemo(() => {
    if (!vehicle) return { rental: 0, deposit: 0, gst: 0, total: 0, rateType: 'daily' as const };
    const weeks = Math.floor(durationDays / 7);
    const extraDays = durationDays % 7;

    let rental = 0;
    let rateType: 'daily' | 'weekly' | 'custom' = 'daily';

    if (weeks > 0) {
      rental = weeks * vehicle.weeklyRateInr + extraDays * vehicle.dailyRateInr;
      rateType = 'weekly';
    } else {
      rental = durationDays * vehicle.dailyRateInr;
      rateType = 'daily';
    }

    const deposit = vehicle.depositInr;
    const gst = Math.round(rental * 0.18); // 18% GST on rental service
    const total = rental + deposit + gst;

    return {
      rental,
      deposit,
      gst,
      total,
      rateType,
    };
  }, [vehicle, durationDays]);

  // Generate 30-day interactive availability calendar
  const calendarDays = useMemo(() => {
    const days = [];
    const baseDate = new Date();
    for (let i = 0; i < 30; i++) {
      const d = new Date(baseDate);
      d.setDate(baseDate.getDate() + i);
      const iso = d.toISOString().split('T')[0];
      const isSelected = iso >= startDate && iso <= endDate;
      const isStart = iso === startDate;
      const isEnd = iso === endDate;
      // Pretend 2 days in the future are booked for realistic demo
      const isBooked = i === 12 || i === 13;
      days.push({
        date: d,
        iso,
        dayNum: d.getDate(),
        dayName: d.toLocaleDateString('en-US', { weekday: 'short' }),
        isSelected,
        isStart,
        isEnd,
        isBooked,
      });
    }
    return days;
  }, [startDate, endDate]);

  if (!vehicle) {
    return (
      <div className="max-w-[1360px] mx-auto px-4 py-20 text-center text-white">
        <p className="text-xl font-bold">Vehicle not found.</p>
        <button
          type="button"
          onClick={() => navigateTo('/vehicles')}
          className="mt-4 px-6 py-2.5 rounded-xl bg-[#D4FF00] text-[#0A0A0B] text-xs font-bold uppercase"
        >
          Back to Fleet
        </button>
      </div>
    );
  }

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBookingError(null);

    if (!fullName.trim() || !email.trim() || !phone.trim()) {
      setBookingError('Please enter your full name, email address, and mobile number.');
      return;
    }

    if (durationDays < 1) {
      setBookingError('Return date must be on or after pickup date.');
      return;
    }

    setIsSubmittingBooking(true);
    try {
      const orderNumber = `EV-${Math.floor(1000 + Math.random() * 9000)}`;
      const bookingData: Booking = {
        id: `book-${Date.now()}`,
        orderNumber,
        userId: currentUser?.uid || `guest-${Date.now()}`,
        userEmail: email.trim(),
        vehicleId: vehicle.id,
        vehicleName: vehicle.name,
        startDate,
        endDate,
        totalDays: durationDays,
        quantity: 1,
        dailyRateApplied: vehicle.dailyRateInr,
        weeklyRateApplied: vehicle.weeklyRateInr,
        subtotalInr: pricingBreakdown.rental,
        depositInr: pricingBreakdown.deposit,
        taxInr: pricingBreakdown.gst,
        totalInr: pricingBreakdown.total,
        paymentMethod: 'upi',
        paymentStatus: 'paid',
        status: 'Confirmed',
        pickupLocation: pickupHub,
        customerName: fullName.trim(),
        customerPhone: phone.trim(),
        createdAt: new Date().toISOString(),

        // Auxiliary UI helpers
        vehicleImage: vehicle.imagePath,
        vehicleBrand: vehicle.brand,
        vehicleCategory: vehicle.category,
        vehicleLocation: vehicle.location,
        drivingLicenseNumber: licenseNumber.trim() || undefined,
        bookingNumber: orderNumber,
        durationDays,
        userName: fullName.trim(),
        userPhone: phone.trim(),
        totalAmountInr: pricingBreakdown.total,
        rentalAmountInr: pricingBreakdown.rental,
        dailyRateInr: vehicle.dailyRateInr,
        weeklyRateInr: vehicle.weeklyRateInr,
      };


      await createBookingInFirestore(bookingData);
      if (onBookingSuccess) {
        onBookingSuccess(bookingData);
      }
      navigateTo('/bookings');
    } catch (err) {
      console.error('Booking failed:', err);
      setBookingError('Unable to complete booking. Please try again.');
    } finally {
      setIsSubmittingBooking(false);
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewComment.trim() || !reviewerName.trim()) return;

    setSubmittingReview(true);
    try {
      const rev: Review = {
        id: `rev-${Date.now()}`,
        vehicleId: vehicle.id,
        userId: currentUser?.uid || 'guest-user',
        userName: reviewerName.trim(),
        rating: newRating,
        comment: reviewComment.trim(),
        date: new Date().toISOString().split('T')[0],
      };
      await addReviewToFirestore(rev);
      setReviews((prev) => [rev, ...prev]);
      setReviewComment('');
    } catch (err) {
      console.error('Review submit failed:', err);
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-12">
      {/* Back button */}
      <div>
        <button
          type="button"
          onClick={() => navigateTo('/vehicles')}
          className="inline-flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-gray-400 hover:text-[#D4FF00] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to EV Fleet</span>
        </button>
      </div>

      {/* Main Product Layout: Left Gallery & Specs / Right Sticky Booking Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Left Column (Images, Technical Specs, Inclusions, 30-Day Calendar, Reviews) */}
        <div className="lg:col-span-7 xl:col-span-8 space-y-10">
          {/* Main Gallery */}
          <div className="space-y-4">
            <div className="relative aspect-[16/10] bg-[#111215] border border-white/10 rounded-3xl overflow-hidden shadow-2xl">
              <img
                src={gallery[activeImageIndex] || vehicle.imagePath}
                alt={vehicle.name}
                className="w-full h-full object-cover transition-all duration-300"
              />

              <div className="absolute top-4 left-4 flex items-center gap-2">
                <span className="px-3 py-1 rounded-xl bg-[#0A0A0B]/85 backdrop-blur-md text-[#D4FF00] text-xs font-mono font-bold uppercase tracking-wider border border-white/10 flex items-center gap-1.5">
                  <Zap className="w-3.5 h-3.5 fill-[#D4FF00]" />
                  {vehicle.category}
                </span>
                <span className="px-3 py-1 rounded-xl bg-[#0A0A0B]/85 backdrop-blur-md text-white text-xs font-semibold border border-white/10 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#D4FF00]" />
                  {vehicle.location} Hub
                </span>
              </div>
            </div>

            {/* Thumbnail Selectors */}
            {gallery.length > 1 && (
              <div className="flex gap-3 overflow-x-auto no-scrollbar py-1">
                {gallery.map((img, idx) => (
                  <button
                    key={img + idx}
                    type="button"
                    onClick={() => setActiveImageIndex(idx)}
                    className={`relative w-24 h-16 rounded-xl overflow-hidden border-2 transition-all cursor-pointer shrink-0 ${
                      activeImageIndex === idx
                        ? 'border-[#D4FF00] scale-105'
                        : 'border-white/15 opacity-60 hover:opacity-100'
                    }`}
                  >
                    <img src={img} alt="Thumb" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Title & Description */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-gray-400">
              <span>{vehicle.brand}</span>
              <span>·</span>
              <span className="flex items-center gap-1 text-white">
                <Star className="w-3.5 h-3.5 fill-[#FBBF24] text-[#FBBF24]" />
                {vehicle.rating.toFixed(1)} ({vehicle.reviewCount} verified reviews)
              </span>
            </div>

            <h1 className="font-display font-black text-3xl sm:text-5xl text-white uppercase tracking-tight">
              {vehicle.name}
            </h1>

            <p className="text-sm sm:text-base text-gray-300 leading-relaxed pt-1">
              {vehicle.description}
            </p>
          </div>

          {/* Technical Specifications Grid */}
          <div className="space-y-4">
            <h3 className="font-display text-xl font-bold uppercase tracking-wider text-white flex items-center gap-2">
              <Zap className="w-5 h-5 text-[#D4FF00]" />
              Engineering & Performance Specs
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div className="p-4 rounded-2xl bg-[#111215] border border-white/10 space-y-1">
                <span className="text-[11px] font-mono uppercase text-gray-400 flex items-center gap-1.5">
                  <BatteryCharging className="w-3.5 h-3.5 text-[#D4FF00]" />
                  Real IDC Range
                </span>
                <p className="font-display text-2xl font-black text-white">{vehicle.specs.rangeKm} km</p>
                <p className="text-[10px] text-gray-500 font-mono">Per full charge cycle</p>
              </div>

              <div className="p-4 rounded-2xl bg-[#111215] border border-white/10 space-y-1">
                <span className="text-[11px] font-mono uppercase text-gray-400 flex items-center gap-1.5">
                  <Gauge className="w-3.5 h-3.5 text-[#D4FF00]" />
                  Top Speed
                </span>
                <p className="font-display text-2xl font-black text-white">{vehicle.specs.topSpeedKph} km/h</p>
                <p className="text-[10px] text-gray-500 font-mono">Multi-mode electronic governor</p>
              </div>

              <div className="p-4 rounded-2xl bg-[#111215] border border-white/10 space-y-1">
                <span className="text-[11px] font-mono uppercase text-gray-400 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-[#D4FF00]" />
                  Charge Time
                </span>
                <p className="font-display text-2xl font-black text-white">{vehicle.specs.chargingTimeHours} Hours</p>
                <p className="text-[10px] text-gray-500 font-mono">Standard 15A 3-pin socket</p>
              </div>

              <div className="p-4 rounded-2xl bg-[#111215] border border-white/10 space-y-1">
                <span className="text-[11px] font-mono uppercase text-gray-400 flex items-center gap-1.5">
                  <Zap className="w-3.5 h-3.5 text-[#D4FF00]" />
                  Battery Pack
                </span>
                <p className="font-display text-2xl font-black text-white">{vehicle.specs.batteryKwh} kWh</p>
                <p className="text-[10px] text-gray-500 font-mono">IP67 Waterproof Lithium-Ion</p>
              </div>

              <div className="p-4 rounded-2xl bg-[#111215] border border-white/10 space-y-1">
                <span className="text-[11px] font-mono uppercase text-gray-400 flex items-center gap-1.5">
                  <Weight className="w-3.5 h-3.5 text-[#D4FF00]" />
                  Kerb Weight
                </span>
                <p className="font-display text-2xl font-black text-white">{vehicle.specs.weightKg} kg</p>
                <p className="text-[10px] text-gray-500 font-mono">Agile urban chassis balance</p>
              </div>

              <div className="p-4 rounded-2xl bg-[#111215] border border-white/10 space-y-1">
                <span className="text-[11px] font-mono uppercase text-gray-400 flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#D4FF00]" />
                  Refundable Deposit
                </span>
                <p className="font-display text-2xl font-black text-[#D4FF00]">₹{vehicle.depositInr}</p>
                <p className="text-[10px] text-gray-500 font-mono">Auto-reversed on handover</p>
              </div>
            </div>
          </div>

          {/* Complimentary Inclusions */}
          <div className="p-6 rounded-3xl bg-white/[0.03] border border-white/10 space-y-4">
            <h4 className="font-display text-lg font-bold uppercase tracking-wider text-white">
              Every Lilypad Rental Includes:
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-gray-300">
              <div className="flex items-center gap-2.5">
                <CheckCircle className="w-4 h-4 text-[#D4FF00] shrink-0" />
                <span>1 ISI Certified Clean Sanitized Helmet</span>
              </div>
              <div className="flex items-center gap-2.5">
                <CheckCircle className="w-4 h-4 text-[#D4FF00] shrink-0" />
                <span>Compact Portable 15A Home Charging Cable</span>
              </div>
              <div className="flex items-center gap-2.5">
                <CheckCircle className="w-4 h-4 text-[#D4FF00] shrink-0" />
                <span>24x7 Pan-City Roadside Puncture & Towing</span>
              </div>
              <div className="flex items-center gap-2.5">
                <CheckCircle className="w-4 h-4 text-[#D4FF00] shrink-0" />
                <span>Comprehensive Third-Party & Theft Insurance</span>
              </div>
            </div>
          </div>

          {/* 30-Day Availability Calendar */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-display text-xl font-bold uppercase tracking-wider text-white flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-[#D4FF00]" />
                  30-Day Live Fleet Availability
                </h3>
                <p className="text-xs text-gray-400 mt-0.5">
                  Click any available date to set your pickup date and start your reservation.
                </p>
              </div>
              <div className="flex items-center gap-3 text-xs font-mono">
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#D4FF00]" />
                  Selected
                </span>
                <span className="flex items-center gap-1.5 text-gray-400">
                  <span className="w-2.5 h-2.5 rounded-full bg-white/20" />
                  Available
                </span>
              </div>
            </div>

            <div className="grid grid-cols-5 sm:grid-cols-7 lg:grid-cols-10 gap-2 p-4 bg-[#111215] border border-white/10 rounded-2xl">
              {calendarDays.map((item) => (
                <button
                  key={item.iso}
                  type="button"
                  disabled={item.isBooked}
                  onClick={() => {
                    if (item.iso < startDate) {
                      setStartDate(item.iso);
                    } else {
                      setEndDate(item.iso);
                    }
                  }}
                  className={`p-2.5 rounded-xl text-center border transition-all cursor-pointer ${
                    item.isBooked
                      ? 'bg-red-500/10 border-red-500/20 text-gray-500 cursor-not-allowed opacity-50'
                      : item.isSelected
                      ? 'bg-[#D4FF00] text-[#0A0A0B] border-[#D4FF00] font-bold shadow-md'
                      : 'bg-white/5 border-white/10 text-white hover:border-[#D4FF00]'
                  }`}
                >
                  <p className="text-[10px] uppercase font-mono">{item.dayName}</p>
                  <p className="font-display text-base font-bold">{item.dayNum}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Customer Reviews & Form */}
          <div className="space-y-6 pt-6 border-t border-white/10">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-xl font-bold uppercase tracking-wider text-white flex items-center gap-2">
                <Star className="w-5 h-5 text-[#FBBF24]" />
                Rider Reviews ({reviews.length})
              </h3>
            </div>

            {/* Submit a review */}
            <form onSubmit={handleReviewSubmit} className="p-5 rounded-2xl bg-[#111215] border border-white/10 space-y-3">
              <h4 className="text-xs font-mono font-bold uppercase text-gray-300">Share Your Experience</h4>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setNewRating(star)}
                      className="p-1 cursor-pointer"
                    >
                      <Star
                        className={`w-5 h-5 ${
                          star <= newRating ? 'fill-[#FBBF24] text-[#FBBF24]' : 'text-gray-600'
                        }`}
                      />
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  required
                  value={reviewerName}
                  onChange={(e) => setReviewerName(e.target.value)}
                  placeholder="Your Name (e.g. Rahul M.)"
                  className="flex-1 px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white placeholder:text-gray-500 focus:outline-none focus:border-[#D4FF00]"
                />
              </div>

              <textarea
                rows={3}
                required
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="How was the acceleration, range, and pickup experience?"
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white placeholder:text-gray-500 focus:outline-none focus:border-[#D4FF00]"
              />

              <button
                type="submit"
                disabled={submittingReview}
                className="px-4 py-2 rounded-xl bg-[#D4FF00] hover:bg-[#c4ed00] text-[#0A0A0B] text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{submittingReview ? 'Posting...' : 'Post Verified Review'}</span>
              </button>
            </form>

            {/* Reviews List */}
            <div className="space-y-3">
              {reviews.map((rev) => (
                <div key={rev.id} className="p-4 rounded-2xl bg-[#111215] border border-white/10 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-white">{rev.userName}</span>
                    <span className="font-mono text-gray-500">{rev.date}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    {[...Array(rev.rating)].map((_, i) => (
                      <Star key={i} className="w-3 h-3 fill-[#FBBF24] text-[#FBBF24]" />
                    ))}
                  </div>
                  <p className="text-xs text-gray-300 leading-relaxed">{rev.comment}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Sticky Booking Widget Form */}
        <div className="lg:col-span-5 xl:col-span-4 lg:sticky lg:top-28">
          <div className="bg-[#111215] border-2 border-[#D4FF00]/40 rounded-3xl p-6 sm:p-7 shadow-[0_20px_50px_rgba(0,0,0,0.6)] space-y-6">
            {/* Rates Header */}
            <div className="flex items-baseline justify-between border-b border-white/10 pb-4">
              <div>
                <span className="font-display text-3xl font-black text-[#D4FF00]">
                  ₹{vehicle.dailyRateInr.toLocaleString('en-IN')}
                </span>
                <span className="text-xs text-gray-400 font-mono"> / day</span>
              </div>
              <div className="text-right">
                <span className="text-xs font-mono text-emerald-400 font-bold block">
                  ₹{vehicle.weeklyRateInr.toLocaleString('en-IN')} / week
                </span>
                <span className="text-[10px] text-gray-500 font-mono">Save ~25% on 7+ days</span>
              </div>
            </div>

            {/* Booking Form */}
            <form onSubmit={handleBookingSubmit} className="space-y-4">
              {/* Pickup & Return Dates */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[11px] font-mono font-bold uppercase tracking-wider text-gray-400">
                    Pickup Date
                  </label>
                  <input
                    type="date"
                    min={todayStr}
                    value={startDate}
                    onChange={(e) => {
                      setStartDate(e.target.value);
                      if (endDate < e.target.value) setEndDate(e.target.value);
                    }}
                    className="w-full px-3 py-2 text-xs font-mono rounded-xl bg-white/5 border border-white/10 text-white focus:outline-none focus:border-[#D4FF00] cursor-pointer"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-mono font-bold uppercase tracking-wider text-gray-400">
                    Return Date
                  </label>
                  <input
                    type="date"
                    min={startDate || todayStr}
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full px-3 py-2 text-xs font-mono rounded-xl bg-white/5 border border-white/10 text-white focus:outline-none focus:border-[#D4FF00] cursor-pointer"
                  />
                </div>
              </div>

              {/* Pickup Hub Depot */}
              <div className="space-y-1">
                <label className="text-[11px] font-mono font-bold uppercase tracking-wider text-gray-400">
                  Pickup & Drop Hub
                </label>
                <select
                  value={pickupHub}
                  onChange={(e) => setPickupHub(e.target.value)}
                  className="w-full px-3 py-2 text-xs font-semibold rounded-xl bg-white/5 border border-white/10 text-white focus:outline-none focus:border-[#D4FF00] cursor-pointer"
                >
                  <option value={`${vehicle.location} Central Hub (Station Depot)`} className="bg-[#111215] text-white">
                    {vehicle.location} Central Hub (Station Depot)
                  </option>
                  <option value={`${vehicle.location} Airport Express Hub`} className="bg-[#111215] text-white">
                    {vehicle.location} Airport Express Hub
                  </option>
                  <option value="Doorstep Handover (+₹199 Delivery)" className="bg-[#111215] text-white">
                    Doorstep Handover (+₹199 Delivery)
                  </option>
                </select>
              </div>

              {/* Rider Contact Information */}
              <div className="space-y-3 pt-3 border-t border-white/10">
                <p className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#D4FF00]">
                  Rider Verification & Contact
                </p>

                <div className="space-y-1">
                  <label className="text-[11px] font-medium text-gray-400">Full Name (As on Driving License)</label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Siddharth Rao"
                    className="w-full px-3 py-2 text-xs rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-gray-500 focus:outline-none focus:border-[#D4FF00]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <label className="text-[11px] font-medium text-gray-400">Email Address</label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="rider@gmail.com"
                      className="w-full px-3 py-2 text-xs rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-gray-500 focus:outline-none focus:border-[#D4FF00]"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-medium text-gray-400">Mobile (+91)</label>
                    <input
                      type="tel"
                      required
                      maxLength={10}
                      value={phone}
                      onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                      placeholder="9876543210"
                      className="w-full px-3 py-2 text-xs font-mono rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-gray-500 focus:outline-none focus:border-[#D4FF00]"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-medium text-gray-400">Driving License Number</label>
                  <input
                    type="text"
                    required
                    value={licenseNumber}
                    onChange={(e) => setLicenseNumber(e.target.value.toUpperCase())}
                    placeholder="MH-02-2023-1234567"
                    className="w-full px-3 py-2 text-xs font-mono uppercase rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-gray-500 focus:outline-none focus:border-[#D4FF00]"
                  />
                </div>
              </div>

              {/* Price Calculation Card */}
              <div className="pt-3 border-t border-white/10 space-y-2 text-xs">
                <div className="flex justify-between text-gray-400">
                  <span>
                    Rental ({durationDays} {durationDays === 1 ? 'day' : 'days'})
                  </span>
                  <span className="font-mono text-white">₹{pricingBreakdown.rental.toLocaleString('en-IN')}</span>
                </div>

                <div className="flex justify-between text-gray-400">
                  <span className="flex items-center gap-1">
                    Refundable Security Deposit
                    <Info className="w-3 h-3 text-[#D4FF00]" />
                  </span>
                  <span className="font-mono text-emerald-400">₹{pricingBreakdown.deposit.toLocaleString('en-IN')}</span>
                </div>

                <div className="flex justify-between text-gray-400">
                  <span>GST (18% on rental)</span>
                  <span className="font-mono text-white">₹{pricingBreakdown.gst.toLocaleString('en-IN')}</span>
                </div>

                <div className="pt-2 border-t border-white/10 flex justify-between font-bold text-sm">
                  <span className="text-white">Total Amount</span>
                  <span className="font-display text-xl text-[#D4FF00] font-black">
                    ₹{pricingBreakdown.total.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>

              {bookingError && (
                <p className="text-xs text-red-400 bg-red-500/10 border border-red-500/20 rounded-xl p-2.5">
                  {bookingError}
                </p>
              )}

              {/* Submit CTA */}
              <button
                type="submit"
                disabled={isSubmittingBooking}
                className="w-full py-4 rounded-2xl bg-[#D4FF00] hover:bg-[#c4ed00] text-[#0A0A0B] text-sm font-black uppercase tracking-wider transition-all duration-200 shadow-[0_0_24px_rgba(212,255,0,0.35)] hover:scale-[1.02] active:scale-95 cursor-pointer disabled:opacity-60"
              >
                {isSubmittingBooking ? 'Securing Your EV...' : 'Confirm & Reserve EV'}
              </button>

              <p className="text-[11px] text-gray-400 text-center font-mono">
                🔒 Free cancellation up to 6 hours before pickup
              </p>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
