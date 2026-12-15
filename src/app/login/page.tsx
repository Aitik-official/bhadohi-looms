'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useStore } from '@/context/StoreContext';

export default function LoginPage() {
  const router = useRouter();
  const { refreshCustomer } = useStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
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
      const params = new URLSearchParams(window.location.search);
      router.push(params.get('redirect') || '/account');
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="pb-12">
      <div className="bg-geometric-pattern py-5 md:py-7 text-center">
        <h1 className="text-2xl sm:text-3xl font-bold">Customer Sign In</h1>
      </div>
      <div className="fringe-divider" />
      <div className="max-w-md mx-auto px-6 pt-8">
        <form
          onSubmit={handleSubmit}
          className="bg-white border border-cardBorder p-7 flex flex-col gap-4"
        >
          <div>
            <label className="block text-xs font-semibold mb-1">Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full p-2.5 border border-frameBorder text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full p-2.5 border border-frameBorder text-sm"
            />
          </div>
          {error && (
            <p className="text-xs text-red-700 bg-red-50 border border-red-200 p-2.5">{error}</p>
          )}
          <button type="submit" disabled={loading} className="btn-dark w-full">
            {loading ? 'Signing In...' : 'Sign In'}
          </button>
          <p className="text-xs text-center text-brandMuted">
            Don&apos;t have an account?{' '}
            <Link href="/signup" className="text-accent font-semibold underline">
              Create one
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}
