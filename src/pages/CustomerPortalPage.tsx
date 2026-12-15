import React, { useCallback, useEffect, useState } from 'react';
import {
  collection,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { Calendar, FileText, LogOut, ShieldCheck, Star, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useSiteData } from '../context/SiteDataContext';
import { CLAIM_STATUSES } from '../data/defaultCatalog';
import { db, handleFirestoreError } from '../lib/firebase';
import { AuthGatePanel } from '../components/AuthGatePanel';
import {
  OperationType,
  type BookingRecord,
  type InsuranceClaimRecord,
  type PreferredContact,
} from '../types';

interface CustomerPortalPageProps {
  onNavigate: (path: string) => void;
}

export function CustomerPortalPage({ onNavigate }: CustomerPortalPageProps) {
  const { user, profile, authReady, isAdmin, logout, updateCustomerProfile } = useAuth();
  const { services } = useSiteData();

  const [tab, setTab] = useState<'bookings' | 'claims' | 'profile' | 'review'>('bookings');
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [claims, setClaims] = useState<InsuranceClaimRecord[]>([]);
  const [loading, setLoading] = useState(false);

  // Cancellation modal state
  const [cancelBookingId, setCancelBookingId] = useState<string | null>(null);
  const [cancelReason, setCancelReason] = useState('');
  const [actionMsg, setActionMsg] = useState('');

  // Profile form state
  const [displayName, setDisplayName] = useState('');
  const [phone, setPhone] = useState('');
  const [preferredContact, setPreferredContact] = useState<PreferredContact>('Phone');

  // Review form state
  const [reviewService, setReviewService] = useState('Ceramic Coating');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewText, setReviewText] = useState('');

  const loadCustomerRecords = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const [bookingsSnap, claimsSnap] = await Promise.all([
        getDocs(
          query(collection(db, 'bookings'), where('customerId', '==', user.uid), limit(50))
        ),
        getDocs(
          query(collection(db, 'claims'), where('customerId', '==', user.uid), limit(50))
        ),
      ]);
      setBookings(
        bookingsSnap.docs.map((d) => ({ ...(d.data() as Omit<BookingRecord, 'id'>), id: d.id }))
      );
      setClaims(
        claimsSnap.docs.map((d) => ({
          ...(d.data() as Omit<InsuranceClaimRecord, 'id'>),
          id: d.id,
        }))
      );
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'bookings/claims');
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (authReady && user) {
      void loadCustomerRecords();
    }
  }, [authReady, user, loadCustomerRecords]);

  useEffect(() => {
    if (profile) {
      setDisplayName(profile.displayName || '');
      setPhone(profile.phone || '');
      setPreferredContact(profile.preferredContact || 'Phone');
    } else if (user) {
      setDisplayName(user.displayName || '');
    }
  }, [profile, user]);

  const handleRequestCancellation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cancelBookingId) return;
    try {
      await updateDoc(doc(db, 'bookings', cancelBookingId), {
        status: 'Cancellation Requested',
        cancellationReason: cancelReason.trim().slice(0, 500) || 'Customer requested cancellation',
        updatedAt: serverTimestamp(),
      });
      setCancelBookingId(null);
      setCancelReason('');
      setActionMsg('Cancellation request submitted for administrator review.');
      await loadCustomerRecords();
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `bookings/${cancelBookingId}`);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionMsg('');
    await updateCustomerProfile({ displayName, phone, preferredContact });
    setActionMsg('Profile updated successfully.');
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !reviewText.trim()) return;
    const revId = `rev_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    try {
      await setDoc(doc(db, 'reviews', revId), {
        customerId: user.uid,
        customerName: (displayName || user.displayName || 'Client').slice(0, 120),
        serviceReceived: reviewService,
        rating: reviewRating,
        review: reviewText.trim().slice(0, 1500),
        approved: false,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setReviewText('');
      setActionMsg('Thank you. Your review has been submitted for administrator approval.');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `reviews/${revId}`);
    }
  };

  if (!authReady) {
    return (
      <div className="min-h-[60vh] bg-[#071D3B] text-white flex items-center justify-center">
        <p className="text-sm text-[#C8D0DA]">Loading account session...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-[80vh] bg-[#071D3B] py-16 px-4 flex items-center justify-center">
        <AuthGatePanel />
      </div>
    );
  }

  const upcomingBookings = bookings.filter((b) =>
    ['Pending', 'Confirmed', 'In Progress', 'Cancellation Requested'].includes(b.status)
  );
  const pastBookings = bookings.filter((b) =>
    ['Completed', 'Cancelled', 'Rejected'].includes(b.status)
  );

  return (
    <div className="bg-[#071D3B] text-white min-h-screen">
      <section className="py-12 lg:py-16 bg-[#06152B] border-b border-[#123B72]/70">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <p className="text-xs uppercase tracking-[0.24em] text-[#D71920] font-semibold">
              CLIENT PORTAL
            </p>
            <h1 className="font-garamond text-4xl sm:text-5xl text-white">
              Welcome, {profile?.displayName || user.displayName || user.email}
            </h1>
            <p className="text-xs text-[#C8D0DA]">{user.email}</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {isAdmin && (
              <button
                type="button"
                onClick={() => onNavigate('/crm')}
                className="inline-flex items-center gap-2 bg-[#123B72] hover:bg-[#194c8f] text-white text-xs font-semibold uppercase tracking-[0.16em] px-5 py-3"
              >
                <ShieldCheck className="w-4 h-4 text-[#D71920]" />
                <span>Open CRM Portal</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => onNavigate('/book')}
              className="bg-[#D71920] hover:bg-[#b5141a] text-white text-xs font-semibold uppercase tracking-[0.16em] px-5 py-3"
            >
              New Booking
            </button>
            <button
              type="button"
              onClick={() => void logout()}
              className="border border-[#123B72] hover:border-white text-[#C8D0DA] hover:text-white text-xs uppercase tracking-[0.16em] px-4 py-3 inline-flex items-center gap-2"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </section>

      <section className="py-10 lg:py-14">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 space-y-8">
          {/* Navigation Tabs */}
          <div className="flex flex-wrap gap-2 border-b border-[#123B72]/70 pb-4">
            {[
              { id: 'bookings', label: 'Bookings & History', icon: Calendar },
              { id: 'claims', label: 'Insurance Claims', icon: FileText },
              { id: 'profile', label: 'Profile Settings', icon: User },
              { id: 'review', label: 'Submit Review', icon: Star },
            ].map((t) => {
              const Icon = t.icon;
              const active = tab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id as typeof tab)}
                  className={`inline-flex items-center gap-2 px-5 py-2.5 text-xs uppercase tracking-[0.14em] border transition-colors ${
                    active
                      ? 'bg-[#D71920] border-[#D71920] text-white font-semibold'
                      : 'bg-[#06152B] border-[#123B72] text-[#C8D0DA] hover:border-white'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>

          {actionMsg && (
            <div className="border border-[#123B72] bg-[#123B72]/30 px-5 py-3.5 text-sm text-white">
              {actionMsg}
            </div>
          )}

          {loading ? (
            <p className="text-sm text-[#C8D0DA]">Loading your records...</p>
          ) : (
            <>
              {/* Bookings & History */}
              {tab === 'bookings' && (
                <div className="space-y-10">
                  <div className="space-y-4">
                    <h2 className="font-garamond text-3xl text-white">
                      Upcoming &amp; Active Appointments
                    </h2>
                    {upcomingBookings.length === 0 ? (
                      <div className="bg-[#06152B] border border-[#123B72] p-8 text-sm text-[#C8D0DA] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                        <span>You have no upcoming service appointments.</span>
                        <button
                          type="button"
                          onClick={() => onNavigate('/book')}
                          className="bg-[#D71920] text-white text-xs font-semibold uppercase tracking-[0.16em] px-5 py-2.5"
                        >
                          Book Service
                        </button>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {upcomingBookings.map((b) => (
                          <div
                            key={b.id}
                            className="bg-[#06152B] border border-[#123B72] p-6 space-y-4"
                          >
                            <div className="flex items-start justify-between gap-4 border-b border-[#123B72]/60 pb-4">
                              <div>
                                <p className="font-mono-data text-xs text-[#D71920]">
                                  {b.bookingCode}
                                </p>
                                <h3 className="font-garamond text-2xl text-white mt-0.5">
                                  {b.serviceTitle}
                                </h3>
                              </div>
                              <span className="text-xs uppercase tracking-[0.12em] text-white font-semibold">
                                {b.status}
                              </span>
                            </div>
                            <div className="text-sm text-[#C8D0DA] space-y-1.5">
                              <p>
                                <span className="text-white/70">Vehicle: </span>
                                {b.vehicleBrand} {b.vehicleModel} ({b.vehicleYear}) ·{' '}
                                {b.registrationNumber}
                              </p>
                              <p>
                                <span className="text-white/70">Schedule: </span>
                                <span className="tabular-nums">
                                  {b.appointmentDate} at {b.appointmentTime}
                                </span>
                              </p>
                              {b.assignedTechnician && (
                                <p>
                                  <span className="text-white/70">Assigned Specialist: </span>
                                  {b.assignedTechnician}
                                </p>
                              )}
                            </div>
                            {['Pending', 'Confirmed'].includes(b.status) && (
                              <div className="pt-2 flex justify-between items-center">
                                <button
                                  type="button"
                                  onClick={() => onNavigate('/contact')}
                                  className="text-xs text-[#C8D0DA] hover:text-white underline"
                                >
                                  Contact Support
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setCancelBookingId(b.id)}
                                  className="text-xs uppercase tracking-[0.14em] text-[#D71920] hover:text-white"
                                >
                                  Request Cancellation
                                </button>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="space-y-4">
                    <h2 className="font-garamond text-3xl text-white">
                      Previous Appointments &amp; Service History
                    </h2>
                    {pastBookings.length === 0 ? (
                      <p className="text-sm text-[#C8D0DA]/80">
                        Completed and archived appointments will appear here.
                      </p>
                    ) : (
                      <div className="overflow-x-auto bg-[#06152B] border border-[#123B72]">
                        <table className="w-full text-left text-sm">
                          <thead className="border-b border-[#123B72] text-xs uppercase tracking-[0.14em] text-[#C8D0DA]">
                            <tr>
                              <th className="py-3.5 px-5">Booking ID</th>
                              <th className="py-3.5 px-5">Service</th>
                              <th className="py-3.5 px-5">Vehicle</th>
                              <th className="py-3.5 px-5">Date</th>
                              <th className="py-3.5 px-5">Status</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#123B72]/50">
                            {pastBookings.map((b) => (
                              <tr key={b.id}>
                                <td className="py-3.5 px-5 font-mono-data text-xs text-white">
                                  {b.bookingCode}
                                </td>
                                <td className="py-3.5 px-5 text-white">{b.serviceTitle}</td>
                                <td className="py-3.5 px-5 text-[#C8D0DA]">
                                  {b.vehicleBrand} {b.vehicleModel} ({b.registrationNumber})
                                </td>
                                <td className="py-3.5 px-5 text-[#C8D0DA] tabular-nums">
                                  {b.appointmentDate}
                                </td>
                                <td className="py-3.5 px-5 text-white">{b.status}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Insurance Claim Tracking */}
              {tab === 'claims' && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between gap-4">
                    <h2 className="font-garamond text-3xl text-white">
                      Insurance Claim Tracking
                    </h2>
                    <button
                      type="button"
                      onClick={() => onNavigate('/insurance-claims')}
                      className="bg-[#D71920] text-white text-xs font-semibold uppercase tracking-[0.16em] px-5 py-2.5"
                    >
                      Submit New Claim
                    </button>
                  </div>

                  {claims.length === 0 ? (
                    <div className="bg-[#06152B] border border-[#123B72] p-8 text-sm text-[#C8D0DA]">
                      No insurance claims submitted under your account yet.
                    </div>
                  ) : (
                    <div className="space-y-6">
                      {claims.map((claim) => {
                        const statusIndex = CLAIM_STATUSES.indexOf(
                          claim.status as (typeof CLAIM_STATUSES)[number]
                        );
                        return (
                          <div
                            key={claim.id}
                            className="bg-[#06152B] border border-[#123B72] p-7 space-y-6"
                          >
                            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#123B72]/60 pb-4">
                              <div>
                                <p className="font-mono-data text-xs text-[#D71920]">
                                  {claim.claimCode}
                                </p>
                                <h3 className="font-garamond text-2xl text-white">
                                  {claim.vehicleMakeModel} · {claim.registrationNumber}
                                </h3>
                                <p className="text-xs text-[#C8D0DA] mt-1">
                                  {claim.insuranceCompany} · Policy/Ref: {claim.policyReference}
                                </p>
                              </div>
                              <div className="text-right">
                                <p className="text-xs uppercase tracking-[0.14em] text-[#C8D0DA]">
                                  Current Status
                                </p>
                                <p className="font-garamond text-2xl text-white">{claim.status}</p>
                              </div>
                            </div>

                            {/* 9-Stage Claim Progress Bar */}
                            <div className="grid grid-cols-3 sm:grid-cols-9 gap-2">
                              {CLAIM_STATUSES.map((st, idx) => {
                                const reached = idx <= statusIndex;
                                return (
                                  <div
                                    key={st}
                                    className={`border-t-2 pt-2 ${
                                      reached ? 'border-[#D71920]' : 'border-[#123B72]'
                                    }`}
                                  >
                                    <p
                                      className={`text-[11px] leading-tight ${
                                        reached ? 'text-white font-medium' : 'text-[#C8D0DA]/50'
                                      }`}
                                    >
                                      {st}
                                    </p>
                                  </div>
                                );
                              })}
                            </div>

                            <p className="text-sm text-[#C8D0DA] leading-relaxed">
                              {claim.damageDescription}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* Profile Management */}
              {tab === 'profile' && (
                <form
                  onSubmit={handleSaveProfile}
                  className="bg-[#06152B] border border-[#123B72] p-8 max-w-xl space-y-5"
                >
                  <h2 className="font-garamond text-3xl text-white">Customer Profile</h2>
                  <div>
                    <label className="block text-xs uppercase tracking-[0.14em] text-[#C8D0DA] mb-2">
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      className="w-full bg-[#071D3B] border border-[#123B72] focus:border-white px-4 py-3 text-sm text-white outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase tracking-[0.14em] text-[#C8D0DA] mb-2">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full bg-[#071D3B] border border-[#123B72] focus:border-white px-4 py-3 text-sm text-white outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase tracking-[0.14em] text-[#C8D0DA] mb-2">
                      Preferred Contact Method
                    </label>
                    <select
                      value={preferredContact}
                      onChange={(e) => setPreferredContact(e.target.value as PreferredContact)}
                      className="w-full bg-[#071D3B] border border-[#123B72] px-4 py-3 text-sm text-white outline-none"
                    >
                      <option value="Phone">Phone</option>
                      <option value="WhatsApp">WhatsApp</option>
                      <option value="Email">Email</option>
                    </select>
                  </div>
                  <button
                    type="submit"
                    className="bg-[#D71920] hover:bg-[#b5141a] text-white text-xs font-semibold uppercase tracking-[0.16em] px-7 py-3.5"
                  >
                    Save Profile
                  </button>
                </form>
              )}

              {/* Customer Review Submission */}
              {tab === 'review' && (
                <form
                  onSubmit={handleSubmitReview}
                  className="bg-[#06152B] border border-[#123B72] p-8 max-w-xl space-y-5"
                >
                  <h2 className="font-garamond text-3xl text-white">
                    Share Your DANGIZ AUTOBODY Experience
                  </h2>
                  <div>
                    <label className="block text-xs uppercase tracking-[0.14em] text-[#C8D0DA] mb-2">
                      Service Received
                    </label>
                    <select
                      value={reviewService}
                      onChange={(e) => setReviewService(e.target.value)}
                      className="w-full bg-[#071D3B] border border-[#123B72] px-4 py-3 text-sm text-white outline-none"
                    >
                      {services.map((s) => (
                        <option key={s.id} value={s.title}>
                          {s.title}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs uppercase tracking-[0.14em] text-[#C8D0DA] mb-2">
                      Rating
                    </label>
                    <div className="flex gap-2">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setReviewRating(star)}
                          className={`px-3.5 py-2 border text-xs tabular-nums ${
                            reviewRating >= star
                              ? 'bg-[#D71920] border-[#D71920] text-white'
                              : 'bg-[#071D3B] border-[#123B72] text-[#C8D0DA]'
                          }`}
                        >
                          {star} ★
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs uppercase tracking-[0.14em] text-[#C8D0DA] mb-2">
                      Your Review
                    </label>
                    <textarea
                      required
                      minLength={5}
                      rows={4}
                      value={reviewText}
                      onChange={(e) => setReviewText(e.target.value)}
                      placeholder="Describe the quality of workmanship and service experience..."
                      className="w-full bg-[#071D3B] border border-[#123B72] focus:border-white px-4 py-3 text-sm text-white outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    className="bg-[#D71920] hover:bg-[#b5141a] text-white text-xs font-semibold uppercase tracking-[0.16em] px-7 py-3.5"
                  >
                    Submit Review
                  </button>
                </form>
              )}
            </>
          )}
        </div>
      </section>

      {/* Cancellation Request Modal */}
      {cancelBookingId && (
        <div
          className="fixed inset-0 z-50 bg-[#06152B]/85 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleRequestCancellation}
            className="max-w-md w-full bg-[#071D3B] border border-[#123B72] p-7 space-y-5"
          >
            <h3 className="font-garamond text-2xl text-white">Request Booking Cancellation</h3>
            <textarea
              required
              rows={3}
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              placeholder="Reason for cancellation or reschedule request..."
              className="w-full bg-[#06152B] border border-[#123B72] p-3 text-sm text-white outline-none"
            />
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setCancelBookingId(null)}
                className="border border-[#123B72] px-4 py-2 text-xs uppercase tracking-[0.14em] text-[#C8D0DA]"
              >
                Keep Booking
              </button>
              <button
                type="submit"
                className="bg-[#D71920] px-5 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-white"
              >
                Submit Request
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
