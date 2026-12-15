import React, { useEffect, useState } from 'react';
import {
  collection,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  where,
  writeBatch,
} from 'firebase/firestore';
import { Calendar, Check, CheckCircle2, Clock, Upload, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useSiteData } from '../context/SiteDataContext';
import { TIME_SLOTS } from '../data/defaultCatalog';
import {
  db,
  generateReferenceCode,
  handleFirestoreError,
  uploadMediaAsset,
} from '../lib/firebase';
import { AuthGatePanel } from '../components/AuthGatePanel';
import { OperationType, type PreferredContact } from '../types';

interface BookingPageProps {
  initialServiceSlug?: string;
  onNavigate: (path: string) => void;
}

const VEHICLE_TYPES = ['Sedan', 'SUV', 'Coupe / Sports', 'Hatchback', 'Luxury Tourer', 'Other'];

export function BookingPage({ initialServiceSlug, onNavigate }: BookingPageProps) {
  const { user, profile } = useAuth();
  const { services } = useSiteData();

  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5>(1);
  const [selectedServiceId, setSelectedServiceId] = useState<string>('');
  const [vehicleBrand, setVehicleBrand] = useState('');
  const [vehicleModel, setVehicleModel] = useState('');
  const [vehicleYear, setVehicleYear] = useState('');
  const [registrationNumber, setRegistrationNumber] = useState('');
  const [vehicleType, setVehicleType] = useState('Sedan');

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [preferredContact, setPreferredContact] = useState<PreferredContact>('Phone');

  const todayIso = new Date().toISOString().slice(0, 10);
  const [appointmentDate, setAppointmentDate] = useState(todayIso);
  const [appointmentTime, setAppointmentTime] = useState('');
  const [notes, setNotes] = useState('');
  const [photoUrls, setPhotoUrls] = useState<string[]>([]);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  const [takenSlots, setTakenSlots] = useState<string[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmedCode, setConfirmedCode] = useState('');
  const [emailStatusMsg, setEmailStatusMsg] = useState('');

  // Pre-select service from query param if provided
  useEffect(() => {
    if (initialServiceSlug && services.length > 0) {
      const match = services.find((s) => s.slug === initialServiceSlug);
      if (match) {
        setSelectedServiceId(match.id);
      }
    } else if (!selectedServiceId && services.length > 0) {
      setSelectedServiceId(services[0].id);
    }
  }, [initialServiceSlug, services, selectedServiceId]);

  // Autofill customer info from authenticated profile
  useEffect(() => {
    if (user) {
      setCustomerName((prev) => prev || profile?.displayName || user.displayName || '');
      setCustomerEmail((prev) => prev || user.email || '');
      setCustomerPhone((prev) => prev || profile?.phone || '');
      if (profile?.preferredContact) {
        setPreferredContact(profile.preferredContact);
      }
    }
  }, [user, profile]);

  // Fetch booked slots for the chosen date to prevent double bookings
  useEffect(() => {
    if (!appointmentDate) return;
    let active = true;
    setLoadingSlots(true);
    void getDocs(
      query(
        collection(db, 'bookedSlots'),
        where('date', '==', appointmentDate),
        where('status', '==', 'Active'),
        limit(30)
      )
    )
      .then((snap) => {
        if (!active) return;
        const slots = snap.docs.map((d) => String((d.data() as { timeSlot: string }).timeSlot));
        setTakenSlots(slots);
        if (slots.includes(appointmentTime)) {
          setAppointmentTime('');
        }
      })
      .catch((err) => {
        handleFirestoreError(err, OperationType.LIST, 'bookedSlots');
      })
      .finally(() => {
        if (active) setLoadingSlots(false);
      });
    return () => {
      active = false;
    };
  }, [appointmentDate, appointmentTime]);

  const selectedService = services.find((s) => s.id === selectedServiceId);

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    setUploadingPhoto(true);
    try {
      const url = await uploadMediaAsset(file, 'booking');
      setPhotoUrls((prev) => [...prev.slice(0, 3), url]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to upload image.');
    } finally {
      setUploadingPhoto(false);
      e.target.value = '';
    }
  };

  const goNextFromStep = (currentStep: number) => {
    setError('');
    if (currentStep === 1 && !selectedService) {
      setError('Please select a service to continue.');
      return;
    }
    if (currentStep === 2) {
      if (
        !vehicleBrand.trim() ||
        !vehicleModel.trim() ||
        !vehicleYear.trim() ||
        !registrationNumber.trim()
      ) {
        setError('Please enter your vehicle brand, model, year, and registration number.');
        return;
      }
    }
    if (currentStep === 3) {
      if (!customerName.trim() || !customerPhone.trim() || !customerEmail.trim()) {
        setError('Please enter your full name, phone number, and Gmail / email address.');
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail.trim())) {
        setError('Please enter a valid email address.');
        return;
      }
    }
    if (currentStep === 4) {
      if (!appointmentDate || !appointmentTime) {
        setError('Please select an available date and time slot.');
        return;
      }
      if (takenSlots.includes(appointmentTime)) {
        setError('That time slot was just reserved. Please select another available slot.');
        return;
      }
    }
    setStep((prev) => Math.min(5, prev + 1) as 1 | 2 | 3 | 4 | 5);
  };

  const handleConfirmBooking = async () => {
    if (!user || !user.emailVerified || !selectedService) {
      setError('Please sign in with a verified Google or email account to confirm your booking.');
      return;
    }
    if (takenSlots.includes(appointmentTime)) {
      setError('Selected time slot is unavailable. Please go back and pick another time.');
      return;
    }

    setSubmitting(true);
    setError('');

    const bookingId = `bk_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const bookingCode = generateReferenceCode('DNG-BK');
    const slotKey = `${appointmentDate}_${appointmentTime.replace(':', '-')}`;

    try {
      const batch = writeBatch(db);
      const bookingRef = doc(db, 'bookings', bookingId);
      const slotRef = doc(db, 'bookedSlots', slotKey);

      batch.set(slotRef, {
        slotKey,
        date: appointmentDate,
        timeSlot: appointmentTime,
        bookingId,
        customerId: user.uid,
        status: 'Active',
        createdAt: serverTimestamp(),
      });

      batch.set(bookingRef, {
        bookingCode,
        slotKey,
        customerId: user.uid,
        serviceId: selectedService.id,
        serviceTitle: selectedService.title,
        vehicleBrand: vehicleBrand.trim().slice(0, 80),
        vehicleModel: vehicleModel.trim().slice(0, 80),
        vehicleYear: vehicleYear.trim().slice(0, 10),
        registrationNumber: registrationNumber.trim().toUpperCase().slice(0, 32),
        vehicleType,
        customerName: customerName.trim().slice(0, 120),
        customerPhone: customerPhone.trim().slice(0, 32),
        customerEmail: customerEmail.trim().slice(0, 160),
        preferredContact,
        appointmentDate,
        appointmentTime,
        notes: notes.trim().slice(0, 1500),
        photoUrls,
        status: 'Pending',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      await batch.commit();

      const notifyResp = await fetch('/api/notify/email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'booking',
          referenceCode: bookingCode,
          customerName: customerName.trim(),
          customerEmail: customerEmail.trim(),
          summary: `Service: ${selectedService.title}\nVehicle: ${vehicleBrand} ${vehicleModel} (${vehicleYear}) · ${registrationNumber.toUpperCase()}\nAppointment: ${appointmentDate} at ${appointmentTime}`,
        }),
      });
      if (notifyResp.ok) {
        const notifyJson = (await notifyResp.json()) as { sent?: boolean; message?: string };
        setEmailStatusMsg(
          notifyJson.sent
            ? 'Confirmation email dispatched to your inbox.'
            : notifyJson.message || 'Booking saved to CRM.'
        );
      }

      setConfirmedCode(bookingCode);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (msg.includes('permission-denied') || msg.includes('already-exists')) {
        setError('This slot may have just been booked or permissions failed. Please verify another slot.');
      } else {
        setError('Unable to save booking. Please try again.');
      }
      handleFirestoreError(err, OperationType.WRITE, `bookings/${bookingId}`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#071D3B] text-white min-h-screen">
      <section className="py-14 lg:py-20 bg-[#06152B] border-b border-[#123B72]/70">
        <div className="max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-10">
          <p className="text-xs uppercase tracking-[0.26em] text-[#D71920] font-semibold mb-3">
            ONLINE APPOINTMENT SYSTEM
          </p>
          <h1 className="font-garamond text-4xl sm:text-5xl text-white">
            Book Your Service at DANGIZ AUTOBODY PVT LTD
          </h1>

          {/* 5-Step Progress Indicator */}
          <div className="grid grid-cols-5 gap-2 mt-10">
            {[
              { n: 1, label: 'Service' },
              { n: 2, label: 'Vehicle' },
              { n: 3, label: 'Client' },
              { n: 4, label: 'Schedule' },
              { n: 5, label: 'Confirm' },
            ].map((item) => {
              const active = step === item.n;
              const completed = step > item.n || Boolean(confirmedCode);
              return (
                <div
                  key={item.n}
                  className={`border-t-2 pt-3 transition-colors ${
                    completed
                      ? 'border-white'
                      : active
                      ? 'border-[#D71920]'
                      : 'border-[#123B72]'
                  }`}
                >
                  <p className="font-mono-data text-[11px] text-[#C8D0DA]/75">0{item.n}</p>
                  <p
                    className={`text-xs sm:text-sm font-medium mt-0.5 ${
                      active || completed ? 'text-white' : 'text-[#C8D0DA]/60'
                    }`}
                  >
                    {item.label}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="py-12 lg:py-16">
        <div className="max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-10">
          {error && (
            <div className="mb-6 border border-[#D71920] bg-[#D71920]/10 px-5 py-4 text-sm text-white">
              {error}
            </div>
          )}

          {confirmedCode ? (
            <div className="bg-[#06152B] border border-[#123B72] p-8 sm:p-12 text-center space-y-6">
              <CheckCircle2 className="w-12 h-12 text-[#D71920] mx-auto" />
              <div className="space-y-2">
                <p className="text-xs uppercase tracking-[0.22em] text-[#C8D0DA]">
                  BOOKING CONFIRMED
                </p>
                <h2 className="font-garamond text-4xl text-white">
                  Appointment Reserved Successfully
                </h2>
                <p className="font-mono-data text-lg text-[#D71920] tracking-wider pt-2">
                  Booking ID: {confirmedCode}
                </p>
              </div>
              <div className="max-w-lg mx-auto bg-[#071D3B] border border-[#123B72] p-6 text-left text-sm space-y-2 text-[#C8D0DA]">
                <p>
                  <strong className="text-white">Service:</strong> {selectedService?.title}
                </p>
                <p>
                  <strong className="text-white">Vehicle:</strong> {vehicleBrand} {vehicleModel} ({vehicleYear}) · {registrationNumber.toUpperCase()}
                </p>
                <p>
                  <strong className="text-white">Date &amp; Time:</strong> {appointmentDate} at {appointmentTime}
                </p>
                <p>
                  <strong className="text-white">Status:</strong> Pending Confirmation
                </p>
              </div>
              {emailStatusMsg && (
                <p className="text-xs text-[#C8D0DA]/80">{emailStatusMsg}</p>
              )}
              <div className="flex flex-wrap justify-center gap-4 pt-2">
                <button
                  type="button"
                  onClick={() => onNavigate('/my-account')}
                  className="bg-[#D71920] hover:bg-[#b5141a] text-white text-xs font-semibold uppercase tracking-[0.18em] px-7 py-3.5"
                >
                  Track in My Account
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('/')}
                  className="border border-[#123B72] hover:border-white text-white text-xs font-semibold uppercase tracking-[0.18em] px-7 py-3.5"
                >
                  Return Home
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-[#06152B] border border-[#123B72] p-6 sm:p-10 space-y-8">
              {/* STEP 1 — Select Service */}
              {step === 1 && (
                <div className="space-y-6">
                  <div>
                    <h2 className="font-garamond text-3xl text-white">
                      Step 1 — Select Service
                    </h2>
                    <p className="text-sm text-[#C8D0DA] mt-1">
                      Choose the detailing, protection, bodywork, or insurance service you require.
                    </p>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {services.map((service) => {
                      const chosen = selectedServiceId === service.id;
                      return (
                        <button
                          key={service.id}
                          type="button"
                          onClick={() => setSelectedServiceId(service.id)}
                          className={`text-left p-5 border transition-colors flex items-start justify-between gap-4 ${
                            chosen
                              ? 'bg-[#123B72]/40 border-[#D71920]'
                              : 'bg-[#071D3B] border-[#123B72] hover:border-white/60'
                          }`}
                        >
                          <div className="space-y-1.5">
                            <p className="font-mono-data text-xs text-[#D71920]">
                              SERVICE {service.number}
                            </p>
                            <h3 className="font-garamond text-2xl text-white">{service.title}</h3>
                            <p className="text-xs text-[#C8D0DA]/85 leading-relaxed">
                              {service.shortDescription}
                            </p>
                          </div>
                          <div
                            className={`w-5 h-5 border flex items-center justify-center shrink-0 mt-1 ${
                              chosen ? 'bg-[#D71920] border-[#D71920]' : 'border-[#123B72]'
                            }`}
                          >
                            {chosen && <Check className="w-3.5 h-3.5 text-white" />}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* STEP 2 — Vehicle Information */}
              {step === 2 && (
                <div className="space-y-6">
                  <div>
                    <h2 className="font-garamond text-3xl text-white">
                      Step 2 — Vehicle Information
                    </h2>
                    <p className="text-sm text-[#C8D0DA] mt-1">
                      Provide accurate vehicle details for studio bay preparation.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-xs uppercase tracking-[0.14em] text-[#C8D0DA] mb-2">
                        Vehicle Brand *
                      </label>
                      <input
                        type="text"
                        value={vehicleBrand}
                        onChange={(e) => setVehicleBrand(e.target.value)}
                        placeholder="e.g., Porsche, BMW, Mercedes-Benz"
                        className="w-full bg-[#071D3B] border border-[#123B72] focus:border-white px-4 py-3 text-sm text-white outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs uppercase tracking-[0.14em] text-[#C8D0DA] mb-2">
                        Model *
                      </label>
                      <input
                        type="text"
                        value={vehicleModel}
                        onChange={(e) => setVehicleModel(e.target.value)}
                        placeholder="e.g., 911 Carrera, M4, S-Class"
                        className="w-full bg-[#071D3B] border border-[#123B72] focus:border-white px-4 py-3 text-sm text-white outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs uppercase tracking-[0.14em] text-[#C8D0DA] mb-2">
                        Model Year *
                      </label>
                      <input
                        type="text"
                        value={vehicleYear}
                        onChange={(e) => setVehicleYear(e.target.value)}
                        placeholder="e.g., 2024"
                        className="w-full bg-[#071D3B] border border-[#123B72] focus:border-white px-4 py-3 text-sm text-white outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs uppercase tracking-[0.14em] text-[#C8D0DA] mb-2">
                        Registration Number *
                      </label>
                      <input
                        type="text"
                        value={registrationNumber}
                        onChange={(e) => setRegistrationNumber(e.target.value)}
                        placeholder="License / Registration Plate"
                        className="w-full bg-[#071D3B] border border-[#123B72] focus:border-white px-4 py-3 text-sm text-white uppercase outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs uppercase tracking-[0.14em] text-[#C8D0DA] mb-2">
                      Vehicle Type
                    </label>
                    <div className="flex flex-wrap gap-2.5">
                      {VEHICLE_TYPES.map((type) => (
                        <button
                          key={type}
                          type="button"
                          onClick={() => setVehicleType(type)}
                          className={`px-4 py-2 text-xs uppercase tracking-[0.12em] border transition-colors ${
                            vehicleType === type
                              ? 'bg-[#D71920] border-[#D71920] text-white font-semibold'
                              : 'bg-[#071D3B] border-[#123B72] text-[#C8D0DA] hover:border-white'
                          }`}
                        >
                          {type}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 3 — Customer Information */}
              {step === 3 && (
                <div className="space-y-6">
                  <div>
                    <h2 className="font-garamond text-3xl text-white">
                      Step 3 — Customer Information
                    </h2>
                    <p className="text-sm text-[#C8D0DA] mt-1">
                      Tell us how our specialists should reach you with confirmations and status updates.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-xs uppercase tracking-[0.14em] text-[#C8D0DA] mb-2">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        className="w-full bg-[#071D3B] border border-[#123B72] focus:border-white px-4 py-3 text-sm text-white outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs uppercase tracking-[0.14em] text-[#C8D0DA] mb-2">
                        Phone Number *
                      </label>
                      <input
                        type="tel"
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                        className="w-full bg-[#071D3B] border border-[#123B72] focus:border-white px-4 py-3 text-sm text-white outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs uppercase tracking-[0.14em] text-[#C8D0DA] mb-2">
                        Gmail / Email Address *
                      </label>
                      <input
                        type="email"
                        value={customerEmail}
                        onChange={(e) => setCustomerEmail(e.target.value)}
                        className="w-full bg-[#071D3B] border border-[#123B72] focus:border-white px-4 py-3 text-sm text-white outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs uppercase tracking-[0.14em] text-[#C8D0DA] mb-2">
                        Preferred Contact Method
                      </label>
                      <div className="grid grid-cols-3 gap-2">
                        {(['Phone', 'WhatsApp', 'Email'] as PreferredContact[]).map((method) => (
                          <button
                            key={method}
                            type="button"
                            onClick={() => setPreferredContact(method)}
                            className={`py-3 text-xs uppercase tracking-[0.12em] border transition-colors ${
                              preferredContact === method
                                ? 'bg-[#D71920] border-[#D71920] text-white font-semibold'
                                : 'bg-[#071D3B] border-[#123B72] text-[#C8D0DA] hover:border-white'
                            }`}
                          >
                            {method}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 4 — Appointment Schedule & Photos */}
              {step === 4 && (
                <div className="space-y-6">
                  <div>
                    <h2 className="font-garamond text-3xl text-white">
                      Step 4 — Appointment Date &amp; Time
                    </h2>
                    <p className="text-sm text-[#C8D0DA] mt-1">
                      Unavailable slots are automatically locked to prevent double bookings.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-xs uppercase tracking-[0.14em] text-[#C8D0DA] mb-2">
                        Select Date *
                      </label>
                      <div className="relative">
                        <Calendar className="w-4 h-4 text-[#C8D0DA] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          type="date"
                          min={todayIso}
                          value={appointmentDate}
                          onChange={(e) => setAppointmentDate(e.target.value)}
                          className="w-full bg-[#071D3B] border border-[#123B72] focus:border-white pl-10 pr-4 py-3 text-sm text-white outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs uppercase tracking-[0.14em] text-[#C8D0DA] mb-2">
                        Available Time Slots *
                      </label>
                      {loadingSlots ? (
                        <p className="text-xs text-[#C8D0DA] py-3">Checking slot availability...</p>
                      ) : (
                        <div className="grid grid-cols-3 gap-2.5">
                          {TIME_SLOTS.map((slot) => {
                            const unavailable = takenSlots.includes(slot);
                            const selected = appointmentTime === slot;
                            return (
                              <button
                                key={slot}
                                type="button"
                                disabled={unavailable}
                                onClick={() => setAppointmentTime(slot)}
                                className={`py-3 px-2 text-xs font-mono-data border transition-colors flex items-center justify-center gap-1.5 ${
                                  unavailable
                                    ? 'bg-[#071D3B]/40 border-[#123B72]/40 text-[#C8D0DA]/35 line-through cursor-not-allowed'
                                    : selected
                                    ? 'bg-[#D71920] border-[#D71920] text-white font-semibold'
                                    : 'bg-[#071D3B] border-[#123B72] text-white hover:border-white'
                                }`}
                              >
                                <Clock className="w-3.5 h-3.5" />
                                <span>{slot}</span>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs uppercase tracking-[0.14em] text-[#C8D0DA] mb-2">
                      Additional Notes
                    </label>
                    <textarea
                      rows={3}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Specific paint concerns, coverage requests, or pickup preferences..."
                      className="w-full bg-[#071D3B] border border-[#123B72] focus:border-white px-4 py-3 text-sm text-white outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs uppercase tracking-[0.14em] text-[#C8D0DA] mb-2">
                      Vehicle Photos (Optional, up to 4 photos)
                    </label>
                    {!user ? (
                      <p className="text-xs text-[#C8D0DA]/80">
                        Sign in at Step 5 (or below) before attaching vehicle photographs.
                      </p>
                    ) : (
                      <div className="space-y-3">
                        <label className="inline-flex items-center gap-2.5 border border-[#123B72] hover:border-white bg-[#071D3B] px-5 py-3 text-xs uppercase tracking-[0.14em] cursor-pointer">
                          <Upload className="w-4 h-4 text-[#D71920]" />
                          <span>{uploadingPhoto ? 'Uploading...' : 'Attach Vehicle Photo'}</span>
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            disabled={uploadingPhoto || photoUrls.length >= 4}
                            onChange={handlePhotoUpload}
                            className="hidden"
                          />
                        </label>
                        {photoUrls.length > 0 && (
                          <div className="flex flex-wrap gap-3">
                            {photoUrls.map((url, idx) => (
                              <div
                                key={`${url}-${idx}`}
                                className="flex items-center gap-2 bg-[#071D3B] border border-[#123B72] px-3 py-1.5 text-xs text-[#C8D0DA]"
                              >
                                <span>Photo {idx + 1} attached</span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setPhotoUrls((prev) => prev.filter((_, i) => i !== idx))
                                  }
                                  aria-label="Remove photo"
                                >
                                  <X className="w-3.5 h-3.5 text-[#D71920]" />
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* STEP 5 — Summary & Confirmation */}
              {step === 5 && (
                <div className="space-y-8">
                  <div>
                    <h2 className="font-garamond text-3xl text-white">
                      Step 5 — Review &amp; Confirm Booking
                    </h2>
                    <p className="text-sm text-[#C8D0DA] mt-1">
                      Verify your service, vehicle, and schedule details before submitting to our CRM.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 bg-[#071D3B] border border-[#123B72] p-6 text-sm">
                    <div className="space-y-1.5">
                      <p className="text-xs uppercase tracking-[0.16em] text-[#D71920]">Service</p>
                      <p className="font-garamond text-xl text-white">{selectedService?.title}</p>
                      <p className="text-xs text-[#C8D0DA]">
                        {appointmentDate} · {appointmentTime}
                      </p>
                    </div>
                    <div className="space-y-1.5">
                      <p className="text-xs uppercase tracking-[0.16em] text-[#D71920]">Vehicle</p>
                      <p className="font-garamond text-xl text-white">
                        {vehicleBrand} {vehicleModel}
                      </p>
                      <p className="text-xs text-[#C8D0DA]">
                        {vehicleYear} · {vehicleType} · {registrationNumber.toUpperCase()}
                      </p>
                    </div>
                    <div className="space-y-1.5">
                      <p className="text-xs uppercase tracking-[0.16em] text-[#D71920]">Customer</p>
                      <p className="font-garamond text-xl text-white">{customerName}</p>
                      <p className="text-xs text-[#C8D0DA]">
                        {customerPhone} · {customerEmail} ({preferredContact})
                      </p>
                    </div>
                  </div>

                  {!user || !user.emailVerified ? (
                    <AuthGatePanel
                      title="Verify Account to Confirm Booking"
                      subtitle="Sign in with Google or a verified email account so your appointment links securely to your My Account tracking portal."
                    />
                  ) : (
                    <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                      <p className="text-xs text-[#C8D0DA]">
                        Signed in as <span className="text-white">{user.email}</span>
                      </p>
                      <button
                        type="button"
                        disabled={submitting}
                        onClick={handleConfirmBooking}
                        className="bg-[#D71920] hover:bg-[#b5141a] disabled:opacity-50 text-white text-xs font-semibold uppercase tracking-[0.18em] px-8 py-4 transition-colors"
                      >
                        {submitting ? 'Reserving Appointment...' : 'Confirm & Book Appointment'}
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Step Navigation Footer */}
              <div className="pt-6 border-t border-[#123B72]/70 flex items-center justify-between gap-4">
                {step > 1 ? (
                  <button
                    type="button"
                    onClick={() => {
                      setError('');
                      setStep((prev) => Math.max(1, prev - 1) as 1 | 2 | 3 | 4 | 5);
                    }}
                    className="border border-[#123B72] hover:border-white text-white text-xs uppercase tracking-[0.16em] px-6 py-3"
                  >
                    Previous Step
                  </button>
                ) : (
                  <div />
                )}

                {step < 5 && (
                  <button
                    type="button"
                    onClick={() => goNextFromStep(step)}
                    className="bg-[#D71920] hover:bg-[#b5141a] text-white text-xs font-semibold uppercase tracking-[0.16em] px-8 py-3.5 transition-colors"
                  >
                    Continue
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
