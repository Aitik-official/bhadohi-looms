'use client';

import React, { Suspense, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  Heart,
  MapPin,
  Scissors,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import { useStore } from '@/context/StoreContext';

const ACCOUNT_BENEFITS = [
  {
    icon: Truck,
    title: 'Real-Time Shipment & Loom Updates',
    desc: 'Receive dispatch updates from Bhadohi looms straight to your account dashboard.',
  },
  {
    icon: Heart,
    title: 'Save & Compare Your Favorite Carpets',
    desc: 'Keep curated weaves in your wishlist across visits and devices.',
  },
  {
    icon: MapPin,
    title: 'Faster Express Checkout',
    desc: 'Store default home or studio addresses and optional trade GST details.',
  },
  {
    icon: Scissors,
    title: 'Track Custom Dimension Requests',
    desc: 'View submitted bespoke carpet quotes and communicate with our weaving team.',
  },
];

function SignupInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTarget = searchParams.get('redirect') || '';
  const { refreshCustomer } = useStore();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, phone, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not create account');
        return;
      }
      await refreshCustomer();
      router.push(redirectTarget || '/account');
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const loginHref = redirectTarget
    ? `/login?redirect=${encodeURIComponent(redirectTarget)}`
    : '/login';

  return (
    <div className="pb-16">
      <div className="bg-geometric-pattern py-7 md:py-9 text-center">
        <div className="max-w-site mx-auto px-4 sm:px-6">
          <span className="inline-block text-[11px] uppercase tracking-[0.2em] text-accent font-bold mb-1">
            Bhadohi Looms • Collector Registration
          </span>
          <h1 className="text-3xl sm:text-4xl font-bold text-brandText">Create Account</h1>
          <p className="text-xs sm:text-sm text-brandMuted mt-1.5 max-w-md mx-auto">
            Set up your personal Bhadohi Looms profile in seconds for saved wishlists and express
            checkout.
          </p>
        </div>
      </div>
      <div className="fringe-divider" />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-8 md:pt-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-6 bg-white border border-cardBorder rounded-[4px] p-6 sm:p-7 flex flex-col justify-between gap-4 shadow-sm"
          >
            <div className="space-y-3.5">
              <div className="border-b border-cardBorder pb-3">
                <h2 className="text-xl font-bold text-brandText">Your Details</h2>
                <p className="text-xs text-brandMuted mt-0.5">
                  Enjoy promo code <strong className="text-accent">WELCOME10</strong> (10% off your
                  first order).
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold text-brandText mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Aarav Sharma"
                  className="w-full p-2.5 border border-frameBorder text-sm rounded-[3px]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-brandText mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full p-2.5 border border-frameBorder text-sm rounded-[3px]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-brandText mb-1">
                  Phone Number (Delivery &amp; WhatsApp Updates)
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
                  Password (min 6 characters)
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Create a secure password"
                    className="w-full p-2.5 pr-10 border border-frameBorder text-sm rounded-[3px]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-brandMuted hover:text-brandText"
                  >
                    {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>

              {error && (
                <p className="text-xs text-red-700 bg-red-50 border border-red-200 p-2.5 rounded-[3px]">
                  {error}
                </p>
              )}
            </div>

            <div className="space-y-3 pt-2">
              <button type="submit" disabled={loading} className="btn-primary w-full py-3 text-xs">
                {loading ? 'Creating Account...' : 'Create My Account'}
              </button>
              <p className="text-xs text-center text-brandMuted">
                Already registered?{' '}
                <Link href={loginHref} className="text-accent font-semibold underline">
                  Sign In
                </Link>
              </p>
            </div>
          </form>

          {/* Right Benefits Panel */}
          <div className="lg:col-span-6 bg-cardBg border border-cardBorder rounded-[4px] p-6 sm:p-7 flex flex-col justify-between space-y-5">
            <div>
              <span className="text-[11px] uppercase tracking-[0.18em] text-accent font-bold">
                Member Benefits
              </span>
              <h2 className="text-xl sm:text-2xl font-bold text-brandText mt-1">
                Everything You Unlock
              </h2>
              <div className="space-y-3.5 mt-4">
                {ACCOUNT_BENEFITS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div key={item.title} className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-[3px] bg-headerBg text-gold flex items-center justify-center shrink-0 mt-0.5">
                        <Icon size={15} />
                      </div>
                      <div>
                        <strong className="block text-xs sm:text-sm text-brandText">
                          {item.title}
                        </strong>
                        <p className="text-xs text-brandMuted leading-relaxed">{item.desc}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="border-t border-frameBorder/60 pt-4 space-y-2 text-xs text-brandMuted">
              <p className="flex items-center gap-1.5 text-brandText font-medium">
                <ShieldCheck size={14} className="text-accent shrink-0" />
                Protected under our Privacy Policy — zero spam, encrypted sign-in.
              </p>
              <p className="flex items-center gap-1.5">
                <CheckCircle2 size={14} className="text-accent shrink-0" />
                Use <strong className="text-accent">WELCOME10</strong> at checkout for 10% off.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function SignupPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-site mx-auto px-6 py-16 text-center text-brandMuted">
          Loading registration...
        </div>
      }
    >
      <SignupInner />
    </Suspense>
  );
}
