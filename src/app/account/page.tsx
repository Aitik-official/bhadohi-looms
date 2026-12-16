'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { LogOut, Package, MapPin, User as UserIcon, Trash2 } from 'lucide-react';
import { CustomerAddress, useStore } from '@/context/StoreContext';

interface CustomerOrder {
  _id: string;
  subtotal: number;
  currency: string;
  status: string;
  paymentMethod?: string;
  createdAt: string;
  items: { title: string; size: string; color: string; quantity: number; price: number }[];
}

export default function AccountPage() {
  const router = useRouter();
  const { customer, refreshCustomer, logoutCustomer } = useStore();
  const [tab, setTab] = useState<'overview' | 'orders' | 'addresses' | 'profile'>('overview');
  const [orders, setOrders] = useState<CustomerOrder[]>([]);
  const [loading, setLoading] = useState(true);

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [profileMsg, setProfileMsg] = useState<string | null>(null);

  const [addrLabel, setAddrLabel] = useState('Home');
  const [addrLine1, setAddrLine1] = useState('');
  const [addrCity, setAddrCity] = useState('');
  const [addrState, setAddrState] = useState('');
  const [addrPostal, setAddrPostal] = useState('');

  useEffect(() => {
    fetch('/api/auth/me')
      .then((r) => r.json())
      .then((data) => {
        if (!data.user) {
          router.replace('/login');
          return;
        }
        setOrders(data.orders || []);
        setName(data.user.name || '');
        setPhone(data.user.phone || '');
      })
      .finally(() => setLoading(false));
  }, [router]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileMsg(null);
    const res = await fetch('/api/auth/me', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, phone }),
    });
    if (res.ok) {
      await refreshCustomer();
      setProfileMsg('Profile updated.');
    }
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customer) return;
    const next: CustomerAddress[] = [
      ...(customer.addresses || []),
      {
        label: addrLabel || 'Home',
        line1: addrLine1,
        city: addrCity,
        state: addrState,
        postalCode: addrPostal,
        country: 'India',
        isDefault: (customer.addresses || []).length === 0,
      },
    ];
    const res = await fetch('/api/auth/me', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ addresses: next }),
    });
    if (res.ok) {
      setAddrLine1('');
      setAddrCity('');
      setAddrState('');
      setAddrPostal('');
      await refreshCustomer();
    }
  };

  const handleDeleteAddress = async (idx: number) => {
    if (!customer) return;
    const next = customer.addresses.filter((_, i) => i !== idx);
    await fetch('/api/auth/me', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ addresses: next }),
    });
    await refreshCustomer();
  };

  if (loading || !customer) {
    return <div className="p-16 text-center text-brandMuted">Loading your account...</div>;
  }

  return (
    <div className="pb-12">
      <div className="bg-geometric-pattern py-5 md:py-7 text-center">
        <h1 className="text-2xl sm:text-3xl font-bold">Welcome, {customer.name}</h1>
        <p className="text-xs text-brandMuted mt-1">{customer.email}</p>
      </div>
      <div className="fringe-divider" />

      <div className="max-w-site mx-auto px-4 sm:px-6 pt-6 sm:pt-8">
        <div className="flex items-center justify-between gap-3 mb-6 flex-wrap">
          <div className="flex gap-2 overflow-x-auto max-w-full pb-1">
            {[
              { key: 'overview' as const, label: 'Overview', icon: <UserIcon size={14} /> },
              { key: 'orders' as const, label: `Orders (${orders.length})`, icon: <Package size={14} /> },
              {
                key: 'addresses' as const,
                label: `Addresses (${customer.addresses.length})`,
                icon: <MapPin size={14} />,
              },
              { key: 'profile' as const, label: 'Profile', icon: <UserIcon size={14} /> },
            ].map((t) => (
              <button
                key={t.key}
                type="button"
                onClick={() => setTab(t.key)}
                className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold border whitespace-nowrap ${
                  tab === t.key
                    ? 'bg-headerBg text-white border-headerBg'
                    : 'bg-white border-frameBorder'
                }`}
              >
                {t.icon}
                {t.label}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={async () => {
              await logoutCustomer();
              router.push('/');
            }}
            className="btn-outline py-2 px-4 text-xs"
          >
            <LogOut size={14} /> Sign Out
          </button>
        </div>

        {tab === 'overview' && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-white border border-cardBorder p-5">
              <span className="text-xs text-brandMuted">Total Orders</span>
              <strong className="block text-2xl mt-1">{orders.length}</strong>
            </div>
            <div className="bg-white border border-cardBorder p-5">
              <span className="text-xs text-brandMuted">Saved Addresses</span>
              <strong className="block text-2xl mt-1">{customer.addresses.length}</strong>
            </div>
            <div className="bg-white border border-cardBorder p-5">
              <span className="text-xs text-brandMuted">Phone</span>
              <strong className="block text-sm mt-2">{customer.phone || 'Not set'}</strong>
            </div>
            <div className="bg-white border border-cardBorder p-5">
              <span className="text-xs text-brandMuted">Quick Action</span>
              <Link href="/collections/all" className="block text-sm font-bold text-accent underline mt-2">
                Shop Carpets &rarr;
              </Link>
            </div>
          </div>
        )}

        {tab === 'orders' && (
          <div className="bg-white border border-cardBorder p-6">
            {orders.length === 0 ? (
              <p className="text-sm text-brandMuted">You haven&apos;t placed any orders yet.</p>
            ) : (
              <div className="flex flex-col gap-4">
                {orders.map((ord) => (
                  <div key={ord._id} className="border border-cardBorder p-4 text-xs">
                    <div className="flex justify-between items-center mb-2 flex-wrap gap-2">
                      <span className="font-mono font-bold">Order #{ord._id.slice(-8)}</span>
                      <span className="px-2 py-0.5 bg-pageBg border border-cardBorder font-semibold uppercase">
                        {ord.status}
                      </span>
                    </div>
                    {ord.items.map((it, idx) => (
                      <div key={idx} className="text-brandMuted">
                        {it.quantity}× {it.title} ({it.size}, {it.color}) — {ord.currency} {it.price}
                      </div>
                    ))}
                    <div className="mt-2 font-bold">
                      Total: {ord.currency} {ord.subtotal}{' '}
                      {ord.paymentMethod ? `(${ord.paymentMethod.toUpperCase()})` : ''}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {tab === 'addresses' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
            <div className="bg-white border border-cardBorder p-6 flex flex-col gap-3">
              <h2 className="text-base font-bold">Saved Addresses</h2>
              {customer.addresses.length === 0 ? (
                <p className="text-xs text-brandMuted">No saved addresses yet.</p>
              ) : (
                customer.addresses.map((addr, idx) => (
                  <div
                    key={idx}
                    className="border border-cardBorder p-3 text-xs flex justify-between items-start gap-3"
                  >
                    <div>
                      <strong>{addr.label}</strong>
                      <p className="text-brandMuted">
                        {addr.line1}, {addr.city} {addr.state} {addr.postalCode}, {addr.country}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteAddress(idx)}
                      className="text-brandMuted hover:text-red-700"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))
              )}
            </div>

            <form
              onSubmit={handleAddAddress}
              className="bg-white border border-cardBorder p-6 flex flex-col gap-3"
            >
              <h2 className="text-base font-bold">Add New Address</h2>
              <input
                type="text"
                required
                placeholder="Label (e.g. Home, Office)"
                value={addrLabel}
                onChange={(e) => setAddrLabel(e.target.value)}
                className="p-2 border border-frameBorder text-xs"
              />
              <input
                type="text"
                required
                placeholder="Street Address"
                value={addrLine1}
                onChange={(e) => setAddrLine1(e.target.value)}
                className="p-2 border border-frameBorder text-xs"
              />
              <div className="grid grid-cols-3 gap-2">
                <input
                  type="text"
                  required
                  placeholder="City"
                  value={addrCity}
                  onChange={(e) => setAddrCity(e.target.value)}
                  className="p-2 border border-frameBorder text-xs"
                />
                <input
                  type="text"
                  placeholder="State"
                  value={addrState}
                  onChange={(e) => setAddrState(e.target.value)}
                  className="p-2 border border-frameBorder text-xs"
                />
                <input
                  type="text"
                  required
                  placeholder="PIN / Postal"
                  value={addrPostal}
                  onChange={(e) => setAddrPostal(e.target.value)}
                  className="p-2 border border-frameBorder text-xs"
                />
              </div>
              <button type="submit" className="btn-primary text-xs">
                Save Address
              </button>
            </form>
          </div>
        )}

        {tab === 'profile' && (
          <form
            onSubmit={handleSaveProfile}
            className="bg-white border border-cardBorder p-6 max-w-md flex flex-col gap-3"
          >
            <h2 className="text-base font-bold">Profile Settings</h2>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Full Name"
              className="p-2.5 border border-frameBorder text-sm"
            />
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Phone Number"
              className="p-2.5 border border-frameBorder text-sm"
            />
            {profileMsg && <p className="text-xs text-green-700">{profileMsg}</p>}
            <button type="submit" className="btn-dark text-xs">
              Save Changes
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
