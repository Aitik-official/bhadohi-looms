'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  Bell,
  Building2,
  CheckCircle2,
  Download,
  Eye,
  EyeOff,
  KeyRound,
  Mail,
  ShieldAlert,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { CustomerPreferences, CustomerUser, useStore } from '@/context/StoreContext';

const STYLE_PREFERENCES = [
  '',
  'Traditional Persian & Heritage',
  'Modern & Architectural',
  'Minimalist Neutral Wool',
  'Abstract & Hand-Carved Silk',
  'Handloom & Organic Jute',
];

interface Props {
  customer: CustomerUser;
  ordersCount: number;
  customCount: number;
  wishlistCount: number;
  ordersRaw: unknown[];
  customRaw: unknown[];
  onRefreshCustomer: () => Promise<void>;
  onAccountDeleted: () => Promise<void>;
}

function getPasswordStrength(pw: string): { label: string; color: string; pct: number } {
  if (!pw) return { label: '', color: 'bg-cardBorder', pct: 0 };
  let score = 0;
  if (pw.length >= 6) score += 1;
  if (pw.length >= 10) score += 1;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score += 1;
  if (/\d/.test(pw)) score += 1;
  if (/[^A-Za-z0-9]/.test(pw)) score += 1;

  if (score <= 2) return { label: 'Fair', color: 'bg-amber-500', pct: 40 };
  if (score <= 3) return { label: 'Good', color: 'bg-sky-600', pct: 70 };
  return { label: 'Strong', color: 'bg-emerald-600', pct: 100 };
}

