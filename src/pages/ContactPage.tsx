import React, { useState } from 'react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { Clock, Mail, MapPin, MessageCircle, Phone, CheckCircle2 } from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';
import { db, handleFirestoreError } from '../lib/firebase';
import { WorkshopMap } from '../components/WorkshopMap';
import { OperationType } from '../types';

export function ContactPage() {
  const { siteContent } = useSiteData();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const cleanWhatsapp = siteContent.whatsappNumber.replace(/[^0-9]/g, '');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!name.trim() || !email.trim() || !message.trim()) {
      setError('Please complete your name, email address, and enquiry message.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }

    setSubmitting(true);
    const enquiryId = `enq_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    try {
      await setDoc(doc(db, 'enquiries', enquiryId), {
        name: name.trim().slice(0, 120),
        phone: phone.trim().slice(0, 32),
        email: email.trim().slice(0, 160),
        subject: (subject.trim() || 'Website Contact Enquiry').slice(0, 160),
        message: message.trim().slice(0, 2500),
        source: 'Contact Page',
        status: 'New',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      void fetch('/api/notify/email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'enquiry',
          customerName: name.trim(),
          customerEmail: email.trim(),
          subject: subject.trim() || 'Website Enquiry — DANGIZ AUTOBODY PVT LTD',
          summary: `Phone: ${phone.trim() || 'Not provided'}\nMessage: ${message.trim()}`,
        }),
      });

      setSubmitted(true);
      setName('');
      setPhone('');
      setEmail('');
      setSubject('');
      setMessage('');
    } catch (err) {
      setError('Unable to submit enquiry right now. Please try again.');
      handleFirestoreError(err, OperationType.CREATE, `enquiries/${enquiryId}`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#071D3B] text-white min-h-screen">
      <section className="py-16 lg:py-24 bg-[#06152B] border-b border-[#123B72]/70">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
          <p className="text-xs uppercase tracking-[0.26em] text-[#D71920] font-semibold mb-3">
            CONTACT &amp; LOCATION
          </p>
          <h1 className="font-garamond text-4xl sm:text-5xl lg:text-6xl text-white">
            Connect With DANGIZ AUTOBODY PVT LTD
          </h1>
          <p className="text-sm sm:text-base text-[#C8D0DA] max-w-2xl mt-4 leading-relaxed">
            Reach our detailing and bodywork specialists for service consultations, bespoke protection quotes, or workshop directions.
          </p>
        </div>
      </section>

      <section className="py-16 lg:py-24">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Contact Details + Map */}
          <div className="lg:col-span-6 space-y-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="bg-[#06152B] border border-[#123B72] p-6 space-y-2">
                <Phone className="w-5 h-5 text-[#D71920]" />
                <h2 className="font-garamond text-xl text-white">Telephone</h2>
                <p className="text-sm text-[#C8D0DA]">
                  {siteContent.businessPhone || 'Configurable via Admin CRM'}
                </p>
              </div>
              <div className="bg-[#06152B] border border-[#123B72] p-6 space-y-2">
                <Mail className="w-5 h-5 text-[#D71920]" />
                <h2 className="font-garamond text-xl text-white">Business Email</h2>
                <p className="text-sm text-[#C8D0DA] break-all">
                  {siteContent.businessEmail || 'Configurable via Admin CRM'}
                </p>
              </div>
              <div className="bg-[#06152B] border border-[#123B72] p-6 space-y-2">
                <MapPin className="w-5 h-5 text-[#D71920]" />
                <h2 className="font-garamond text-xl text-white">Workshop Address</h2>
                <p className="text-sm text-[#C8D0DA]">
                  {siteContent.workshopAddress || 'Configurable via Admin CRM'}
                </p>
              </div>
              <div className="bg-[#06152B] border border-[#123B72] p-6 space-y-2">
                <Clock className="w-5 h-5 text-[#D71920]" />
                <h2 className="font-garamond text-xl text-white">Working Hours</h2>
                <p className="text-sm text-[#C8D0DA]">
                  {siteContent.workingHours || 'Configurable via Admin CRM'}
                </p>
              </div>
            </div>

            {cleanWhatsapp ? (
              <a
                href={`https://wa.me/${cleanWhatsapp}?text=${encodeURIComponent(
                  'Hello DANGIZ AUTOBODY PVT LTD, I would like to enquire about your automotive services.'
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-3 bg-[#123B72] hover:bg-[#194c8f] border border-white/20 text-white text-xs font-semibold uppercase tracking-[0.18em] py-4 transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>WhatsApp Workshop Enquiry</span>
              </a>
            ) : (
              <div className="bg-[#06152B] border border-[#123B72] px-5 py-4 text-xs text-[#C8D0DA]">
                WhatsApp direct enquiry button activates automatically once a WhatsApp number is saved in Admin CRM &rarr; Website Content.
              </div>
            )}

            <WorkshopMap
              lat={siteContent.mapLat}
              lng={siteContent.mapLng}
              address={siteContent.workshopAddress}
            />
          </div>

          {/* Contact Enquiry Form */}
          <div className="lg:col-span-6 bg-[#06152B] border border-[#123B72] p-8 sm:p-10 self-start">
            <h2 className="font-garamond text-3xl text-white mb-2">Send an Enquiry</h2>
            <p className="text-sm text-[#C8D0DA] mb-8">
              Messages submitted here are logged directly into our CRM for prompt specialist follow-up.
            </p>

            {submitted ? (
              <div className="bg-[#071D3B] border border-[#123B72] p-8 text-center space-y-4">
                <CheckCircle2 className="w-10 h-10 text-[#D71920] mx-auto" />
                <h3 className="font-garamond text-2xl text-white">Enquiry Received</h3>
                <p className="text-sm text-[#C8D0DA]">
                  Thank you for contacting DANGIZ AUTOBODY PVT LTD. Your message has been recorded in our system.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="bg-[#D71920] text-white text-xs font-semibold uppercase tracking-[0.16em] px-6 py-3"
                >
                  Send Another Enquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                {error && (
                  <div className="border border-[#D71920] bg-[#D71920]/10 px-4 py-3 text-xs text-white">
                    {error}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-xs uppercase tracking-[0.14em] text-[#C8D0DA] mb-2">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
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
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-[0.14em] text-[#C8D0DA] mb-2">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-[#071D3B] border border-[#123B72] focus:border-white px-4 py-3 text-sm text-white outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-[0.14em] text-[#C8D0DA] mb-2">
                    Subject
                  </label>
                  <input
                    type="text"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Ceramic Coating, PPF, Bodywork..."
                    className="w-full bg-[#071D3B] border border-[#123B72] focus:border-white px-4 py-3 text-sm text-white outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-[0.14em] text-[#C8D0DA] mb-2">
                    Message *
                  </label>
                  <textarea
                    required
                    rows={5}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="w-full bg-[#071D3B] border border-[#123B72] focus:border-white px-4 py-3 text-sm text-white outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-[#D71920] hover:bg-[#b5141a] disabled:opacity-50 text-white text-xs font-semibold uppercase tracking-[0.18em] py-4 transition-colors"
                >
                  {submitting ? 'Submitting Enquiry...' : 'Submit Enquiry'}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
