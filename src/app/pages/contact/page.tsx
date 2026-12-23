'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  CheckCircle2,
  Clock,
  Facebook,
  Instagram,
  Linkedin,
  Mail,
  MapPin,
  Phone,
  Send,
  Twitter,
} from 'lucide-react';
import { DEFAULT_FOOTER } from '@/data/catalog';
import { useStore } from '@/context/StoreContext';
import { EnquiryAuthGate } from '@/components/EnquiryAuthGate';

const INQUIRY_TOPICS = [
  'General Question',
  'Custom Size / Bespoke Loom',
  'Room Styling & Sizing Advice',
  'Order & Shipping Support',
];

export default function ContactPage() {
  const { footerConfig: contactInfo, siteMedia, customer, customerLoaded } = useStore();
  const topicOptions =
    siteMedia.contactConfig?.topics && siteMedia.contactConfig.topics.length > 0
      ? siteMedia.contactConfig.topics
      : INQUIRY_TOPICS;
  const supportHours =
    siteMedia.contactConfig?.supportHours ||
    'Monday – Saturday, 9:30 AM – 7:00 PM IST (Replies within 24 hrs)';
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [topic, setTopic] = useState(topicOptions[0]);
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!customer) return;
    setName((prev) => prev || customer.name || '');
    setEmail((prev) => prev || customer.email || '');
    setPhone((prev) => prev || customer.phone || '');
  }, [customer]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    const composedMessage = `[Topic: ${topic}]\n${message.trim()}`;
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, phone, message: composedMessage }),
      });
      if (res.ok) {
        setSent(true);
      } else {
        const data = await res.json().catch(() => ({}));
        setError(data.error || 'Failed to send message. Please try again.');
      }
    } catch {
      setError('Network error while sending message. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="pb-12">
      {/* Compact Page Banner */}
      <div className="bg-geometric-pattern py-5 md:py-7 text-center">
        <div className="max-w-site mx-auto px-6">
          <p className="text-[11px] font-bold uppercase tracking-[1.8px] text-accent mb-1">
            Weave &amp; Sizing Concierge
          </p>
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-brandText">
            Contact Bhadohi Looms
          </h1>
          <p className="text-xs sm:text-sm text-brandMuted mt-1 max-w-lg mx-auto">
            Questions about room sizing, bespoke looms, or an existing order? Reach our specialists
            below.
          </p>
        </div>
      </div>
      <div className="fringe-divider" />

      <div className="max-w-site mx-auto px-6 py-8 md:py-10">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.35fr] gap-8 items-start">
          {/* Left Column — Atelier Details & Self-Service Shortcuts */}
          <div className="flex flex-col gap-5">
            <div className="bg-white border border-cardBorder p-6 flex flex-col gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[1.5px] text-accent mb-1">
                  Direct Concierge
                </p>
                <h2 className="text-xl sm:text-2xl font-bold text-brandText">
                  Visit or Message Our Atelier
                </h2>
              </div>

              <div className="flex flex-col gap-3.5 text-sm">
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded bg-accent/10 text-accent flex items-center justify-center shrink-0 mt-0.5">
                    <MapPin size={16} />
                  </div>
                  <div className="min-w-0">
                    <strong className="block text-brandText">Bhadohi Weaving Studio</strong>
                    <span className="text-xs text-brandMuted break-words">
                      {contactInfo.address || DEFAULT_FOOTER.address}
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded bg-accent/10 text-accent flex items-center justify-center shrink-0 mt-0.5">
                    <Phone size={16} />
                  </div>
                  <div className="min-w-0">
                    <strong className="block text-brandText">Phone &amp; WhatsApp</strong>
                    <a
                      href={`tel:${contactInfo.phone.replace(/\s+/g, '')}`}
                      className="text-xs text-accent hover:underline font-medium"
                    >
                      {contactInfo.phone}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded bg-accent/10 text-accent flex items-center justify-center shrink-0 mt-0.5">
                    <Mail size={16} />
                  </div>
                  <div className="min-w-0">
                    <strong className="block text-brandText">Email Support</strong>
                    <a
                      href={`mailto:${contactInfo.email}`}
                      className="text-xs text-accent hover:underline font-medium break-all"
                    >
                      {contactInfo.email}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded bg-accent/10 text-accent flex items-center justify-center shrink-0 mt-0.5">
                    <Clock size={16} />
                  </div>
                  <div className="min-w-0">
                    <strong className="block text-brandText">Support Hours</strong>
                    <span className="text-xs text-brandMuted">
                      {supportHours}
                    </span>
                  </div>
                </div>
              </div>

              <div className="border-t border-cardBorder pt-4 flex items-center justify-between gap-3 flex-wrap">
                <span className="text-xs font-semibold text-brandText">Follow Us</span>
                <div className="flex gap-2">
                  {[
                    { icon: <Linkedin size={14} />, label: 'LinkedIn', href: contactInfo.linkedin },
                    {
                      icon: <Instagram size={14} />,
                      label: 'Instagram',
                      href: contactInfo.instagram,
                    },
                    { icon: <Facebook size={14} />, label: 'Facebook', href: contactInfo.facebook },
                    { icon: <Twitter size={14} />, label: 'Twitter', href: contactInfo.twitter },
                  ].map((s) => (
                    <a
                      key={s.label}
                      href={s.href || `#${s.label.toLowerCase()}`}
                      aria-label={s.label}
                      className="w-8 h-8 border border-frameBorder bg-pageBg flex items-center justify-center transition-colors hover:bg-accent hover:border-accent hover:text-white"
                    >
                      {s.icon}
                    </a>
                  ))}
                </div>
              </div>
            </div>

            {/* Quick Helpful Links */}
            <div className="bg-cardBg border border-cardBorder p-5">
              <h3 className="text-sm font-bold uppercase tracking-wider text-brandText mb-3">
                Quick Self-Service
              </h3>
              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <Link
                  href="/track-order"
                  className="bg-white border border-cardBorder px-3 py-2 hover:border-accent hover:text-accent font-medium transition-colors"
                >
                  Track Your Order →
                </Link>
                <Link
                  href="/pages/size-guide"
                  className="bg-white border border-cardBorder px-3 py-2 hover:border-accent hover:text-accent font-medium transition-colors"
                >
                  Room Size Guide →
                </Link>
                <Link
                  href="/pages/shipping"
                  className="bg-white border border-cardBorder px-3 py-2 hover:border-accent hover:text-accent font-medium transition-colors"
                >
                  Shipping Policy →
                </Link>
                <Link
                  href="/pages/returns"
                  className="bg-white border border-cardBorder px-3 py-2 hover:border-accent hover:text-accent font-medium transition-colors"
                >
                  No-Return Policy →
                </Link>
                <Link
                  href="/pages/custom-carpets"
                  className="bg-white border border-cardBorder px-3 py-2 hover:border-accent hover:text-accent font-medium transition-colors"
                >
                  Custom Loom Studio →
                </Link>
                <Link
                  href="/pages/faqs"
                  className="bg-white border border-cardBorder px-3 py-2 hover:border-accent hover:text-accent font-medium transition-colors"
                >
                  FAQs &amp; Care →
                </Link>
              </div>
            </div>
          </div>

          {/* Right Column — Contact Inquiry Form */}
          <div>
            {!customerLoaded ? (
              <div className="bg-white border border-cardBorder p-8 text-center text-xs text-brandMuted">
                Checking account session...
              </div>
            ) : !customer ? (
              <EnquiryAuthGate
                redirectPath="/pages/contact"
                title="Sign In or Create an Account to Send an Enquiry"
                description="Sign in or create a quick account before messaging our specialists so we can save your email and phone details and let you track enquiry status in your account."
              />
            ) : sent ? (
              <div className="bg-white border border-cardBorder p-5 sm:p-10 text-center flex flex-col items-center gap-3 shadow-sm">
                <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center">
                  <CheckCircle2 size={26} />
                </div>
                <h2 className="text-2xl font-bold text-brandText">Message Received</h2>
                <p className="text-sm text-brandMuted max-w-md">
                  Thank you, <strong className="text-brandText">{name}</strong>. Your inquiry under{' '}
                  <span className="font-semibold text-accent">{topic}</span> has been saved with your
                  contact email ({email}) &amp; phone ({phone}).
                </p>
                <div className="flex flex-wrap justify-center gap-3 pt-2">
                  <Link href="/account" className="btn-outline py-2 px-5 text-xs">
                    Track in My Account
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setSent(false);
                      setMessage('');
                    }}
                    className="btn-outline py-2 px-5 text-xs"
                  >
                    Send Another Message
                  </button>
                  <Link href="/collections/all" className="btn-primary py-2 px-5 text-xs">
                    Continue Browsing
                  </Link>
                </div>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                className="bg-white border border-cardBorder p-6 md:p-7 flex flex-col gap-4 shadow-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h2 className="text-xl sm:text-2xl font-bold text-brandText">
                      Send Us a Message
                    </h2>
                    <p className="text-xs text-brandMuted mt-0.5">
                      Signed in as <strong className="text-brandText">{customer.email}</strong> &bull;{' '}
                      <Link href="/account" className="text-accent underline">
                        View past enquiries
                      </Link>
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-brandText mb-1">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Your Name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full p-2.5 border border-frameBorder text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-brandText mb-1">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="you@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full p-2.5 border border-frameBorder text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-brandText mb-1">
                      Phone / WhatsApp Number *
                    </label>
                    <input
                      type="tel"
                      required
                      placeholder="+91 98765 43210"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full p-2.5 border border-frameBorder text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-brandText mb-1">
                      Inquiry Topic
                    </label>
                    <select
                      value={topic}
                      onChange={(e) => setTopic(e.target.value)}
                      className="w-full p-2.5 border border-frameBorder text-sm bg-white"
                    >
                      {topicOptions.map((item) => (
                        <option key={item} value={item}>
                          {item}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-brandText mb-1">
                    Message *
                  </label>
                  <textarea
                    rows={5}
                    required
                    maxLength={1900}
                    placeholder="Tell us about your room dimensions, preferred weave/color, or custom carpet inquiry..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="w-full p-2.5 border border-frameBorder text-sm"
                  />
                </div>

                {error && (
                  <p className="text-xs text-red-700 bg-red-50 border border-red-200 p-2.5">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-primary self-start py-2.5 px-7 text-xs sm:text-sm"
                >
                  <Send size={14} />
                  {submitting ? 'Sending...' : 'Send Message'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
