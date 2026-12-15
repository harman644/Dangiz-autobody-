import React, { useCallback, useEffect, useState } from 'react';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import {
  ArrowLeft,
  BarChart3,
  Calendar,
  ExternalLink,
  FileText,
  Globe,
  Image as ImageIcon,
  Inbox,
  LayoutDashboard,
  LogOut,
  MailCheck,
  RefreshCw,
  ShieldAlert,
  Star,
  Trash2,
  Users,
  Wrench,
} from 'lucide-react';
import { isAuthorizedAdminEmail, useAuth } from '../context/AuthContext';
import { useSiteData } from '../context/SiteDataContext';
import { BOOKING_STATUSES, CLAIM_STATUSES, TIME_SLOTS } from '../data/defaultCatalog';
import { db, handleFirestoreError } from '../lib/firebase';
import { AuthGatePanel } from '../components/AuthGatePanel';
import { BrandMark } from '../components/BrandMark';
import { SmartImage } from '../components/SmartImage';
import { AdminOverviewSection, AdminReportsSection } from '../components/admin/AdminOverviewSection';
import {
  AdminContentModule,
  AdminCustomersModule,
  AdminGalleryModule,
  AdminReviewsModule,
  AdminServicesModule,
} from '../components/admin/AdminCrmModules';
import {
  OperationType,
  type ActivityLog,
  type BookingRecord,
  type BookingStatus,
  type ClaimStatus,
  type CrmCustomer,
  type CustomerReview,
  type EnquiryLead,
  type InsuranceClaimRecord,
  type LeadStatus,
  type UserProfile,
} from '../types';

type AdminTab =
  | 'overview'
  | 'customers'
  | 'bookings'
  | 'services'
  | 'claims'
  | 'leads'
  | 'gallery'
  | 'reviews'
  | 'reports'
  | 'content';

interface AdminDashboardPageProps {
  onNavigate?: (path: string) => void;
}

