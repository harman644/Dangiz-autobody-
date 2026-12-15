import React, { useEffect, useState } from 'react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { AlertCircle, CheckCircle2, FileText, Upload, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  db,
  generateReferenceCode,
  handleFirestoreError,
  uploadMediaAsset,
} from '../lib/firebase';
import { AuthGatePanel } from '../components/AuthGatePanel';
import { OperationType } from '../types';

interface InsuranceClaimPageProps {
  onNavigate: (path: string) => void;
}

export function InsuranceClaimPage({ onNavigate }: InsuranceClaimPageProps) {
  const { user, profile } = useAuth();

  const [customerName, setCustomerName] = useState('');
  const [contactNumber, setContactNumber] = useState('');
  const [email, setEmail] = useState('');
  const [vehicleMakeModel, setVehicleMakeModel] = useState('');
  const [registrationNumber, setRegistrationNumber] = useState('');
  const [insuranceCompany, setInsuranceCompany] = useState('');
  const [policyReference, setPolicyReference] = useState('');
  const [incidentDate, setIncidentDate] = useState('');
  const [damageDescription, setDamageDescription] = useState('');
  const [additionalInfo, setAdditionalInfo] = useState('');
  const [photoUrls, setPhotoUrls] = useState<string[]>([]);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submittedClaimCode, setSubmittedClaimCode] = useState('');

  useEffect(() => {
    if (user) {
      setCustomerName((prev) => prev || profile?.displayName || user.displayName || '');
      setEmail((prev) => prev || user.email || '');
      setContactNumber((prev) => prev || profile?.phone || '');
    }
  }, [user, profile]);

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    setUploadingPhoto(true);
    try {
      const url = await uploadMediaAsset(file, 'claim');
      setPhotoUrls((prev) => [...prev.slice(0, 5), url]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to upload damage photo.');
    } finally {
      setUploadingPhoto(false);
      e.target.value = '';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !user.emailVerified) {
      setError('Please sign in with a verified account before submitting a claim.');
      return;
    }

    if (
      !customerName.trim() ||
      !contactNumber.trim() ||
      !email.trim() ||
      !vehicleMakeModel.trim() ||
      !registrationNumber.trim() ||
      !insuranceCompany.trim() ||
      !policyReference.trim() ||
      !incidentDate ||
      !damageDescription.trim()
    ) {
      setError('Please complete all required claim fields.');
      return;
    }

    setSubmitting(true);
    setError('');

    const claimId = `cl_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const claimCode = generateReferenceCode('DNG-CL');

    try {
      await setDoc(doc(db, 'claims', claimId), {
        claimCode,
        customerId: user.uid,
        customerName: customerName.trim().slice(0, 120),
        contactNumber: contactNumber.trim().slice(0, 32),
        email: email.trim().slice(0, 160),
        vehicleMakeModel: vehicleMakeModel.trim().slice(0, 120),
        registrationNumber: registrationNumber.trim().toUpperCase().slice(0, 32),
        insuranceCompany: insuranceCompany.trim().slice(0, 120),
        policyReference: policyReference.trim().slice(0, 100),
        incidentDate,
        damageDescription: damageDescription.trim().slice(0, 2500),
        photoUrls,
        additionalInfo: additionalInfo.trim().slice(0, 1500),
        status: 'Submitted',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      void fetch('/api/notify/email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'claim',
          referenceCode: claimCode,
          customerName: customerName.trim(),
          customerEmail: email.trim(),
          summary: `Vehicle: ${vehicleMakeModel} (${registrationNumber.toUpperCase()})\nInsurer: ${insuranceCompany} · Policy/Ref: ${policyReference}\nIncident Date: ${incidentDate}`,
        }),
      });

      setSubmittedClaimCode(claimCode);
    } catch (err) {
      setError('Unable to submit claim. Please review your details and try again.');
      handleFirestoreError(err, OperationType.CREATE, `claims/${claimId}`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#071D3B] text-white min-h-screen">
      <section className="py-16 lg:py-24 bg-[#06152B] border-b border-[#123B72]/70">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-10 space-y-5">
          <p className="text-xs uppercase tracking-[0.26em] text-[#D71920] font-semibold">
            INSURANCE CLAIM MANAGEMENT
          </p>
          <h1 className="font-garamond text-4xl sm:text-5xl lg:text-6xl text-white max-w-3xl">
            Insurance Collision Repair &amp; Claim Portal
          </h1>
          <p className="text-sm sm:text-base text-[#C8D0DA] max-w-2xl leading-relaxed">
            Submit your vehicle damage details and policy reference to initiate inspection, documentation, estimate preparation, and repair coordination.
          </p>

          <div className="bg-[#071D3B] border border-[#123B72] p-5 flex items-start gap-3 max-w-3xl">
            <AlertCircle className="w-5 h-5 text-[#D71920] shrink-0 mt-0.5" />
            <p className="text-xs sm:text-sm text-[#C8D0DA] leading-relaxed">
              Coverage Notice: Claim approval, authorized repair scope, and policy coverage depend exclusively on the relevant insurance provider and your individual policy terms.
            </p>
          </div>
        </div>
      </section>

      <section className="py-14 lg:py-20">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-10">
          {submittedClaimCode ? (
            <div className="bg-[#06152B] border border-[#123B72] p-10 text-center space-y-6 max-w-2xl mx-auto">
              <CheckCircle2 className="w-12 h-12 text-[#D71920] mx-auto" />
              <div className="space-y-2">
                <p className="text-xs uppercase tracking-[0.22em] text-[#C8D0DA]">
                  CLAIM LOGGED IN CRM
                </p>
                <h2 className="font-garamond text-4xl text-white">
                  Insurance Claim Submitted
                </h2>
                <p className="font-mono-data text-lg text-[#D71920] pt-1">
                  Claim Reference ID: {submittedClaimCode}
                </p>
              </div>
              <p className="text-sm text-[#C8D0DA]">
                Our bodywork assessment team has been notified. Track every milestone from inspection to delivery inside your customer portal.
              </p>
              <div className="flex flex-wrap justify-center gap-4">
                <button
                  type="button"
                  onClick={() => onNavigate('/my-account')}
                  className="bg-[#D71920] hover:bg-[#b5141a] text-white text-xs font-semibold uppercase tracking-[0.18em] px-7 py-3.5"
                >
                  Track Claim Status
                </button>
                <button
                  type="button"
                  onClick={() => setSubmittedClaimCode('')}
                  className="border border-[#123B72] hover:border-white text-white text-xs font-semibold uppercase tracking-[0.18em] px-7 py-3.5"
                >
                  Submit Another Claim
                </button>
              </div>
            </div>
          ) : !user || !user.emailVerified ? (
            <AuthGatePanel
              title="Sign In to Submit & Track Your Claim"
              subtitle="Sign in with Google or a verified email account so your insurance claim documents and live status remain protected under your private portal."
            />
          ) : (
            <form
              onSubmit={handleSubmit}
              className="bg-[#06152B] border border-[#123B72] p-7 sm:p-10 space-y-8"
            >
              <div className="flex items-center gap-3 pb-5 border-b border-[#123B72]/70">
                <FileText className="w-5 h-5 text-[#D71920]" />
                <h2 className="font-garamond text-3xl text-white">
                  Claim Documentation Form
                </h2>
              </div>

              {error && (
                <div className="border border-[#D71920] bg-[#D71920]/10 px-4 py-3 text-xs text-white">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <div>
                  <label className="block text-xs uppercase tracking-[0.14em] text-[#C8D0DA] mb-2">
                    Customer Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full bg-[#071D3B] border border-[#123B72] focus:border-white px-4 py-3 text-sm text-white outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-[0.14em] text-[#C8D0DA] mb-2">
                    Contact Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={contactNumber}
                    onChange={(e) => setContactNumber(e.target.value)}
                    className="w-full bg-[#071D3B] border border-[#123B72] focus:border-white px-4 py-3 text-sm text-white outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-[0.14em] text-[#C8D0DA] mb-2">
                    Email *
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-[#071D3B] border border-[#123B72] focus:border-white px-4 py-3 text-sm text-white outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs uppercase tracking-[0.14em] text-[#C8D0DA] mb-2">
                    Vehicle Make and Model *
                  </label>
                  <input
                    type="text"
                    required
                    value={vehicleMakeModel}
                    onChange={(e) => setVehicleMakeModel(e.target.value)}
                    placeholder="e.g., Audi A6 2023"
                    className="w-full bg-[#071D3B] border border-[#123B72] focus:border-white px-4 py-3 text-sm text-white outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-[0.14em] text-[#C8D0DA] mb-2">
                    Registration Number *
                  </label>
                  <input
                    type="text"
                    required
                    value={registrationNumber}
                    onChange={(e) => setRegistrationNumber(e.target.value)}
                    className="w-full bg-[#071D3B] border border-[#123B72] focus:border-white px-4 py-3 text-sm text-white uppercase outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <div>
                  <label className="block text-xs uppercase tracking-[0.14em] text-[#C8D0DA] mb-2">
                    Insurance Company *
                  </label>
                  <input
                    type="text"
                    required
                    value={insuranceCompany}
                    onChange={(e) => setInsuranceCompany(e.target.value)}
                    className="w-full bg-[#071D3B] border border-[#123B72] focus:border-white px-4 py-3 text-sm text-white outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-[0.14em] text-[#C8D0DA] mb-2">
                    Policy or Claim Reference *
                  </label>
                  <input
                    type="text"
                    required
                    value={policyReference}
                    onChange={(e) => setPolicyReference(e.target.value)}
                    className="w-full bg-[#071D3B] border border-[#123B72] focus:border-white px-4 py-3 text-sm text-white outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-[0.14em] text-[#C8D0DA] mb-2">
                    Incident Date *
                  </label>
                  <input
                    type="date"
                    required
                    max={new Date().toISOString().slice(0, 10)}
                    value={incidentDate}
                    onChange={(e) => setIncidentDate(e.target.value)}
                    className="w-full bg-[#071D3B] border border-[#123B72] focus:border-white px-4 py-3 text-sm text-white outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-[0.14em] text-[#C8D0DA] mb-2">
                  Damage Description *
                </label>
                <textarea
                  required
                  rows={4}
                  value={damageDescription}
                  onChange={(e) => setDamageDescription(e.target.value)}
                  placeholder="Describe affected panels, paint damage, or collision impact..."
                  className="w-full bg-[#071D3B] border border-[#123B72] focus:border-white px-4 py-3 text-sm text-white outline-none"
                />
              </div>

              <div>
                <label className="block text-xs uppercase tracking-[0.14em] text-[#C8D0DA] mb-2">
                  Vehicle Damage Photographs (Up to 6 photos)
                </label>
                <div className="space-y-3">
                  <label className="inline-flex items-center gap-2.5 border border-[#123B72] hover:border-white bg-[#071D3B] px-5 py-3 text-xs uppercase tracking-[0.14em] cursor-pointer">
                    <Upload className="w-4 h-4 text-[#D71920]" />
                    <span>{uploadingPhoto ? 'Uploading Photograph...' : 'Upload Damage Photo'}</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      disabled={uploadingPhoto || photoUrls.length >= 6}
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
                          <span>Damage Photo {idx + 1}</span>
                          <button
                            type="button"
                            onClick={() =>
                              setPhotoUrls((prev) => prev.filter((_, i) => i !== idx))
                            }
                            aria-label="Remove damage photo"
                          >
                            <X className="w-3.5 h-3.5 text-[#D71920]" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-[0.14em] text-[#C8D0DA] mb-2">
                  Additional Information
                </label>
                <textarea
                  rows={3}
                  value={additionalInfo}
                  onChange={(e) => setAdditionalInfo(e.target.value)}
                  placeholder="Tow status, surveyor details, or preferred inspection schedule..."
                  className="w-full bg-[#071D3B] border border-[#123B72] focus:border-white px-4 py-3 text-sm text-white outline-none"
                />
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  disabled={submitting}
                  className="bg-[#D71920] hover:bg-[#b5141a] disabled:opacity-50 text-white text-xs font-semibold uppercase tracking-[0.18em] px-8 py-4 transition-colors"
                >
                  {submitting ? 'Submitting Claim...' : 'Submit Insurance Claim'}
                </button>
              </div>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}
