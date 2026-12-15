import React, { useEffect, useState } from 'react';
import {
  deleteDoc,
  doc,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { Check, Edit2, Plus, Trash2, Upload } from 'lucide-react';
import { DEFAULT_SERVICES, DEFAULT_SITE_CONTENT } from '../../data/defaultCatalog';
import { db, handleFirestoreError, uploadMediaAsset } from '../../lib/firebase';
import { SmartImage } from '../SmartImage';
import {
  OperationType,
  type BookingRecord,
  type CrmCustomer,
  type CustomerReview,
  type GalleryCategory,
  type GalleryItem,
  type InsuranceClaimRecord,
  type ServiceItem,
  type SiteContentConfig,
  type UserProfile,
} from '../../types';

interface LogFn {
  (action: string, entityType: string, entityId: string): Promise<void>;
}

/* ==================== B. CUSTOMER MANAGEMENT ==================== */
export function AdminCustomersModule({
  crmCustomers,
  registeredUsers,
  bookings,
  claims,
  onReload,
  onLog,
}: {
  crmCustomers: CrmCustomer[];
  registeredUsers: UserProfile[];
  bookings: BookingRecord[];
  claims: InsuranceClaimRecord[];
  onReload: () => Promise<void>;
  onLog: LogFn;
}) {
  const [search, setSearch] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [vehicleSummary, setVehicleSummary] = useState('');
  const [notes, setNotes] = useState('');
  const [selectedEmailHistory, setSelectedEmailHistory] = useState<string | null>(null);

  const resetForm = () => {
    setEditingId(null);
    setFullName('');
    setEmail('');
    setPhone('');
    setVehicleSummary('');
    setNotes('');
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !email.trim()) return;
    const id = editingId || `cust_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`;
    try {
      if (editingId) {
        await updateDoc(doc(db, 'crmCustomers', id), {
          fullName: fullName.trim().slice(0, 120),
          email: email.trim().slice(0, 160),
          phone: phone.trim().slice(0, 32),
          vehicleSummary: vehicleSummary.trim().slice(0, 200),
          notes: notes.trim().slice(0, 2000),
          updatedAt: serverTimestamp(),
        });
        await onLog(`Updated customer ${fullName}`, 'crmCustomers', id);
      } else {
        await setDoc(doc(db, 'crmCustomers', id), {
          fullName: fullName.trim().slice(0, 120),
          email: email.trim().slice(0, 160),
          phone: phone.trim().slice(0, 32),
          vehicleSummary: vehicleSummary.trim().slice(0, 200),
          notes: notes.trim().slice(0, 2000),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        await onLog(`Added customer ${fullName}`, 'crmCustomers', id);
      }
      resetForm();
      await onReload();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `crmCustomers/${id}`);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'crmCustomers', id));
      await onLog('Deleted CRM customer record', 'crmCustomers', id);
      await onReload();
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `crmCustomers/${id}`);
    }
  };

  const q = search.trim().toLowerCase();
  const filteredCrm = crmCustomers.filter(
    (c) =>
      c.fullName.toLowerCase().includes(q) ||
      c.email.toLowerCase().includes(q) ||
      (c.phone || '').toLowerCase().includes(q)
  );
  const filteredPortal = registeredUsers.filter(
    (u) =>
      u.displayName.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      (u.phone || '').toLowerCase().includes(q)
  );

  const historyBookings = selectedEmailHistory
    ? bookings.filter((b) => b.customerEmail.toLowerCase() === selectedEmailHistory.toLowerCase())
    : [];
  const historyClaims = selectedEmailHistory
    ? claims.filter((c) => c.email.toLowerCase() === selectedEmailHistory.toLowerCase())
    : [];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="font-garamond text-3xl text-white">Customer Management</h2>
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search customers by name, email, or phone..."
          className="bg-[#06152B] border border-[#123B72] px-4 py-2.5 text-sm text-white w-full sm:w-80 outline-none focus:border-white"
        />
      </div>

      {/* Add / Edit Form */}
      <form
        onSubmit={handleSave}
        className="bg-[#06152B] border border-[#123B72] p-6 space-y-4"
      >
        <h3 className="font-garamond text-xl text-white">
          {editingId ? 'Edit CRM Customer' : 'Add CRM Customer'}
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <input
            type="text"
            required
            placeholder="Full Name *"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="bg-[#071D3B] border border-[#123B72] px-3.5 py-2.5 text-sm text-white outline-none"
          />
          <input
            type="email"
            required
            placeholder="Email Address *"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="bg-[#071D3B] border border-[#123B72] px-3.5 py-2.5 text-sm text-white outline-none"
          />
          <input
            type="tel"
            placeholder="Phone Number"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="bg-[#071D3B] border border-[#123B72] px-3.5 py-2.5 text-sm text-white outline-none"
          />
          <input
            type="text"
            placeholder="Vehicle (e.g., BMW M3 · Reg)"
            value={vehicleSummary}
            onChange={(e) => setVehicleSummary(e.target.value)}
            className="bg-[#071D3B] border border-[#123B72] px-3.5 py-2.5 text-sm text-white outline-none"
          />
        </div>
        <div className="flex flex-wrap gap-3 items-center justify-between">
          <input
            type="text"
            placeholder="Service notes or preferences..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full sm:w-auto flex-1 min-w-0 sm:min-w-[240px] bg-[#071D3B] border border-[#123B72] px-3.5 py-2.5 text-sm text-white outline-none"
          />
          <div className="flex gap-2">
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="border border-[#123B72] px-4 py-2.5 text-xs uppercase tracking-[0.14em] text-[#C8D0DA]"
              >
                Cancel
              </button>
            )}
            <button
              type="submit"
              className="bg-[#D71920] hover:bg-[#b5141a] text-white text-xs font-semibold uppercase tracking-[0.14em] px-5 py-2.5 inline-flex items-center gap-2"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{editingId ? 'Save Changes' : 'Add Customer'}</span>
            </button>
          </div>
        </div>
      </form>

      {/* Customer Directory Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-[#06152B] border border-[#123B72] p-6 space-y-4">
          <h3 className="font-garamond text-2xl text-white">CRM Directory ({filteredCrm.length})</h3>
          <div className="divide-y divide-[#123B72]/60">
            {filteredCrm.map((c) => (
              <div key={c.id} className="py-3.5 flex items-start justify-between gap-4">
                <div>
                  <p className="text-white font-medium">{c.fullName}</p>
                  <p className="text-xs text-[#C8D0DA]">
                    {c.email} {c.phone ? `· ${c.phone}` : ''}
                  </p>
                  {c.vehicleSummary && (
                    <p className="text-xs text-[#C8D0DA]/70 mt-0.5">{c.vehicleSummary}</p>
                  )}
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setSelectedEmailHistory(c.email)}
                    className="text-xs text-[#C8D0DA] hover:text-white underline mr-1"
                  >
                    History
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(c.id);
                      setFullName(c.fullName);
                      setEmail(c.email);
                      setPhone(c.phone || '');
                      setVehicleSummary(c.vehicleSummary || '');
                      setNotes(c.notes || '');
                    }}
                    className="p-1.5 text-[#C8D0DA] hover:text-white"
                    aria-label="Edit customer"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDelete(c.id)}
                    className="p-1.5 text-[#D71920] hover:text-white"
                    aria-label="Delete customer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
            {filteredCrm.length === 0 && (
              <p className="text-sm text-[#C8D0DA]/75 py-4">No CRM directory records found.</p>
            )}
          </div>
        </div>

        <div className="bg-[#06152B] border border-[#123B72] p-6 space-y-4">
          <h3 className="font-garamond text-2xl text-white">
            Portal Accounts ({filteredPortal.length})
          </h3>
          <div className="divide-y divide-[#123B72]/60">
            {filteredPortal.map((u) => (
              <div key={u.uid} className="py-3.5 flex items-start justify-between gap-4">
                <div>
                  <p className="text-white font-medium">{u.displayName}</p>
                  <p className="text-xs text-[#C8D0DA]">
                    {u.email} {u.phone ? `· ${u.phone}` : ''}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedEmailHistory(u.email)}
                  className="text-xs text-[#D71920] hover:text-white underline shrink-0"
                >
                  View Records
                </button>
              </div>
            ))}
            {filteredPortal.length === 0 && (
              <p className="text-sm text-[#C8D0DA]/75 py-4">No portal users found.</p>
            )}
          </div>
        </div>
      </div>

      {/* Selected Customer Service History */}
      {selectedEmailHistory && (
        <div className="bg-[#06152B] border border-[#D71920] p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-garamond text-2xl text-white">
              Customer History — {selectedEmailHistory}
            </h3>
            <button
              type="button"
              onClick={() => setSelectedEmailHistory(null)}
              className="text-xs uppercase tracking-[0.14em] text-[#C8D0DA] hover:text-white"
            >
              Close
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
            <div>
              <p className="text-xs uppercase tracking-[0.16em] text-[#D71920] mb-2">
                Bookings ({historyBookings.length})
              </p>
              {historyBookings.map((b) => (
                <p key={b.id} className="text-[#C8D0DA] py-1">
                  {b.bookingCode} · {b.serviceTitle} ({b.appointmentDate}) — {b.status}
                </p>
              ))}
              {historyBookings.length === 0 && (
                <p className="text-[#C8D0DA]/60">No bookings recorded.</p>
              )}
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.16em] text-[#D71920] mb-2">
                Insurance Claims ({historyClaims.length})
              </p>
              {historyClaims.map((c) => (
                <p key={c.id} className="text-[#C8D0DA] py-1">
                  {c.claimCode} · {c.vehicleMakeModel} — {c.status}
                </p>
              ))}
              {historyClaims.length === 0 && (
                <p className="text-[#C8D0DA]/60">No insurance claims recorded.</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ==================== D. SERVICE MANAGEMENT ==================== */
export function AdminServicesModule({
  services,
  onRefreshSite,
  onLog,
}: {
  services: ServiceItem[];
  onRefreshSite: () => Promise<void>;
  onLog: LogFn;
}) {
  const [editing, setEditing] = useState<ServiceItem | null>(null);
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [number, setNumber] = useState('08');
  const [shortDesc, setShortDesc] = useState('');
  const [fullDesc, setFullDesc] = useState('');
  const [indicativePrice, setIndicativePrice] = useState('');
  const [benefitsText, setBenefitsText] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [enabled, setEnabled] = useState(true);
  const [saving, setSaving] = useState(false);

  const seedDefaults = async () => {
    setSaving(true);
    try {
      for (const s of DEFAULT_SERVICES) {
        await setDoc(doc(db, 'services', s.id), {
          id: s.id,
          slug: s.slug,
          number: s.number,
          title: s.title,
          shortDescription: s.shortDescription,
          fullDescription: s.fullDescription,
          benefits: s.benefits,
          processSteps: s.processSteps,
          faqs: s.faqs,
          indicativePrice: s.indicativePrice || '',
          imageUrl: s.imageUrl,
          enabled: s.enabled,
          order: s.order,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      await onLog('Initialized default 7 services in Firestore', 'services', 'catalog');
      await onRefreshSite();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'services');
    } finally {
      setSaving(false);
    }
  };

  const loadIntoForm = (s: ServiceItem) => {
    setEditing(s);
    setTitle(s.title);
    setSlug(s.slug);
    setNumber(s.number);
    setShortDesc(s.shortDescription);
    setFullDesc(s.fullDescription);
    setIndicativePrice(s.indicativePrice || '');
    setBenefitsText(s.benefits.join('\n'));
    setImageUrl(s.imageUrl);
    setEnabled(s.enabled);
  };

  const handleSaveService = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setSaving(true);
    const cleanSlug = (slug.trim() || title.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-')).slice(0, 80);
    const id = editing?.id || cleanSlug;
    try {
      const payload = {
        id,
        slug: cleanSlug,
        number: number.trim() || '08',
        title: title.trim().slice(0, 120),
        shortDescription: shortDesc.trim().slice(0, 400),
        fullDescription: fullDesc.trim().slice(0, 3000),
        benefits: benefitsText
          .split('\n')
          .map((l) => l.trim())
          .filter(Boolean)
          .slice(0, 20),
        processSteps: editing?.processSteps || [
          { title: 'Inspection', detail: 'Initial studio inspection and preparation.' },
          { title: 'Execution', detail: 'Controlled specialist application.' },
          { title: 'Quality Check', detail: 'Final verification before vehicle handover.' },
        ],
        faqs: editing?.faqs || [],
        indicativePrice: indicativePrice.trim().slice(0, 80),
        imageUrl: imageUrl.trim() || '/src/assets/images/hero_luxury_workshop_1797349058671.jpg',
        enabled,
        order: editing?.order || services.length + 1,
        updatedAt: serverTimestamp(),
      };

      if (editing && !editing.isDefaultFallback) {
        await updateDoc(doc(db, 'services', id), payload);
      } else {
        await setDoc(doc(db, 'services', id), {
          ...payload,
          createdAt: serverTimestamp(),
        });
      }
      await onLog(`Saved service ${title}`, 'services', id);
      setEditing(null);
      setTitle('');
      setSlug('');
      setShortDesc('');
      setFullDesc('');
      setBenefitsText('');
      setIndicativePrice('');
      await onRefreshSite();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `services/${id}`);
    } finally {
      setSaving(false);
    }
  };

  const toggleEnabled = async (s: ServiceItem) => {
    try {
      if (s.isDefaultFallback) {
        await seedDefaults();
      }
      await updateDoc(doc(db, 'services', s.id), {
        enabled: !s.enabled,
        updatedAt: serverTimestamp(),
      });
      await onLog(`${!s.enabled ? 'Enabled' : 'Disabled'} ${s.title}`, 'services', s.id);
      await onRefreshSite();
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `services/${s.id}`);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="font-garamond text-3xl text-white">Service Management</h2>
        {services.some((s) => s.isDefaultFallback) && (
          <button
            type="button"
            disabled={saving}
            onClick={() => void seedDefaults()}
            className="bg-[#123B72] hover:bg-[#194c8f] text-white text-xs uppercase tracking-[0.14em] px-4 py-2.5"
          >
            Sync Default Services to Database
          </button>
        )}
      </div>

      <form onSubmit={handleSaveService} className="bg-[#06152B] border border-[#123B72] p-6 space-y-4">
        <h3 className="font-garamond text-xl text-white">
          {editing ? `Edit Service: ${editing.title}` : 'Add New Service'}
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <input
            type="text"
            placeholder="No. (e.g. 08)"
            value={number}
            onChange={(e) => setNumber(e.target.value)}
            className="bg-[#071D3B] border border-[#123B72] px-3.5 py-2.5 text-sm text-white outline-none"
          />
          <input
            type="text"
            required
            placeholder="Service Title *"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="sm:col-span-2 bg-[#071D3B] border border-[#123B72] px-3.5 py-2.5 text-sm text-white outline-none"
          />
          <input
            type="text"
            placeholder="Indicative Pricing"
            value={indicativePrice}
            onChange={(e) => setIndicativePrice(e.target.value)}
            className="bg-[#071D3B] border border-[#123B72] px-3.5 py-2.5 text-sm text-white outline-none"
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <input
            type="text"
            required
            placeholder="Short Summary *"
            value={shortDesc}
            onChange={(e) => setShortDesc(e.target.value)}
            className="bg-[#071D3B] border border-[#123B72] px-3.5 py-2.5 text-sm text-white outline-none"
          />
          <input
            type="text"
            placeholder="Image URL"
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            className="bg-[#071D3B] border border-[#123B72] px-3.5 py-2.5 text-sm text-white outline-none"
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <textarea
            rows={3}
            required
            placeholder="Full Service Description *"
            value={fullDesc}
            onChange={(e) => setFullDesc(e.target.value)}
            className="bg-[#071D3B] border border-[#123B72] px-3.5 py-2.5 text-sm text-white outline-none"
          />
          <textarea
            rows={3}
            placeholder="Key Benefits (one per line)"
            value={benefitsText}
            onChange={(e) => setBenefitsText(e.target.value)}
            className="bg-[#071D3B] border border-[#123B72] px-3.5 py-2.5 text-sm text-white outline-none"
          />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <label className="inline-flex items-center gap-2 text-sm text-[#C8D0DA]">
            <input
              type="checkbox"
              checked={enabled}
              onChange={(e) => setEnabled(e.target.checked)}
              className="accent-[#D71920]"
            />
            <span>Service Enabled on Website</span>
          </label>
          <div className="flex gap-2">
            {editing && (
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="border border-[#123B72] px-4 py-2.5 text-xs uppercase tracking-[0.14em] text-[#C8D0DA]"
              >
                Cancel
              </button>
            )}
            <button
              type="submit"
              disabled={saving}
              className="bg-[#D71920] hover:bg-[#b5141a] text-white text-xs font-semibold uppercase tracking-[0.14em] px-6 py-2.5"
            >
              {saving ? 'Saving...' : 'Save Service'}
            </button>
          </div>
        </div>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {services.map((s) => (
          <div
            key={s.id}
            className="bg-[#06152B] border border-[#123B72] p-5 flex items-start justify-between gap-4"
          >
            <div className="space-y-1">
              <p className="font-mono-data text-xs text-[#D71920]">
                {s.number} · {s.enabled ? 'Active' : 'Disabled'}
              </p>
              <h4 className="font-garamond text-2xl text-white">{s.title}</h4>
              <p className="text-xs text-[#C8D0DA]/80">{s.indicativePrice || 'Inspection quote'}</p>
            </div>
            <div className="flex flex-col gap-2 shrink-0">
              <button
                type="button"
                onClick={() => loadIntoForm(s)}
                className="border border-[#123B72] hover:border-white px-3 py-1.5 text-xs text-white"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => void toggleEnabled(s)}
                className="border border-[#123B72] hover:border-white px-3 py-1.5 text-xs text-[#C8D0DA]"
              >
                {s.enabled ? 'Disable' : 'Enable'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ==================== G. GALLERY MANAGEMENT ==================== */
export function AdminGalleryModule({
  gallery,
  onRefreshSite,
  onLog,
}: {
  gallery: GalleryItem[];
  onRefreshSite: () => Promise<void>;
  onLog: LogFn;
}) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<GalleryCategory>('Ceramic Coating');
  const [vehicleName, setVehicleName] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [beforeUrl, setBeforeUrl] = useState('');
  const [afterUrl, setAfterUrl] = useState('');
  const [uploading, setUploading] = useState(false);

  const handleFileUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    setter: (val: string) => void
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadMediaAsset(file, 'gallery');
      setter(url);
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleAddItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !vehicleName.trim() || !imageUrl.trim()) return;
    const id = `gal_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`;
    try {
      await setDoc(doc(db, 'gallery', id), {
        title: title.trim().slice(0, 140),
        category,
        vehicleName: vehicleName.trim().slice(0, 120),
        description: description.trim().slice(0, 800),
        imageUrl: imageUrl.trim(),
        ...(beforeUrl.trim() ? { beforeImageUrl: beforeUrl.trim() } : {}),
        ...(afterUrl.trim() ? { afterImageUrl: afterUrl.trim() } : {}),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      await onLog(`Added gallery project ${title}`, 'gallery', id);
      setTitle('');
      setVehicleName('');
      setDescription('');
      setImageUrl('');
      setBeforeUrl('');
      setAfterUrl('');
      await onRefreshSite();
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `gallery/${id}`);
    }
  };

  const handleDelete = async (item: GalleryItem) => {
    if (item.isDefaultFallback) return;
    try {
      await deleteDoc(doc(db, 'gallery', item.id));
      await onLog(`Deleted gallery item ${item.title}`, 'gallery', item.id);
      await onRefreshSite();
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `gallery/${item.id}`);
    }
  };

  return (
    <div className="space-y-8">
      <h2 className="font-garamond text-3xl text-white">Gallery Management</h2>

      <form onSubmit={handleAddItem} className="bg-[#06152B] border border-[#123B72] p-6 space-y-4">
        <h3 className="font-garamond text-xl text-white">Add Portfolio Item</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <input
            type="text"
            required
            placeholder="Project Title *"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="bg-[#071D3B] border border-[#123B72] px-3.5 py-2.5 text-sm text-white outline-none"
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as GalleryCategory)}
            className="bg-[#071D3B] border border-[#123B72] px-3.5 py-2.5 text-sm text-white outline-none"
          >
            {[
              'Ceramic Coating',
              'Underbody Coating',
              'Interior Detailing',
              'Exterior Detailing',
              'PPF Installation',
              'Denting & Painting',
              'Before & After',
            ].map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
          <input
            type="text"
            required
            placeholder="Vehicle Name *"
            value={vehicleName}
            onChange={(e) => setVehicleName(e.target.value)}
            className="bg-[#071D3B] border border-[#123B72] px-3.5 py-2.5 text-sm text-white outline-none"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
          <input
            type="text"
            required
            placeholder="Primary Image URL or Upload *"
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            className="bg-[#071D3B] border border-[#123B72] px-3.5 py-2.5 text-sm text-white outline-none"
          />
          <label className="inline-flex items-center gap-2 border border-[#123B72] hover:border-white bg-[#071D3B] px-4 py-2.5 text-xs uppercase tracking-[0.14em] cursor-pointer w-fit">
            <Upload className="w-4 h-4 text-[#D71920]" />
            <span>{uploading ? 'Uploading...' : 'Upload Image File'}</span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => void handleFileUpload(e, setImageUrl)}
              className="hidden"
            />
          </label>
        </div>

        {category === 'Before & After' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Before Image URL"
                value={beforeUrl}
                onChange={(e) => setBeforeUrl(e.target.value)}
                className="flex-1 bg-[#071D3B] border border-[#123B72] px-3.5 py-2.5 text-sm text-white outline-none"
              />
              <label className="border border-[#123B72] px-3 py-2.5 text-xs cursor-pointer">
                Upload
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => void handleFileUpload(e, setBeforeUrl)}
                  className="hidden"
                />
              </label>
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="After Image URL"
                value={afterUrl}
                onChange={(e) => setAfterUrl(e.target.value)}
                className="flex-1 bg-[#071D3B] border border-[#123B72] px-3.5 py-2.5 text-sm text-white outline-none"
              />
              <label className="border border-[#123B72] px-3 py-2.5 text-xs cursor-pointer">
                Upload
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => void handleFileUpload(e, setAfterUrl)}
                  className="hidden"
                />
              </label>
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-4">
          <input
            type="text"
            placeholder="Brief project notes..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full sm:w-auto flex-1 min-w-0 sm:min-w-[240px] bg-[#071D3B] border border-[#123B72] px-3.5 py-2.5 text-sm text-white outline-none"
          />
          <button
            type="submit"
            disabled={uploading}
            className="bg-[#D71920] hover:bg-[#b5141a] text-white text-xs font-semibold uppercase tracking-[0.14em] px-6 py-2.5"
          >
            Publish to Gallery
          </button>
        </div>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {gallery.map((item) => (
          <div key={item.id} className="bg-[#06152B] border border-[#123B72] overflow-hidden">
            <div className="aspect-[4/3]">
              <SmartImage src={item.imageUrl} alt={item.title} className="w-full h-full object-cover" />
            </div>
            <div className="p-4 flex items-start justify-between gap-3">
              <div>
                <p className="text-xs text-[#C8D0DA]/75">{item.category}</p>
                <p className="font-garamond text-xl text-white">{item.title}</p>
              </div>
              {!item.isDefaultFallback && (
                <button
                  type="button"
                  onClick={() => void handleDelete(item)}
                  className="text-[#D71920] hover:text-white p-1"
                  aria-label="Delete gallery item"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ==================== H. REVIEWS MANAGEMENT ==================== */
export function AdminReviewsModule({
  reviews,
  onReload,
  onRefreshSite,
  onLog,
}: {
  reviews: CustomerReview[];
  onReload: () => Promise<void>;
  onRefreshSite: () => Promise<void>;
  onLog: LogFn;
}) {
  const [customerName, setCustomerName] = useState('');
  const [serviceReceived, setServiceReceived] = useState('Ceramic Coating');
  const [rating, setRating] = useState(5);
  const [reviewText, setReviewText] = useState('');

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !reviewText.trim()) return;
    const id = `rev_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`;
    try {
      await setDoc(doc(db, 'reviews', id), {
        customerName: customerName.trim().slice(0, 120),
        serviceReceived: serviceReceived.trim().slice(0, 120),
        rating,
        review: reviewText.trim().slice(0, 1500),
        approved: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      await onLog(`Added verified review from ${customerName}`, 'reviews', id);
      setCustomerName('');
      setReviewText('');
      await Promise.all([onReload(), onRefreshSite()]);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `reviews/${id}`);
    }
  };

  const toggleApprove = async (rev: CustomerReview) => {
    try {
      await updateDoc(doc(db, 'reviews', rev.id), {
        approved: !rev.approved,
        updatedAt: serverTimestamp(),
      });
      await onLog(`${!rev.approved ? 'Approved' : 'Unapproved'} review ${rev.id}`, 'reviews', rev.id);
      await Promise.all([onReload(), onRefreshSite()]);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `reviews/${rev.id}`);
    }
  };

  const removeReview = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'reviews', id));
      await onLog('Deleted review', 'reviews', id);
      await Promise.all([onReload(), onRefreshSite()]);
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `reviews/${id}`);
    }
  };

  return (
    <div className="space-y-8">
      <h2 className="font-garamond text-3xl text-white">Reviews Management</h2>

      <form onSubmit={handleAdd} className="bg-[#06152B] border border-[#123B72] p-6 space-y-4">
        <h3 className="font-garamond text-xl text-white">Add Verified Client Review</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <input
            type="text"
            required
            placeholder="Client Name *"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            className="bg-[#071D3B] border border-[#123B72] px-3.5 py-2.5 text-sm text-white outline-none"
          />
          <input
            type="text"
            required
            placeholder="Service Received *"
            value={serviceReceived}
            onChange={(e) => setServiceReceived(e.target.value)}
            className="bg-[#071D3B] border border-[#123B72] px-3.5 py-2.5 text-sm text-white outline-none"
          />
          <select
            value={rating}
            onChange={(e) => setRating(Number(e.target.value))}
            className="bg-[#071D3B] border border-[#123B72] px-3.5 py-2.5 text-sm text-white outline-none"
          >
            {[5, 4, 3, 2, 1].map((r) => (
              <option key={r} value={r}>
                {r} Stars
              </option>
            ))}
          </select>
        </div>
        <textarea
          required
          rows={3}
          placeholder="Client testimonial quote *"
          value={reviewText}
          onChange={(e) => setReviewText(e.target.value)}
          className="w-full bg-[#071D3B] border border-[#123B72] px-3.5 py-2.5 text-sm text-white outline-none"
        />
        <button
          type="submit"
          className="bg-[#D71920] hover:bg-[#b5141a] text-white text-xs font-semibold uppercase tracking-[0.14em] px-6 py-2.5"
        >
          Add &amp; Publish Review
        </button>
      </form>

      <div className="space-y-3">
        {reviews.map((rev) => (
          <div
            key={rev.id}
            className="bg-[#06152B] border border-[#123B72] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="space-y-1">
              <p className="text-white font-medium">
                {rev.customerName} · {rev.rating} ★ ·{' '}
                <span className="text-[#C8D0DA] text-xs">{rev.serviceReceived}</span>
              </p>
              <p className="text-sm text-[#C8D0DA]">“{rev.review}”</p>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => void toggleApprove(rev)}
                className={`px-3.5 py-1.5 text-xs uppercase tracking-[0.12em] border ${
                  rev.approved
                    ? 'border-white text-white'
                    : 'bg-[#D71920] border-[#D71920] text-white'
                }`}
              >
                {rev.approved ? 'Approved' : 'Approve'}
              </button>
              <button
                type="button"
                onClick={() => void removeReview(rev.id)}
                className="p-2 text-[#D71920] hover:text-white"
                aria-label="Remove review"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
        {reviews.length === 0 && (
          <p className="text-sm text-[#C8D0DA]/75">No reviews submitted yet.</p>
        )}
      </div>
    </div>
  );
}

/* ==================== J. WEBSITE CONTENT MANAGEMENT ==================== */
export function AdminContentModule({
  siteContent,
  onRefreshSite,
  onLog,
}: {
  siteContent: SiteContentConfig;
  onRefreshSite: () => Promise<void>;
  onLog: LogFn;
}) {
  const [form, setForm] = useState<SiteContentConfig>(siteContent);
  const [saving, setSaving] = useState(false);
  const [savedBanner, setSavedBanner] = useState(false);
  const [emailStatus, setEmailStatus] = useState<{ configured: boolean; adminNotifyEmail: string } | null>(
    null
  );

  useEffect(() => {
    setForm(siteContent);
  }, [siteContent]);

  useEffect(() => {
    void fetch('/api/email-status')
      .then((r) => r.json())
      .then((d) => setEmailStatus(d as { configured: boolean; adminNotifyEmail: string }))
      .catch(() => {});
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedBanner(false);
    try {
      await setDoc(doc(db, 'siteContent', 'main'), {
        ...DEFAULT_SITE_CONTENT,
        ...form,
        mapLat: Number(form.mapLat) || 28.6139,
        mapLng: Number(form.mapLng) || 77.209,
        updatedAt: serverTimestamp(),
      });
      await onLog('Updated website content and contact details', 'siteContent', 'main');
      await onRefreshSite();
      setSavedBanner(true);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'siteContent/main');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-garamond text-3xl text-white">Website Content Management</h2>
          <p className="text-xs text-[#C8D0DA] mt-1">
            Configure homepage copy, contact details, business hours, map coordinates, and social links.
          </p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="bg-[#D71920] hover:bg-[#b5141a] text-white text-xs font-semibold uppercase tracking-[0.16em] px-7 py-3"
        >
          {saving ? 'Publishing...' : 'Publish Site Updates'}
        </button>
      </div>

      {savedBanner && (
        <div className="border border-white/40 bg-[#123B72]/40 px-4 py-3 text-xs text-white flex items-center gap-2">
          <Check className="w-4 h-4 text-[#D71920]" />
          <span>Website content published to Firestore and live across all pages.</span>
        </div>
      )}

      {emailStatus && (
        <div className="bg-[#06152B] border border-[#123B72] p-5 text-xs text-[#C8D0DA]">
          <strong className="text-white uppercase tracking-wider">Email Notification Integration: </strong>
          {emailStatus.configured
            ? `Active (SMTP configured, alerting ${emailStatus.adminNotifyEmail}).`
            : 'Ready — set SMTP_HOST, SMTP_USER, and SMTP_PASS environment variables to dispatch automated customer & admin emails.'}
        </div>
      )}

      <div className="bg-[#06152B] border border-[#123B72] p-6 space-y-5">
        <h3 className="font-garamond text-2xl text-white">Hero &amp; Brand Copy</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs uppercase tracking-[0.12em] text-[#C8D0DA] mb-1.5">
              Hero Headline
            </label>
            <input
              type="text"
              value={form.heroHeadline}
              onChange={(e) => setForm({ ...form, heroHeadline: e.target.value })}
              className="w-full bg-[#071D3B] border border-[#123B72] px-3.5 py-2.5 text-sm text-white outline-none"
            />
          </div>
          <div>
            <label className="block text-xs uppercase tracking-[0.12em] text-[#C8D0DA] mb-1.5">
              Hero Supporting Headline
            </label>
            <input
              type="text"
              value={form.heroSubheadline}
              onChange={(e) => setForm({ ...form, heroSubheadline: e.target.value })}
              className="w-full bg-[#071D3B] border border-[#123B72] px-3.5 py-2.5 text-sm text-white outline-none"
            />
          </div>
        </div>
        <div>
          <label className="block text-xs uppercase tracking-[0.12em] text-[#C8D0DA] mb-1.5">
            Hero Description
          </label>
          <textarea
            rows={2}
            value={form.heroDescription}
            onChange={(e) => setForm({ ...form, heroDescription: e.target.value })}
            className="w-full bg-[#071D3B] border border-[#123B72] px-3.5 py-2.5 text-sm text-white outline-none"
          />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs uppercase tracking-[0.12em] text-[#C8D0DA] mb-1.5">
              About Section Heading
            </label>
            <input
              type="text"
              value={form.aboutHeading}
              onChange={(e) => setForm({ ...form, aboutHeading: e.target.value })}
              className="w-full bg-[#071D3B] border border-[#123B72] px-3.5 py-2.5 text-sm text-white outline-none"
            />
          </div>
          <div>
            <label className="block text-xs uppercase tracking-[0.12em] text-[#C8D0DA] mb-1.5">
              About Description
            </label>
            <input
              type="text"
              value={form.aboutDescription}
              onChange={(e) => setForm({ ...form, aboutDescription: e.target.value })}
              className="w-full bg-[#071D3B] border border-[#123B72] px-3.5 py-2.5 text-sm text-white outline-none"
            />
          </div>
        </div>
      </div>

      <div className="bg-[#06152B] border border-[#123B72] p-6 space-y-5">
        <h3 className="font-garamond text-2xl text-white">Workshop Contact, Hours &amp; Location</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs uppercase tracking-[0.12em] text-[#C8D0DA] mb-1.5">
              Business Phone
            </label>
            <input
              type="text"
              value={form.businessPhone}
              onChange={(e) => setForm({ ...form, businessPhone: e.target.value })}
              placeholder="+..."
              className="w-full bg-[#071D3B] border border-[#123B72] px-3.5 py-2.5 text-sm text-white outline-none"
            />
          </div>
          <div>
            <label className="block text-xs uppercase tracking-[0.12em] text-[#C8D0DA] mb-1.5">
              WhatsApp Number (digits with country code)
            </label>
            <input
              type="text"
              value={form.whatsappNumber}
              onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })}
              placeholder="e.g. 9198XXXXXXXX"
              className="w-full bg-[#071D3B] border border-[#123B72] px-3.5 py-2.5 text-sm text-white outline-none"
            />
          </div>
          <div>
            <label className="block text-xs uppercase tracking-[0.12em] text-[#C8D0DA] mb-1.5">
              Business Email
            </label>
            <input
              type="email"
              value={form.businessEmail}
              onChange={(e) => setForm({ ...form, businessEmail: e.target.value })}
              className="w-full bg-[#071D3B] border border-[#123B72] px-3.5 py-2.5 text-sm text-white outline-none"
            />
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs uppercase tracking-[0.12em] text-[#C8D0DA] mb-1.5">
              Workshop Address
            </label>
            <input
              type="text"
              value={form.workshopAddress}
              onChange={(e) => setForm({ ...form, workshopAddress: e.target.value })}
              className="w-full bg-[#071D3B] border border-[#123B72] px-3.5 py-2.5 text-sm text-white outline-none"
            />
          </div>
          <div>
            <label className="block text-xs uppercase tracking-[0.12em] text-[#C8D0DA] mb-1.5">
              Working Hours
            </label>
            <input
              type="text"
              value={form.workingHours}
              onChange={(e) => setForm({ ...form, workingHours: e.target.value })}
              placeholder="e.g., Mon - Sat: 09:00 AM - 07:00 PM"
              className="w-full bg-[#071D3B] border border-[#123B72] px-3.5 py-2.5 text-sm text-white outline-none"
            />
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <div>
            <label className="block text-xs uppercase tracking-[0.12em] text-[#C8D0DA] mb-1.5">
              Map Latitude
            </label>
            <input
              type="number"
              step="any"
              value={form.mapLat}
              onChange={(e) => setForm({ ...form, mapLat: Number(e.target.value) })}
              className="w-full bg-[#071D3B] border border-[#123B72] px-3.5 py-2.5 text-sm text-white outline-none"
            />
          </div>
          <div>
            <label className="block text-xs uppercase tracking-[0.12em] text-[#C8D0DA] mb-1.5">
              Map Longitude
            </label>
            <input
              type="number"
              step="any"
              value={form.mapLng}
              onChange={(e) => setForm({ ...form, mapLng: Number(e.target.value) })}
              className="w-full bg-[#071D3B] border border-[#123B72] px-3.5 py-2.5 text-sm text-white outline-none"
            />
          </div>
          <div>
            <label className="block text-xs uppercase tracking-[0.12em] text-[#C8D0DA] mb-1.5">
              Instagram URL
            </label>
            <input
              type="text"
              value={form.socialInstagram}
              onChange={(e) => setForm({ ...form, socialInstagram: e.target.value })}
              className="w-full bg-[#071D3B] border border-[#123B72] px-3.5 py-2.5 text-sm text-white outline-none"
            />
          </div>
          <div>
            <label className="block text-xs uppercase tracking-[0.12em] text-[#C8D0DA] mb-1.5">
              Facebook URL
            </label>
            <input
              type="text"
              value={form.socialFacebook}
              onChange={(e) => setForm({ ...form, socialFacebook: e.target.value })}
              className="w-full bg-[#071D3B] border border-[#123B72] px-3.5 py-2.5 text-sm text-white outline-none"
            />
          </div>
          <div>
            <label className="block text-xs uppercase tracking-[0.12em] text-[#C8D0DA] mb-1.5">
              LinkedIn URL
            </label>
            <input
              type="text"
              value={form.socialLinkedin}
              onChange={(e) => setForm({ ...form, socialLinkedin: e.target.value })}
              className="w-full bg-[#071D3B] border border-[#123B72] px-3.5 py-2.5 text-sm text-white outline-none"
            />
          </div>
        </div>
      </div>

      <div className="bg-[#06152B] border border-[#123B72] p-6 space-y-3">
        <h3 className="font-garamond text-2xl text-white">Authorized CRM Portal Administrators</h3>
        <p className="text-xs text-[#C8D0DA]">
          Access to this Management CRM Portal (`/crm`) is strictly restricted by server verification and Firestore security rules to the following verified accounts:
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
          {[
            'dangizautobody@pm.me',
            'jaswindersohal54@gmail.com',
            'shonkijatt270808@gmail.com',
          ].map((adminEmail) => (
            <div
              key={adminEmail}
              className="border border-[#123B72] bg-[#071D3B] px-4 py-3 text-xs font-mono-data text-white truncate"
            >
              {adminEmail}
            </div>
          ))}
        </div>
      </div>
    </form>
  );
}