export function AdminDashboardPage({ onNavigate }: AdminDashboardPageProps) {
  const {
    user,
    authReady,
    isAdmin,
    adminChecking,
    adminVerifyError,
    retryAdminVerification,
    resendVerificationEmail,
    reloadCurrentUser,
    logout,
  } = useAuth();
  const { allServices, gallery, siteContent, refreshSiteData } = useSiteData();

  const [tab, setTab] = useState<AdminTab>('overview');
  const [loading, setLoading] = useState(false);
  const [verificationMsg, setVerificationMsg] = useState('');

  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [claims, setClaims] = useState<InsuranceClaimRecord[]>([]);
  const [enquiries, setEnquiries] = useState<EnquiryLead[]>([]);
  const [crmCustomers, setCrmCustomers] = useState<CrmCustomer[]>([]);
  const [registeredUsers, setRegisteredUsers] = useState<UserProfile[]>([]);
  const [allReviews, setAllReviews] = useState<CustomerReview[]>([]);
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>([]);

  // Detail/Edit modals for Bookings & Claims
  const [selectedBooking, setSelectedBooking] = useState<BookingRecord | null>(null);
  const [bookingTech, setBookingTech] = useState('');
  const [bookingNotes, setBookingNotes] = useState('');
  const [bookingQuote, setBookingQuote] = useState('');
  const [bookingDateEdit, setBookingDateEdit] = useState('');
  const [bookingTimeEdit, setBookingTimeEdit] = useState('');
  const [bookingStatusEdit, setBookingStatusEdit] = useState<BookingStatus>('Pending');

  const [selectedClaim, setSelectedClaim] = useState<InsuranceClaimRecord | null>(null);
  const [claimStatusEdit, setClaimStatusEdit] = useState<ClaimStatus>('Submitted');
  const [claimNotesEdit, setClaimNotesEdit] = useState('');
  const [claimEstimateEdit, setClaimEstimateEdit] = useState('');

  const [bookingFilter, setBookingFilter] = useState('');

  const navigateTo = (path: string) => {
    if (onNavigate) {
      onNavigate(path);
    } else {
      window.history.pushState({}, '', path);
      window.dispatchEvent(new PopStateEvent('popstate'));
    }
  };

  const logActivity = useCallback(
    async (action: string, entityType: string, entityId: string) => {
      if (!user?.email) return;
      const logId = `log_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`;
      try {
        await setDoc(doc(db, 'activityLogs', logId), {
          action: action.slice(0, 160),
          entityType: entityType.slice(0, 60),
          entityId: entityId.slice(0, 128),
          actorEmail: user.email,
          createdAt: serverTimestamp(),
        });
      } catch {
        // Non-blocking audit log
      }
    },
    [user]
  );

  const loadCrmData = useCallback(async () => {
    if (!isAdmin) return;
    setLoading(true);
    try {
      const [bkSnap, clSnap, enqSnap, custSnap, usrSnap, revSnap, logSnap] = await Promise.all([
        getDocs(query(collection(db, 'bookings'), orderBy('createdAt', 'desc'), limit(100))),
        getDocs(query(collection(db, 'claims'), orderBy('createdAt', 'desc'), limit(100))),
        getDocs(query(collection(db, 'enquiries'), orderBy('createdAt', 'desc'), limit(100))),
        getDocs(query(collection(db, 'crmCustomers'), orderBy('createdAt', 'desc'), limit(100))),
        getDocs(query(collection(db, 'users'), limit(100))),
        getDocs(query(collection(db, 'reviews'), orderBy('createdAt', 'desc'), limit(100))),
        getDocs(query(collection(db, 'activityLogs'), orderBy('createdAt', 'desc'), limit(30))),
      ]);

      setBookings(
        bkSnap.docs.map((d) => ({ ...(d.data() as Omit<BookingRecord, 'id'>), id: d.id }))
      );
      setClaims(
        clSnap.docs.map((d) => ({ ...(d.data() as Omit<InsuranceClaimRecord, 'id'>), id: d.id }))
      );
      setEnquiries(
        enqSnap.docs.map((d) => ({ ...(d.data() as Omit<EnquiryLead, 'id'>), id: d.id }))
      );
      setCrmCustomers(
        custSnap.docs.map((d) => ({ ...(d.data() as Omit<CrmCustomer, 'id'>), id: d.id }))
      );
      setRegisteredUsers(usrSnap.docs.map((d) => d.data() as UserProfile));
      setAllReviews(
        revSnap.docs.map((d) => ({ ...(d.data() as Omit<CustomerReview, 'id'>), id: d.id }))
      );
      setActivityLogs(
        logSnap.docs.map((d) => ({ ...(d.data() as Omit<ActivityLog, 'id'>), id: d.id }))
      );
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'admin_crm_collections');
    } finally {
      setLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    if (authReady && isAdmin) {
      void loadCrmData();
    }
  }, [authReady, isAdmin, loadCrmData]);

  const openBookingEditor = (b: BookingRecord) => {
    setSelectedBooking(b);
    setBookingTech(b.assignedTechnician || '');
    setBookingNotes(b.internalNotes || '');
    setBookingQuote(typeof b.quotedAmount === 'number' ? String(b.quotedAmount) : '');
    setBookingDateEdit(b.appointmentDate);
    setBookingTimeEdit(b.appointmentTime);
    setBookingStatusEdit(b.status);
  };

  const handleSaveBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBooking) return;
    const newSlotKey = `${bookingDateEdit}_${bookingTimeEdit.replace(':', '-')}`;
    const releasing = ['Cancelled', 'Rejected'].includes(bookingStatusEdit);

    try {
      const batch = writeBatch(db);
      const bkRef = doc(db, 'bookings', selectedBooking.id);
      batch.update(bkRef, {
        status: bookingStatusEdit,
        appointmentDate: bookingDateEdit,
        appointmentTime: bookingTimeEdit,
        slotKey: newSlotKey,
        assignedTechnician: bookingTech.trim().slice(0, 120),
        internalNotes: bookingNotes.trim().slice(0, 2000),
        ...(bookingQuote.trim() ? { quotedAmount: Number(bookingQuote) } : {}),
        updatedAt: serverTimestamp(),
      });

      if (selectedBooking.slotKey && selectedBooking.slotKey !== newSlotKey) {
        batch.delete(doc(db, 'bookedSlots', selectedBooking.slotKey));
      }
      if (releasing) {
        batch.delete(doc(db, 'bookedSlots', newSlotKey));
      } else if (selectedBooking.slotKey !== newSlotKey) {
        batch.set(doc(db, 'bookedSlots', newSlotKey), {
          slotKey: newSlotKey,
          date: bookingDateEdit,
          timeSlot: bookingTimeEdit,
          bookingId: selectedBooking.id,
          customerId: selectedBooking.customerId,
          status: 'Active',
          createdAt: serverTimestamp(),
        });
      }

      await batch.commit();
      await logActivity(
        `Updated booking ${selectedBooking.bookingCode} (${bookingStatusEdit})`,
        'bookings',
        selectedBooking.id
      );
      setSelectedBooking(null);
      await loadCrmData();
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `bookings/${selectedBooking.id}`);
    }
  };

  const openClaimEditor = (c: InsuranceClaimRecord) => {
    setSelectedClaim(c);
    setClaimStatusEdit(c.status);
    setClaimNotesEdit(c.internalNotes || '');
    setClaimEstimateEdit(typeof c.estimatedAmount === 'number' ? String(c.estimatedAmount) : '');
  };

  const handleSaveClaim = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedClaim) return;
    try {
      await updateDoc(doc(db, 'claims', selectedClaim.id), {
        status: claimStatusEdit,
        internalNotes: claimNotesEdit.trim().slice(0, 2000),
        ...(claimEstimateEdit.trim() ? { estimatedAmount: Number(claimEstimateEdit) } : {}),
        updatedAt: serverTimestamp(),
      });
      await logActivity(
        `Updated claim ${selectedClaim.claimCode} to ${claimStatusEdit}`,
        'claims',
        selectedClaim.id
      );
      setSelectedClaim(null);
      await loadCrmData();
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `claims/${selectedClaim.id}`);
    }
  };

  const updateLead = async (lead: EnquiryLead, status: LeadStatus, followUpNotes: string) => {
    try {
      await updateDoc(doc(db, 'enquiries', lead.id), {
        status,
        followUpNotes: followUpNotes.slice(0, 2000),
        updatedAt: serverTimestamp(),
      });
      await logActivity(`Updated enquiry ${lead.name} to ${status}`, 'enquiries', lead.id);
      await loadCrmData();
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `enquiries/${lead.id}`);
    }
  };

  const deleteLead = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'enquiries', id));
      await logActivity('Deleted enquiry lead', 'enquiries', id);
      await loadCrmData();
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `enquiries/${id}`);
    }
  };

  const PortalTopBar = () => (
    <header className="sticky top-0 z-40 w-full max-w-full overflow-x-clip bg-[#06152B] border-b border-[#123B72] px-3 sm:px-8 h-16 flex items-center justify-between gap-2 sm:gap-4">
      <div className="flex items-center gap-3 sm:gap-4 min-w-0 flex-1 overflow-hidden">
        <button
          type="button"
          onClick={() => navigateTo('/')}
          className="text-left focus:outline-none min-w-0 max-w-full overflow-hidden"
          aria-label="DANGIZ AUTOBODY PVT LTD Website"
        >
          <BrandMark compact />
        </button>
        <span className="hidden lg:inline-block shrink-0 border-l border-[#123B72] pl-4 text-xs uppercase tracking-[0.2em] text-[#D71920] font-semibold whitespace-nowrap">
          MANAGEMENT CRM PORTAL
        </span>
      </div>

      <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
        {isAdmin && (
          <button
            type="button"
            onClick={() => void loadCrmData()}
            disabled={loading}
            className="border border-[#123B72] hover:border-white text-[#C8D0DA] hover:text-white text-xs uppercase tracking-[0.12em] sm:tracking-[0.14em] px-2 sm:px-3 py-2 inline-flex items-center gap-1.5"
            aria-label="Sync CRM Data"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span className="hidden md:inline">Sync</span>
          </button>
        )}
        <button
          type="button"
          onClick={() => navigateTo('/')}
          className="border border-[#123B72] hover:border-white text-[#C8D0DA] hover:text-white text-xs uppercase tracking-[0.12em] sm:tracking-[0.14em] px-2 sm:px-3.5 py-2 inline-flex items-center gap-1.5"
          aria-label="Open Public Website"
        >
          <ExternalLink className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Public Website</span>
        </button>
        {user && (
          <button
            type="button"
            onClick={() => void logout()}
            className="bg-[#D71920] hover:bg-[#b5141a] text-white text-[11px] sm:text-xs font-semibold uppercase tracking-[0.1em] sm:tracking-[0.14em] px-2.5 sm:px-3.5 py-2 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <LogOut className="w-3.5 h-3.5 shrink-0" />
            <span>Sign Out</span>
          </button>
        )}
      </div>
    </header>
  );

  if (!authReady || adminChecking) {
    return (
      <div className="min-h-screen w-full overflow-x-clip bg-[#071D3B] text-white flex flex-col">
        <PortalTopBar />
        <div className="flex-1 flex items-center justify-center">
          <p className="text-sm text-[#C8D0DA]">Verifying CRM administrator session...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen w-full overflow-x-clip bg-[#071D3B] text-white flex flex-col">
        <PortalTopBar />
        <div className="flex-1 py-12 sm:py-16 px-4 flex flex-col items-center justify-center space-y-6">
          <AuthGatePanel
            crmMode
            title="DANGIZ Management CRM Login"
            subtitle="Private management portal for DANGIZ AUTOBODY PVT LTD. Only authorized administrator accounts can log in to manage bookings, claims, customers, and website content."
          />
          <button
            type="button"
            onClick={() => navigateTo('/')}
            className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-[#C8D0DA] hover:text-white"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Return to DANGIZ AUTOBODY Website</span>
          </button>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    const isAuthorizedUnverified =
      isAuthorizedAdminEmail(user.email) && !user.emailVerified;

    return (
      <div className="min-h-screen w-full overflow-x-clip bg-[#071D3B] text-white flex flex-col">
        <PortalTopBar />
        <div className="flex-1 flex items-center justify-center px-4 py-12">
          {isAuthorizedUnverified ? (
            <div className="max-w-lg w-full bg-[#06152B] border border-[#123B72] p-8 sm:p-10 text-center space-y-5">
              <MailCheck className="w-10 h-10 text-[#D71920] mx-auto" />
              <h1 className="font-garamond text-3xl text-white">
                Email Verification Required
              </h1>
              <p className="text-sm text-[#C8D0DA] leading-relaxed">
                Signed in as <span className="text-white">{user.email}</span>. For CRM security, your email address must be verified before accessing management records.
              </p>
              {verificationMsg && (
                <div className="border border-[#123B72] bg-[#123B72]/30 px-4 py-3 text-xs text-white">
                  {verificationMsg}
                </div>
              )}
              <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
                <button
                  type="button"
                  onClick={async () => {
                    await resendVerificationEmail();
                    setVerificationMsg(
                      'Verification email sent. Open the link in your inbox, then click Refresh Verification Status.'
                    );
                  }}
                  className="border border-[#123B72] hover:border-white text-white text-xs uppercase tracking-[0.14em] px-5 py-3"
                >
                  Send Verification Email
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    const refreshed = await reloadCurrentUser();
                    if (!refreshed?.emailVerified) {
                      setVerificationMsg(
                        'Email is still unverified. Check your inbox or sign in with Google if applicable.'
                      );
                    }
                  }}
                  className="bg-[#D71920] hover:bg-[#b5141a] text-white text-xs font-semibold uppercase tracking-[0.14em] px-5 py-3"
                >
                  Refresh Verification Status
                </button>
              </div>
            </div>
          ) : (
            <div className="max-w-lg w-full bg-[#06152B] border border-[#D71920] p-8 sm:p-10 text-center space-y-4">
              <ShieldAlert className="w-10 h-10 text-[#D71920] mx-auto" />
              <h1 className="font-garamond text-3xl text-white">
                {adminVerifyError && isAuthorizedAdminEmail(user.email)
                  ? 'Administrator Verification Unavailable'
                  : 'CRM Portal Access Restricted'}
              </h1>
              <p className="text-sm text-[#C8D0DA] leading-relaxed">
                Signed in as <span className="text-white">{user.email}</span>.{' '}
                {adminVerifyError && isAuthorizedAdminEmail(user.email)
                  ? `${adminVerifyError} Please retry verification once deployment finishes.`
                  : 'Login to the DANGIZ AUTOBODY Management CRM Portal is strictly restricted to authorized administrator accounts only.'}
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                {adminVerifyError && isAuthorizedAdminEmail(user.email) && (
                  <button
                    type="button"
                    onClick={() => void retryAdminVerification()}
                    className="bg-[#123B72] hover:bg-[#194c91] text-white text-xs font-semibold uppercase tracking-[0.16em] px-6 py-3"
                  >
                    Retry Verification
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => void logout()}
                  className="bg-[#D71920] hover:bg-[#b5141a] text-white text-xs font-semibold uppercase tracking-[0.16em] px-6 py-3"
                >
                  Sign Out &amp; Switch Account
                </button>
                <button
                  type="button"
                  onClick={() => navigateTo('/')}
                  className="border border-[#123B72] hover:border-white text-[#C8D0DA] hover:text-white text-xs uppercase tracking-[0.16em] px-6 py-3"
                >
                  Return to Website
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  const navTabs: Array<{ id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'bookings', label: 'Bookings', icon: Calendar },
    { id: 'claims', label: 'Insurance Claims', icon: FileText },
    { id: 'customers', label: 'Customers', icon: Users },
    { id: 'leads', label: 'Leads & Enquiries', icon: Inbox },
    { id: 'services', label: 'Services', icon: Wrench },
    { id: 'gallery', label: 'Gallery', icon: ImageIcon },
    { id: 'reviews', label: 'Reviews', icon: Star },
    { id: 'reports', label: 'Reports & CSV', icon: BarChart3 },
    { id: 'content', label: 'Website CMS', icon: Globe },
  ];

  const filteredBookings = bookings.filter((b) => {
    const q = bookingFilter.trim().toLowerCase();
    if (!q) return true;
    return (
      b.bookingCode.toLowerCase().includes(q) ||
      b.customerName.toLowerCase().includes(q) ||
      b.registrationNumber.toLowerCase().includes(q) ||
      b.serviceTitle.toLowerCase().includes(q) ||
      b.status.toLowerCase().includes(q)
    );
  });

  return (
    <div className="bg-[#071D3B] text-white min-h-screen w-full overflow-x-clip flex flex-col">
      <PortalTopBar />

      <div className="flex-1 flex flex-col lg:flex-row min-w-0">
        {/* Sidebar */}
        <aside className="w-full lg:w-64 bg-[#06152B] border-b lg:border-b-0 lg:border-r border-[#123B72] shrink-0 p-4 sm:p-5 space-y-5 sm:space-y-6">
          <div className="border-b border-[#123B72]/70 pb-4">
            <p className="text-xs uppercase tracking-[0.2em] text-[#D71920] font-semibold">
              AUTHORIZED ADMIN
            </p>
            <p className="font-garamond text-2xl text-white mt-1">CRM CONSOLE</p>
            <p className="text-xs text-[#C8D0DA]/80 truncate mt-0.5">{user.email}</p>
          </div>

          <nav className="flex lg:flex-col gap-1.5 overflow-x-auto pb-2 lg:pb-0">
            {navTabs.map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`flex items-center gap-3 px-3.5 py-2.5 text-xs uppercase tracking-[0.14em] whitespace-nowrap shrink-0 transition-colors text-left ${
                    active
                      ? 'bg-[#D71920] text-white font-semibold'
                      : 'text-[#C8D0DA] hover:bg-[#123B72]/40 hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Main CRM Viewport */}
        <main className="flex-1 min-w-0 p-4 sm:p-8 lg:p-10 overflow-x-hidden">
          {loading && (
            <p className="text-xs text-[#C8D0DA] mb-4">Synchronizing live CRM database...</p>
          )}

          {tab === 'overview' && (
            <AdminOverviewSection
              bookings={bookings}
              claims={claims}
              enquiries={enquiries}
              crmCustomers={crmCustomers}
              registeredUsers={registeredUsers}
              activityLogs={activityLogs}
            />
          )}

          {tab === 'bookings' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <h2 className="font-garamond text-3xl text-white">
                  Booking Management ({filteredBookings.length})
                </h2>
                <input
                  type="text"
                  value={bookingFilter}
                  onChange={(e) => setBookingFilter(e.target.value)}
                  placeholder="Filter by ID, client, vehicle, status..."
                  className="bg-[#06152B] border border-[#123B72] px-4 py-2.5 text-sm text-white w-full sm:w-80 outline-none focus:border-white"
                />
              </div>

              <div className="overflow-x-auto bg-[#06152B] border border-[#123B72]">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-[#123B72] text-xs uppercase tracking-[0.14em] text-[#C8D0DA]">
                    <tr>
                      <th className="py-3.5 px-4">Booking ID</th>
                      <th className="py-3.5 px-4">Client</th>
                      <th className="py-3.5 px-4">Service</th>
                      <th className="py-3.5 px-4">Vehicle</th>
                      <th className="py-3.5 px-4">Appointment</th>
                      <th className="py-3.5 px-4">Status</th>
                      <th className="py-3.5 px-4 text-right">Manage</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#123B72]/50">
                    {filteredBookings.map((b) => (
                      <tr key={b.id} className="hover:bg-[#123B72]/20">
                        <td className="py-3.5 px-4 font-mono-data text-xs text-[#D71920]">
                          {b.bookingCode}
                        </td>
                        <td className="py-3.5 px-4">
                          <p className="text-white">{b.customerName}</p>
                          <p className="text-xs text-[#C8D0DA]/70">{b.customerPhone}</p>
                        </td>
                        <td className="py-3.5 px-4 text-white">{b.serviceTitle}</td>
                        <td className="py-3.5 px-4 text-[#C8D0DA]">
                          {b.vehicleBrand} {b.vehicleModel} ({b.registrationNumber})
                        </td>
                        <td className="py-3.5 px-4 text-[#C8D0DA] tabular-nums">
                          {b.appointmentDate} · {b.appointmentTime}
                        </td>
                        <td className="py-3.5 px-4 text-white">{b.status}</td>
                        <td className="py-3.5 px-4 text-right">
                          <button
                            type="button"
                            onClick={() => openBookingEditor(b)}
                            className="border border-[#123B72] hover:border-white px-3 py-1.5 text-xs uppercase tracking-[0.12em] text-white"
                          >
                            Open
                          </button>
                        </td>
                      </tr>
                    ))}
                    {filteredBookings.length === 0 && (
                      <tr>
                        <td colSpan={7} className="py-8 text-center text-[#C8D0DA]/75">
                          No bookings match the current filter.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'claims' && (
            <div className="space-y-6">
              <h2 className="font-garamond text-3xl text-white">
                Insurance Claims ({claims.length})
              </h2>
              <div className="overflow-x-auto bg-[#06152B] border border-[#123B72]">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-[#123B72] text-xs uppercase tracking-[0.14em] text-[#C8D0DA]">
                    <tr>
                      <th className="py-3.5 px-4">Claim ID</th>
                      <th className="py-3.5 px-4">Customer</th>
                      <th className="py-3.5 px-4">Vehicle</th>
                      <th className="py-3.5 px-4">Insurer / Policy</th>
                      <th className="py-3.5 px-4">Status</th>
                      <th className="py-3.5 px-4 text-right">Inspect</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#123B72]/50">
                    {claims.map((c) => (
                      <tr key={c.id} className="hover:bg-[#123B72]/20">
                        <td className="py-3.5 px-4 font-mono-data text-xs text-[#D71920]">
                          {c.claimCode}
                        </td>
                        <td className="py-3.5 px-4">
                          <p className="text-white">{c.customerName}</p>
                          <p className="text-xs text-[#C8D0DA]/70">{c.contactNumber}</p>
                        </td>
                        <td className="py-3.5 px-4 text-[#C8D0DA]">
                          {c.vehicleMakeModel} ({c.registrationNumber})
                        </td>
                        <td className="py-3.5 px-4 text-[#C8D0DA]">
                          {c.insuranceCompany} · {c.policyReference}
                        </td>
                        <td className="py-3.5 px-4 text-white">{c.status}</td>
                        <td className="py-3.5 px-4 text-right">
                          <button
                            type="button"
                            onClick={() => openClaimEditor(c)}
                            className="border border-[#123B72] hover:border-white px-3 py-1.5 text-xs uppercase tracking-[0.12em] text-white"
                          >
                            Manage Claim
                          </button>
                        </td>
                      </tr>
                    ))}
                    {claims.length === 0 && (
                      <tr>
                        <td colSpan={6} className="py-8 text-center text-[#C8D0DA]/75">
                          No insurance claims submitted yet.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'leads' && (
            <div className="space-y-6">
              <h2 className="font-garamond text-3xl text-white">
                Lead &amp; Enquiry Management ({enquiries.length})
              </h2>
              <div className="space-y-4">
                {enquiries.map((lead) => (
                  <div
                    key={lead.id}
                    className="bg-[#06152B] border border-[#123B72] p-6 space-y-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div>
                        <p className="font-garamond text-2xl text-white">{lead.name}</p>
                        <p className="text-xs text-[#C8D0DA]">
                          {lead.email} {lead.phone ? `· ${lead.phone}` : ''} · {lead.subject}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <select
                          value={lead.status}
                          onChange={(e) =>
                            void updateLead(lead, e.target.value as LeadStatus, lead.followUpNotes || '')
                          }
                          className="bg-[#071D3B] border border-[#123B72] px-3 py-1.5 text-xs text-white outline-none"
                        >
                          {(['New', 'Contacted', 'Qualified', 'Converted', 'Closed'] as LeadStatus[]).map(
                            (st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            )
                          )}
                        </select>
                        <button
                          type="button"
                          onClick={() => void deleteLead(lead.id)}
                          className="p-2 text-[#D71920] hover:text-white"
                          aria-label="Delete enquiry"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    <p className="text-sm text-[#C8D0DA] leading-relaxed">{lead.message}</p>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        defaultValue={lead.followUpNotes || ''}
                        placeholder="Follow-up note (press Enter or blur to save)..."
                        onBlur={(e) => {
                          if (e.target.value !== (lead.followUpNotes || '')) {
                            void updateLead(lead, lead.status, e.target.value);
                          }
                        }}
                        className="flex-1 bg-[#071D3B] border border-[#123B72] px-3.5 py-2 text-xs text-white outline-none"
                      />
                    </div>
                  </div>
                ))}
                {enquiries.length === 0 && (
                  <p className="text-sm text-[#C8D0DA]/75">No website enquiries received yet.</p>
                )}
              </div>
            </div>
          )}

          {tab === 'customers' && (
            <AdminCustomersModule
              crmCustomers={crmCustomers}
              registeredUsers={registeredUsers}
              bookings={bookings}
              claims={claims}
              onReload={loadCrmData}
              onLog={logActivity}
            />
          )}

          {tab === 'services' && (
            <AdminServicesModule
              services={allServices}
              onRefreshSite={refreshSiteData}
              onLog={logActivity}
            />
          )}

          {tab === 'gallery' && (
            <AdminGalleryModule
              gallery={gallery}
              onRefreshSite={refreshSiteData}
              onLog={logActivity}
            />
          )}

          {tab === 'reviews' && (
            <AdminReviewsModule
              reviews={allReviews}
              onReload={loadCrmData}
              onRefreshSite={refreshSiteData}
              onLog={logActivity}
            />
          )}

          {tab === 'reports' && (
            <AdminReportsSection
              bookings={bookings}
              claims={claims}
              crmCustomers={crmCustomers}
              registeredUsers={registeredUsers}
              enquiries={enquiries}
            />
          )}

          {tab === 'content' && (
            <AdminContentModule
              siteContent={siteContent}
              onRefreshSite={refreshSiteData}
              onLog={logActivity}
            />
          )}
        </main>
      </div>

      {/* Booking Management Modal */}
      {selectedBooking && (
        <div
          className="fixed inset-0 z-50 bg-[#06152B]/85 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleSaveBooking}
            className="max-w-2xl w-full bg-[#071D3B] border border-[#123B72] p-7 space-y-5 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-start justify-between border-b border-[#123B72] pb-4">
              <div>
                <p className="font-mono-data text-xs text-[#D71920]">
                  {selectedBooking.bookingCode}
                </p>
                <h3 className="font-garamond text-2xl text-white">
                  {selectedBooking.serviceTitle} — {selectedBooking.customerName}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedBooking(null)}
                className="text-xs uppercase tracking-[0.14em] text-[#C8D0DA]"
              >
                Close
              </button>
            </div>

            <div className="text-xs text-[#C8D0DA] space-y-1">
              <p>
                Vehicle: {selectedBooking.vehicleBrand} {selectedBooking.vehicleModel} (
                {selectedBooking.vehicleYear}) · {selectedBooking.registrationNumber}
              </p>
              <p>
                Contact: {selectedBooking.customerPhone} · {selectedBooking.customerEmail} (
                {selectedBooking.preferredContact})
              </p>
              {selectedBooking.notes && <p>Customer Notes: {selectedBooking.notes}</p>}
            </div>

            {selectedBooking.photoUrls && selectedBooking.photoUrls.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {selectedBooking.photoUrls.map((url, idx) => (
                  <div key={idx} className="aspect-square border border-[#123B72]">
                    <SmartImage
                      src={url}
                      alt={`Vehicle photo ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </div>
                ))}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs uppercase tracking-[0.12em] text-[#C8D0DA] mb-1">
                  Status
                </label>
                <select
                  value={bookingStatusEdit}
                  onChange={(e) => setBookingStatusEdit(e.target.value as BookingStatus)}
                  className="w-full bg-[#06152B] border border-[#123B72] px-3 py-2 text-sm text-white"
                >
                  {BOOKING_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs uppercase tracking-[0.12em] text-[#C8D0DA] mb-1">
                  Reschedule Date
                </label>
                <input
                  type="date"
                  value={bookingDateEdit}
                  onChange={(e) => setBookingDateEdit(e.target.value)}
                  className="w-full bg-[#06152B] border border-[#123B72] px-3 py-2 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-[0.12em] text-[#C8D0DA] mb-1">
                  Reschedule Time
                </label>
                <select
                  value={bookingTimeEdit}
                  onChange={(e) => setBookingTimeEdit(e.target.value)}
                  className="w-full bg-[#06152B] border border-[#123B72] px-3 py-2 text-sm text-white"
                >
                  {TIME_SLOTS.map((slot) => (
                    <option key={slot} value={slot}>
                      {slot}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs uppercase tracking-[0.12em] text-[#C8D0DA] mb-1">
                  Assigned Technician
                </label>
                <input
                  type="text"
                  value={bookingTech}
                  onChange={(e) => setBookingTech(e.target.value)}
                  className="w-full bg-[#06152B] border border-[#123B72] px-3 py-2 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-[0.12em] text-[#C8D0DA] mb-1">
                  Quoted / Billed Amount
                </label>
                <input
                  type="number"
                  value={bookingQuote}
                  onChange={(e) => setBookingQuote(e.target.value)}
                  className="w-full bg-[#06152B] border border-[#123B72] px-3 py-2 text-sm text-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs uppercase tracking-[0.12em] text-[#C8D0DA] mb-1">
                Internal CRM Notes
              </label>
              <textarea
                rows={3}
                value={bookingNotes}
                onChange={(e) => setBookingNotes(e.target.value)}
                className="w-full bg-[#06152B] border border-[#123B72] p-3 text-sm text-white"
              />
            </div>

            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setSelectedBooking(null)}
                className="border border-[#123B72] px-5 py-2.5 text-xs uppercase tracking-[0.14em] text-[#C8D0DA]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="bg-[#D71920] hover:bg-[#b5141a] text-white text-xs font-semibold uppercase tracking-[0.14em] px-6 py-2.5"
              >
                Save Booking Update
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Claim Management Modal */}
      {selectedClaim && (
        <div
          className="fixed inset-0 z-50 bg-[#06152B]/85 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleSaveClaim}
            className="max-w-2xl w-full bg-[#071D3B] border border-[#123B72] p-7 space-y-5 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-start justify-between border-b border-[#123B72] pb-4">
              <div>
                <p className="font-mono-data text-xs text-[#D71920]">{selectedClaim.claimCode}</p>
                <h3 className="font-garamond text-2xl text-white">
                  {selectedClaim.vehicleMakeModel} — {selectedClaim.customerName}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedClaim(null)}
                className="text-xs uppercase tracking-[0.14em] text-[#C8D0DA]"
              >
                Close
              </button>
            </div>

            <div className="text-xs text-[#C8D0DA] space-y-1.5">
              <p>
                Insurer: {selectedClaim.insuranceCompany} · Policy/Ref:{' '}
                {selectedClaim.policyReference}
              </p>
              <p>Incident Date: {selectedClaim.incidentDate}</p>
              <p className="text-sm text-white pt-1">{selectedClaim.damageDescription}</p>
              {selectedClaim.additionalInfo && <p>Additional Info: {selectedClaim.additionalInfo}</p>}
            </div>

            {selectedClaim.photoUrls && selectedClaim.photoUrls.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {selectedClaim.photoUrls.map((url, idx) => (
                  <div key={idx} className="aspect-[4/3] border border-[#123B72]">
                    <SmartImage
                      src={url}
                      alt={`Damage photo ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </div>
                ))}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs uppercase tracking-[0.12em] text-[#C8D0DA] mb-1">
                  Claim Status
                </label>
                <select
                  value={claimStatusEdit}
                  onChange={(e) => setClaimStatusEdit(e.target.value as ClaimStatus)}
                  className="w-full bg-[#06152B] border border-[#123B72] px-3 py-2 text-sm text-white"
                >
                  {CLAIM_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs uppercase tracking-[0.12em] text-[#C8D0DA] mb-1">
                  Estimated Repair Value
                </label>
                <input
                  type="number"
                  value={claimEstimateEdit}
                  onChange={(e) => setClaimEstimateEdit(e.target.value)}
                  className="w-full bg-[#06152B] border border-[#123B72] px-3 py-2 text-sm text-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs uppercase tracking-[0.12em] text-[#C8D0DA] mb-1">
                Internal Claim Notes
              </label>
              <textarea
                rows={3}
                value={claimNotesEdit}
                onChange={(e) => setClaimNotesEdit(e.target.value)}
                className="w-full bg-[#06152B] border border-[#123B72] p-3 text-sm text-white"
              />
            </div>

            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setSelectedClaim(null)}
                className="border border-[#123B72] px-5 py-2.5 text-xs uppercase tracking-[0.14em] text-[#C8D0DA]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="bg-[#D71920] hover:bg-[#b5141a] text-white text-xs font-semibold uppercase tracking-[0.14em] px-6 py-2.5"
              >
                Save Claim Update
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
