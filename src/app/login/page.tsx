'use client';

import React, { Suspense, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  Heart,
  HelpCircle,
  Lock,
  MapPin,
  Scissors,
  Truck,
} from 'lucide-react';
import { useStore } from '@/context/StoreContext';

const ACCOUNT_BENEFITS = [
  {
    icon: Truck,
    title: 'Live Order & Dispatch Tracking',
    desc: 'Follow your carpet from Bhadohi quality inspection straight to delivery.',
  },
  {
    icon: Heart,
    title: 'Cross-Device Wishlist Sync',
    desc: 'Save your favorite hand-knotted & tufted designs and compare room dimensions.',
  },
  {
    icon: MapPin,
    title: 'One-Click Saved Addresses',
    desc: 'Store home, office, and studio delivery addresses for faster checkout.',
  },
  {
    icon: Scissors,
    title: 'Custom Loom Quotes & Trade GST',
    desc: 'Track bespoke size inquiries and save GSTIN details for trade invoicing.',
  },
];

function LoginInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTarget = searchParams.get('redirect') || '';
  const { refreshCustomer } = useStore();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [forgotOpen, setForgotOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Invalid email or password');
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

  const signupHref = redirectTarget
    ? `/signup?redirect=${encodeURIComponent(redirectTarget)}`
    : '/signup';

  return (
    <div className="pb-16">
      <div className="bg-geometric-pattern py-7 md:py-9 text-center">
        <div className="max-w-site mx-auto px-4 sm:px-6">
          <span className="inline-block text-[11px] uppercase tracking-[0.2em] text-accent font-bold mb-1">
            Bhadohi Looms • Collector Portal
          </span>
          <h1 className="text-3xl sm:text-4xl font-bold text-brandText">Customer Sign In</h1>
          <p className="text-xs sm:text-sm text-brandMuted mt-1.5 max-w-md mx-auto">
            Access your saved wishlists, order history, bespoke loom quotes, and delivery addresses.
          </p>
        </div>
      </div>
      <div className="fringe-divider" />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-8 md:pt-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left Form */}
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-6 bg-white border border-cardBorder rounded-[4px] p-6 sm:p-7 flex flex-col justify-between gap-4 shadow-sm"
          >
            <div className="space-y-4">
              <div className="border-b border-cardBorder pb-3">
                <h2 className="text-xl font-bold text-brandText">Welcome Back</h2>
                <p className="text-xs text-brandMuted mt-0.5">
                  Sign in with your registered email and password.
                </p>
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
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-bold text-brandText">Password</label>
                  <button
                    type="button"
                    onClick={() => setForgotOpen((v) => !v)}
                    className="text-[11px] font-semibold text-accent hover:underline"
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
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

              {forgotOpen && (
                <div className="bg-pageBg border border-cardBorder rounded-[3px] p-3 text-xs text-brandMuted space-y-1.5">
                  <p className="font-semibold text-brandText flex items-center gap-1.5">
                    <HelpCircle size={13} className="text-accent" /> Need Password Assistance?
                  </p>
                  <p>
                    Contact our concierge team with your registered email for verification and a
                    manual reset, or place an order reset request via support.
                  </p>
                  <Link
                    href="/pages/contact"
                    className="inline-block text-accent font-semibold underline"
                  >
                    Contact Support &rarr;
                  </Link>
                </div>
              )}

              {error && (
                <p className="text-xs text-red-700 bg-red-50 border border-red-200 p-2.5 rounded-[3px]">
                  {error}
                </p>
              )}
            </div>

            <div className="space-y-3 pt-2">
              <button type="submit" disabled={loading} className="btn-primary w-full py-3 text-xs">
                <Lock size={14} />
                {loading ? 'Signing In...' : 'Sign In to My Account'}
              </button>

              <p className="text-xs text-center text-brandMuted">
                New to Bhadohi Looms?{' '}
                <Link href={signupHref} className="text-accent font-semibold underline">
                  Create an Account
                </Link>
              </p>
            </div>
          </form>

          {/* Right Collector Benefits */}
          <div className="lg:col-span-6 bg-cardBg border border-cardBorder rounded-[4px] p-6 sm:p-7 flex flex-col justify-between space-y-5">
            <div>
              <span className="text-[11px] uppercase tracking-[0.18em] text-accent font-bold">
                Collector Privileges
              </span>
              <h2 className="text-xl sm:text-2xl font-bold text-brandText mt-1">
                Why Sign In to Your Account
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

            <div className="border-t border-frameBorder/60 pt-4 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="text-brandMuted inline-flex items-center gap-1.5">
                <CheckCircle2 size={14} className="text-accent" /> Insured express delivery on every order
              </span>
              <Link href="/track-order" className="text-accent font-semibold hover:underline">
                Guest Order Lookup &rarr;
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-site mx-auto px-6 py-16 text-center text-brandMuted">
          Loading sign-in...
        </div>
      }
    >
      <LoginInner />
    </Suspense>
  );
}
