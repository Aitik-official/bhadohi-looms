'use client';

import React, { useState } from 'react';

interface TrackedOrder {
  id: string;
  customerName: string;
  status: string;
  subtotal: number;
  currency: string;
  paymentMethod: string;
  createdAt: string;
  items: { title: string; size: string; color: string; quantity: number; price: number }[];
}

const STEPS = ['confirmed', 'weaving', 'shipped', 'delivered'];

export default function TrackOrderPage() {
  const [orderId, setOrderId] = useState('');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [order, setOrder] = useState<TrackedOrder | null>(null);

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setOrder(null);
    try {
      const res = await fetch(
        `/api/orders/track?orderId=${encodeURIComponent(orderId.trim())}&email=${encodeURIComponent(
          email.trim()
        )}`
      );
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Order not found');
      } else {
        setOrder(data.order);
      }
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const currentStepIdx = order ? STEPS.indexOf(order.status) : -1;

  return (
    <div className="pb-12">
      <div className="bg-geometric-pattern py-5 md:py-7 text-center">
        <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold">Track Your Order</h1>
      </div>
      <div className="fringe-divider" />

      <div className="max-w-xl mx-auto px-6 pt-8">
        <form
          onSubmit={handleTrack}
          className="bg-white border border-cardBorder p-6 flex flex-col gap-3.5 mb-8"
        >
          <input
            type="text"
            required
            placeholder="Order ID (from your confirmation)"
            value={orderId}
            onChange={(e) => setOrderId(e.target.value)}
            className="p-2.5 border border-frameBorder text-sm"
          />
          <input
            type="email"
            required
            placeholder="Email Address used at checkout"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="p-2.5 border border-frameBorder text-sm"
          />
          {error && (
            <p className="text-xs text-red-700 bg-red-50 border border-red-200 p-2.5">{error}</p>
          )}
          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? 'Checking...' : 'Track Order'}
          </button>
        </form>

        {order && (
          <div className="bg-white border border-cardBorder p-6">
            <div className="flex justify-between items-center mb-4 flex-wrap gap-2">
              <div>
                <h2 className="text-lg font-bold">Order #{order.id.slice(-8)}</h2>
                <p className="text-xs text-brandMuted">
                  Placed on {new Date(order.createdAt).toLocaleDateString()}
                </p>
              </div>
              <span className="px-3 py-1 bg-pageBg border border-cardBorder text-xs font-bold uppercase text-accent">
                {order.status}
              </span>
            </div>

            {order.status !== 'cancelled' && (
              <div className="grid grid-cols-4 gap-2 mb-6 text-center text-[11px]">
                {STEPS.map((st, idx) => (
                  <div
                    key={st}
                    className={`py-2 px-1 border font-semibold uppercase ${
                      idx <= currentStepIdx
                        ? 'bg-accent text-white border-accent'
                        : 'bg-pageBg text-brandMuted border-cardBorder'
                    }`}
                  >
                    {st}
                  </div>
                ))}
              </div>
            )}

            <div className="border-t border-cardBorder pt-3 space-y-1.5 text-xs">
              {order.items.map((it, idx) => (
                <div key={idx} className="flex justify-between">
                  <span>
                    {it.quantity}× {it.title} ({it.size}, {it.color})
                  </span>
                  <strong>
                    {order.currency} {it.price}
                  </strong>
                </div>
              ))}
              <div className="flex justify-between pt-2 border-t border-cardBorder text-sm font-bold">
                <span>Total ({order.paymentMethod.toUpperCase()})</span>
                <span>
                  {order.currency} {order.subtotal}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