export const AccountProfilePanel: React.FC<Props> = ({
  customer,
  ordersCount,
  customCount,
  wishlistCount,
  ordersRaw,
  customRaw,
  onRefreshCustomer,
  onAccountDeleted,
}) => {
  const { currencies, setCurrency } = useStore();

  // Identity & Trade state
  const [name, setName] = useState(customer.name || '');
  const [phone, setPhone] = useState(customer.phone || '');
  const [alternatePhone, setAlternatePhone] = useState(customer.alternatePhone || '');
  const [companyName, setCompanyName] = useState(customer.companyName || '');
  const [gstin, setGstin] = useState(customer.gstin || '');
  const [preferredRoomStyle, setPreferredRoomStyle] = useState(customer.preferredRoomStyle || '');
  const [preferredCurrency, setPreferredCurrency] = useState(customer.preferredCurrency || 'INR');
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Email change state
  const [emailEditOpen, setEmailEditOpen] = useState(false);
  const [newEmail, setNewEmail] = useState(customer.email || '');
  const [emailPassword, setEmailPassword] = useState('');
  const [savingEmail, setSavingEmail] = useState(false);
  const [emailMsg, setEmailMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Notification & Channel Preferences state
  const [preferredContact, setPreferredContact] = useState<'whatsapp' | 'email' | 'phone'>(
    customer.preferredContact || 'whatsapp'
  );
  const [prefs, setPrefs] = useState<CustomerPreferences>({
    orderUpdatesSms: customer.preferences?.orderUpdatesSms ?? true,
    orderUpdatesWhatsapp: customer.preferences?.orderUpdatesWhatsapp ?? true,
    newsletter: customer.preferences?.newsletter ?? false,
    customLoomAlerts: customer.preferences?.customLoomAlerts ?? true,
  });
  const [savingPrefs, setSavingPrefs] = useState(false);
  const [prefsMsg, setPrefsMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Password Change state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [savingPw, setSavingPw] = useState(false);
  const [pwMsg, setPwMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Account Deletion state
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deletePassword, setDeletePassword] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [deleteErr, setDeleteErr] = useState<string | null>(null);

  useEffect(() => {
    setName(customer.name || '');
    setPhone(customer.phone || '');
    setAlternatePhone(customer.alternatePhone || '');
    setCompanyName(customer.companyName || '');
    setGstin(customer.gstin || '');
    setPreferredRoomStyle(customer.preferredRoomStyle || '');
    setPreferredCurrency(customer.preferredCurrency || 'INR');
    setNewEmail(customer.email || '');
    setPreferredContact(customer.preferredContact || 'whatsapp');
    setPrefs({
      orderUpdatesSms: customer.preferences?.orderUpdatesSms ?? true,
      orderUpdatesWhatsapp: customer.preferences?.orderUpdatesWhatsapp ?? true,
      newsletter: customer.preferences?.newsletter ?? false,
      customLoomAlerts: customer.preferences?.customLoomAlerts ?? true,
    });
  }, [customer]);

  const completionScore = useMemo(() => {
    let filled = 0;
    const checks = [
      Boolean(customer.name?.trim()),
      Boolean(customer.email?.trim()),
      Boolean(customer.phone?.trim()),
      (customer.addresses || []).length > 0,
      Boolean(customer.preferredRoomStyle?.trim()),
      Boolean(customer.alternatePhone?.trim() || customer.companyName?.trim()),
    ];
    for (const c of checks) if (c) filled += 1;
    return Math.round((filled / checks.length) * 100);
  }, [customer]);

  const pwStrength = getPasswordStrength(newPassword);

  const handleSaveIdentity = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileMsg(null);
    setSavingProfile(true);
    try {
      const res = await fetch('/api/auth/me', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          phone,
          alternatePhone,
          companyName,
          gstin,
          preferredRoomStyle,
          preferredCurrency,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        if (preferredCurrency) setCurrency(preferredCurrency);
        await onRefreshCustomer();
        setProfileMsg({ type: 'ok', text: 'Profile & trade details updated.' });
      } else {
        setProfileMsg({ type: 'err', text: data.error || 'Could not save profile changes.' });
      }
    } finally {
      setSavingProfile(false);
    }
  };

  const handleSaveEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    setEmailMsg(null);
    setSavingEmail(true);
    try {
      const res = await fetch('/api/auth/me', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: newEmail, currentPassword: emailPassword }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        await onRefreshCustomer();
        setEmailPassword('');
        setEmailEditOpen(false);
        setEmailMsg({ type: 'ok', text: 'Account email updated.' });
      } else {
        setEmailMsg({ type: 'err', text: data.error || 'Failed to update email.' });
      }
    } finally {
      setSavingEmail(false);
    }
  };

  const handleSavePreferences = async (e: React.FormEvent) => {
    e.preventDefault();
    setPrefsMsg(null);
    setSavingPrefs(true);
    try {
      const res = await fetch('/api/auth/me', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          preferredContact,
          preferences: prefs,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        await onRefreshCustomer();
        setPrefsMsg({ type: 'ok', text: 'Communication preferences saved.' });
      } else {
        setPrefsMsg({ type: 'err', text: data.error || 'Could not save preferences.' });
      }
    } finally {
      setSavingPrefs(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwMsg(null);
    if (newPassword !== confirmPassword) {
      setPwMsg({ type: 'err', text: 'New password and confirmation do not match.' });
      return;
    }
    if (newPassword.length < 6) {
      setPwMsg({ type: 'err', text: 'New password must be at least 6 characters.' });
      return;
    }
    setSavingPw(true);
    try {
      const res = await fetch('/api/auth/me', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'change-password',
          currentPassword,
          newPassword,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
        setPwMsg({ type: 'ok', text: data.message || 'Password updated successfully.' });
      } else {
        setPwMsg({ type: 'err', text: data.error || 'Failed to update password.' });
      }
    } finally {
      setSavingPw(false);
    }
  };

  const handleExportData = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      account: {
        id: customer.id,
        name: customer.name,
        email: customer.email,
        phone: customer.phone,
        alternatePhone: customer.alternatePhone,
        companyName: customer.companyName,
        gstin: customer.gstin,
        preferredContact: customer.preferredContact,
        preferredRoomStyle: customer.preferredRoomStyle,
        preferredCurrency: customer.preferredCurrency,
        preferences: customer.preferences,
        addresses: customer.addresses,
      },
      orders: ordersRaw,
      customLoomQuotes: customRaw,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bhadohi-looms-account-${customer.id.slice(-6)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDeleteAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    setDeleteErr(null);
    setDeleting(true);
    try {
      const res = await fetch('/api/auth/me', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: deletePassword }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        await onAccountDeleted();
      } else {
        setDeleteErr(data.error || 'Could not delete account.');
      }
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* LEFT 8 COLS: Forms */}
      <div className="lg:col-span-8 space-y-6">
        {/* 1. Personal & Trade Identity */}
        <form
          onSubmit={handleSaveIdentity}
          className="bg-white border border-cardBorder rounded-[4px] p-5 sm:p-6 space-y-4 shadow-sm"
        >
          <div className="flex items-start justify-between gap-3 border-b border-cardBorder pb-3">
            <div>
              <h2 className="text-lg font-bold text-brandText">Personal &amp; Trade Identity</h2>
              <p className="text-xs text-brandMuted">
                Manage contact numbers, aesthetic preferences, and optional trade invoicing details.
              </p>
            </div>
            <Building2 size={18} className="text-accent shrink-0" />
          </div>

          {/* Account Email Row + Expandable Change */}
          <div className="bg-pageBg border border-cardBorder rounded-[3px] p-3.5 space-y-2">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div>
                <span className="block text-[11px] font-bold uppercase tracking-wider text-brandMuted">
                  Primary Account Email
                </span>
                <span className="text-sm font-semibold text-brandText inline-flex items-center gap-1.5 mt-0.5 break-all">
                  <Mail size={13} className="text-accent shrink-0" /> {customer.email}
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setEmailEditOpen((v) => !v);
                  setEmailMsg(null);
                }}
                className="text-xs font-semibold text-accent hover:underline"
              >
                {emailEditOpen ? 'Cancel' : 'Change Email'}
              </button>
            </div>

            {emailMsg && !emailEditOpen && (
              <p
                className={`text-xs ${
                  emailMsg.type === 'ok' ? 'text-emerald-700 font-semibold' : 'text-red-700'
                }`}
              >
                {emailMsg.text}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-bold text-brandText mb-1">Full Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your Full Name"
                className="w-full p-2.5 border border-frameBorder text-sm rounded-[3px]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-brandText mb-1">
                Primary Phone (WhatsApp / Delivery)
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98765 43210"
                className="w-full p-2.5 border border-frameBorder text-sm rounded-[3px]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-brandText mb-1">
                Alternate / Secondary Phone (Optional)
              </label>
              <input
                type="tel"
                value={alternatePhone}
                onChange={(e) => setAlternatePhone(e.target.value)}
                placeholder="Family member or concierge number"
                className="w-full p-2.5 border border-frameBorder text-sm rounded-[3px]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-brandText mb-1">
                Preferred Carpet Aesthetic
              </label>
              <select
                value={preferredRoomStyle}
                onChange={(e) => setPreferredRoomStyle(e.target.value)}
                className="w-full p-2.5 border border-frameBorder text-sm rounded-[3px] bg-white"
              >
                {STYLE_PREFERENCES.map((st) => (
                  <option key={st || 'none'} value={st}>
                    {st || 'Select preferred style (optional)'}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-brandText mb-1">
                Studio / Company Name (Optional)
              </label>
              <input
                type="text"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="Interior studio or residence name"
                className="w-full p-2.5 border border-frameBorder text-sm rounded-[3px]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-brandText mb-1">
                GSTIN / Trade Tax ID (Optional)
              </label>
              <input
                type="text"
                value={gstin}
                onChange={(e) => setGstin(e.target.value.toUpperCase())}
                placeholder="e.g. 09AABCU9603R1ZM"
                className="w-full p-2.5 border border-frameBorder text-sm rounded-[3px] font-mono uppercase placeholder:normal-case placeholder:font-sans"
              />
            </div>
          </div>

          <div className="sm:w-1/2">
            <label className="block text-xs font-bold text-brandText mb-1">
              Preferred Display Currency
            </label>
            <select
              value={preferredCurrency}
              onChange={(e) => setPreferredCurrency(e.target.value)}
              className="w-full p-2.5 border border-frameBorder text-sm rounded-[3px] bg-white"
            >
              {currencies.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.label} ({c.code})
                </option>
              ))}
            </select>
          </div>

          {profileMsg && (
            <p
              className={`text-xs px-3 py-2 rounded-[3px] border flex items-center gap-1.5 ${
                profileMsg.type === 'ok'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-red-50 border-red-200 text-red-700'
              }`}
            >
              {profileMsg.type === 'ok' && <CheckCircle2 size={14} />}
              {profileMsg.text}
            </p>
          )}

          <button type="submit" disabled={savingProfile} className="btn-primary text-xs px-6 py-2.5">
            {savingProfile ? 'Saving Changes...' : 'Save Profile Details'}
          </button>
        </form>

        {/* Inline Verified Email Change Form */}
        {emailEditOpen && (
          <form
            onSubmit={handleSaveEmail}
            className="bg-white border border-accent/40 rounded-[4px] p-5 space-y-3.5 shadow-sm"
          >
            <h3 className="text-base font-bold text-brandText">Update Account Email</h3>
            <p className="text-xs text-brandMuted">
              For security, confirm your current password to switch your login &amp; receipt email.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-brandText mb-1">New Email Address</label>
                <input
                  type="email"
                  required
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  className="w-full p-2.5 border border-frameBorder text-sm rounded-[3px]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-brandText mb-1">
                  Current Password
                </label>
                <input
                  type="password"
                  required
                  value={emailPassword}
                  onChange={(e) => setEmailPassword(e.target.value)}
                  placeholder="Enter current password"
                  className="w-full p-2.5 border border-frameBorder text-sm rounded-[3px]"
                />
              </div>
            </div>
            {emailMsg && (
              <p
                className={`text-xs ${
                  emailMsg.type === 'ok' ? 'text-emerald-700' : 'text-red-700'
                }`}
              >
                {emailMsg.text}
              </p>
            )}
            <div className="flex flex-wrap gap-2">
              <button type="submit" disabled={savingEmail} className="btn-dark text-xs px-5 py-2">
                {savingEmail ? 'Updating...' : 'Confirm Email Change'}
              </button>
              <button
                type="button"
                onClick={() => setEmailEditOpen(false)}
                className="btn-outline text-xs px-4 py-2"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {/* 2. Communication & Alert Preferences */}
        <form
          onSubmit={handleSavePreferences}
          className="bg-white border border-cardBorder rounded-[4px] p-5 sm:p-6 space-y-4 shadow-sm"
        >
          <div className="flex items-start justify-between gap-3 border-b border-cardBorder pb-3">
            <div>
              <h2 className="text-lg font-bold text-brandText">
                Communication &amp; Alert Preferences
              </h2>
              <p className="text-xs text-brandMuted">
                Choose how our weavers and courier partners update you on orders and CAD proofs.
              </p>
            </div>
            <Bell size={18} className="text-accent shrink-0" />
          </div>

          <div>
            <label className="block text-xs font-bold text-brandMuted uppercase tracking-wider mb-2">
              Preferred Concierge Contact Channel
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {[
                { id: 'whatsapp' as const, label: 'WhatsApp' },
                { id: 'phone' as const, label: 'Phone Call' },
                { id: 'email' as const, label: 'Email' },
              ].map((ch) => (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => setPreferredContact(ch.id)}
                  className={`py-2 px-3 rounded-[3px] border text-xs font-semibold transition-colors ${
                    preferredContact === ch.id
                      ? 'bg-headerBg text-white border-headerBg'
                      : 'bg-pageBg text-brandText border-cardBorder hover:border-frameBorder'
                  }`}
                >
                  {ch.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2.5 pt-1">
            {[
              {
                key: 'orderUpdatesWhatsapp' as const,
                title: 'WhatsApp Shipment & Loom Photo Previews',
                desc: 'Receive dispatch tracking links and optional quality-check carpet photos.',
              },
              {
                key: 'orderUpdatesSms' as const,
                title: 'SMS Delivery & Courier Alerts',
                desc: 'Important out-for-delivery PINs and courier scheduling alerts.',
              },
              {
                key: 'customLoomAlerts' as const,
                title: 'Custom Carpet CAD Mockup Notifications',
                desc: 'Instant alerts when studio designers upload scaled bespoke loom quotes.',
              },
              {
                key: 'newsletter' as const,
                title: 'Atelier Journal & Seasonal Releases',
                desc: 'Curated weaving stories, care guides, and private collector previews.',
              },
            ].map((item) => (
              <label
                key={item.key}
                className="flex items-start justify-between gap-4 p-3 bg-pageBg/70 border border-cardBorder rounded-[3px] cursor-pointer"
              >
                <div>
                  <span className="block text-xs font-bold text-brandText">{item.title}</span>
                  <span className="block text-[11px] text-brandMuted mt-0.5">{item.desc}</span>
                </div>
                <input
                  type="checkbox"
                  checked={prefs[item.key]}
                  onChange={(e) => setPrefs((p) => ({ ...p, [item.key]: e.target.checked }))}
                  className="mt-1 h-4 w-4 accent-[#800D18] shrink-0"
                />
              </label>
            ))}
          </div>

          {prefsMsg && (
            <p
              className={`text-xs px-3 py-2 rounded-[3px] border ${
                prefsMsg.type === 'ok'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-red-50 border-red-200 text-red-700'
              }`}
            >
              {prefsMsg.text}
            </p>
          )}

          <button type="submit" disabled={savingPrefs} className="btn-dark text-xs px-6 py-2.5">
            {savingPrefs ? 'Saving Preferences...' : 'Save Communication Preferences'}
          </button>
        </form>

        {/* 3. Password & Security */}
        <form
          onSubmit={handleChangePassword}
          className="bg-white border border-cardBorder rounded-[4px] p-5 sm:p-6 space-y-4 shadow-sm"
        >
          <div className="flex items-start justify-between gap-3 border-b border-cardBorder pb-3">
            <div>
              <h2 className="text-lg font-bold text-brandText">Password &amp; Account Security</h2>
              <p className="text-xs text-brandMuted">
                Update your sign-in password periodically to keep saved addresses and orders safe.
              </p>
            </div>
            <KeyRound size={18} className="text-accent shrink-0" />
          </div>

          <div>
            <label className="block text-xs font-bold text-brandText mb-1">Current Password</label>
            <div className="relative">
              <input
                type={showPw ? 'text' : 'password'}
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Enter your existing password"
                className="w-full p-2.5 pr-10 border border-frameBorder text-sm rounded-[3px]"
              />
              <button
                type="button"
                aria-label={showPw ? 'Hide passwords' : 'Show passwords'}
                onClick={() => setShowPw((v) => !v)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-brandMuted hover:text-brandText"
              >
                {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-bold text-brandText mb-1">New Password</label>
              <input
                type={showPw ? 'text' : 'password'}
                required
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Min 6 characters"
                className="w-full p-2.5 border border-frameBorder text-sm rounded-[3px]"
              />
              {newPassword && (
                <div className="mt-1.5 space-y-1">
                  <div className="h-1.5 w-full bg-pageBg rounded-full overflow-hidden">
                    <div
                      className={`h-full transition-all ${pwStrength.color}`}
                      style={{ width: `${pwStrength.pct}%` }}
                    />
                  </div>
                  <span className="text-[11px] text-brandMuted">
                    Strength: <strong className="text-brandText">{pwStrength.label}</strong>
                  </span>
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-brandText mb-1">
                Confirm New Password
              </label>
              <input
                type={showPw ? 'text' : 'password'}
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter new password"
                className="w-full p-2.5 border border-frameBorder text-sm rounded-[3px]"
              />
            </div>
          </div>

          {pwMsg && (
            <p
              className={`text-xs px-3 py-2 rounded-[3px] border ${
                pwMsg.type === 'ok'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-red-50 border-red-200 text-red-700'
              }`}
            >
              {pwMsg.text}
            </p>
          )}

          <button type="submit" disabled={savingPw} className="btn-dark text-xs px-6 py-2.5">
            {savingPw ? 'Updating Password...' : 'Update Password'}
          </button>
        </form>
      </div>

      {/* RIGHT 4 COLS: Profile Strength, Summary, Export & Danger Zone */}
      <div className="lg:col-span-4 space-y-5">
        {/* Profile Completion Card */}
        <div className="bg-white border border-cardBorder rounded-[4px] p-5 space-y-3 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-accent inline-flex items-center gap-1.5">
              <Sparkles size={13} /> Profile Strength
            </span>
            <strong className="text-sm font-bold text-brandText">{completionScore}%</strong>
          </div>
          <div className="h-2 w-full bg-pageBg border border-cardBorder rounded-full overflow-hidden">
            <div
              className="h-full bg-accent transition-all duration-300"
              style={{ width: `${completionScore}%` }}
            />
          </div>
          <p className="text-[11px] text-brandMuted leading-relaxed">
            {completionScore === 100
              ? 'Your collector profile is complete for instant checkout and custom loom concierge updates.'
              : 'Complete your contact phone, saved address, and carpet style preference for personalized consultations.'}
          </p>
        </div>

        {/* Account Summary */}
        <div className="bg-cardBg border border-cardBorder rounded-[4px] p-5 space-y-2.5 text-xs">
          <h3 className="text-base font-bold text-brandText">Account Summary</h3>
          <div className="flex justify-between py-2 border-b border-cardBorder">
            <span className="text-brandMuted">Member ID</span>
            <span className="font-mono font-bold text-brandText">
              {customer.id.slice(-8).toUpperCase()}
            </span>
          </div>
          {customer.createdAt && (
            <div className="flex justify-between py-2 border-b border-cardBorder">
              <span className="text-brandMuted">Member Since</span>
              <strong className="text-brandText">
                {new Date(customer.createdAt).toLocaleDateString('en-IN', {
                  month: 'short',
                  year: 'numeric',
                })}
              </strong>
            </div>
          )}
          <div className="flex justify-between py-2 border-b border-cardBorder">
            <span className="text-brandMuted">Completed / Active Orders</span>
            <strong className="text-brandText">{ordersCount}</strong>
          </div>
          <div className="flex justify-between py-2 border-b border-cardBorder">
            <span className="text-brandMuted">Custom Loom Quotes</span>
            <strong className="text-brandText">{customCount}</strong>
          </div>
          <div className="flex justify-between py-2">
            <span className="text-brandMuted">Saved Wishlist Carpets</span>
            <Link href="/pages/wishlist" className="font-bold text-accent hover:underline">
              {wishlistCount} items &rarr;
            </Link>
          </div>
        </div>

        {/* Data Export */}
        <div className="bg-white border border-cardBorder rounded-[4px] p-5 space-y-2.5 shadow-sm">
          <h3 className="text-sm font-bold text-brandText">Your Account Data</h3>
          <p className="text-[11px] text-brandMuted leading-relaxed">
            Download a JSON copy of your profile details, saved delivery addresses, orders, and
            custom carpet quotes.
          </p>
          <button
            type="button"
            onClick={handleExportData}
            className="btn-outline w-full text-xs py-2"
          >
            <Download size={13} /> Download Data (.json)
          </button>
        </div>

        {/* Danger Zone */}
        <div className="bg-white border border-red-200 rounded-[4px] p-5 space-y-3 shadow-sm">
          <div className="flex items-center gap-2 text-red-700">
            <ShieldAlert size={16} />
            <h3 className="text-sm font-bold">Danger Zone</h3>
          </div>
          <p className="text-[11px] text-brandMuted leading-relaxed">
            Permanently delete your account login, saved addresses, and wishlist preferences.
          </p>

          {!deleteOpen ? (
            <button
              type="button"
              onClick={() => {
                setDeleteOpen(true);
                setDeleteErr(null);
              }}
              className="w-full py-2 px-3 border border-red-300 text-red-700 hover:bg-red-50 text-xs font-semibold rounded-[3px] inline-flex items-center justify-center gap-1.5 transition-colors"
            >
              <Trash2 size={13} /> Delete My Account
            </button>
          ) : (
            <form onSubmit={handleDeleteAccount} className="space-y-2.5 pt-1 border-t border-red-100">
              <p className="text-[11px] text-red-700 font-semibold flex items-start gap-1.5">
                <AlertTriangle size={13} className="shrink-0 mt-0.5" />
                This action is permanent. Enter your password to confirm.
              </p>
              <input
                type="password"
                required
                placeholder="Confirm password"
                value={deletePassword}
                onChange={(e) => setDeletePassword(e.target.value)}
                className="w-full p-2 border border-red-300 text-xs rounded-[3px]"
              />
              {deleteErr && <p className="text-[11px] text-red-700">{deleteErr}</p>}
              <div className="flex flex-wrap gap-2">
                <button
                  type="submit"
                  disabled={deleting}
                  className="flex-1 bg-red-700 hover:bg-red-800 text-white py-2 px-3 text-xs font-semibold rounded-[3px]"
                >
                  {deleting ? 'Deleting...' : 'Confirm Delete'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDeleteOpen(false);
                    setDeletePassword('');
                  }}
                  className="px-3 py-2 border border-frameBorder text-xs rounded-[3px]"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
