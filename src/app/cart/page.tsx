'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Trash2, Lock, CheckCircle2 } from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { ASSETS, RUG_PAD_PRICE } from '@/data/catalog';

export default function CartPage() {
  const {
    cart,
    customer,
    updateQty,
    toggleRugPad,
    removeFromCart,
    clearCart,
    cartSubtotal,
    currency,
    formatPrice,
  } = useStore();

  const [step, setStep] = useState<'bag' | 'address' | 'payment'>('bag');
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [shippingAddress, setShippingAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'upi' | 'card'>('cod');
  const [promoCode, setPromoCode] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<string>('');
  const [promoMsg, setPromoMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [orderId, setOrderId] = useState<string | null>(null);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);

  useEffect(() => {
    if (!customer) return;
    if (!customerName) setCustomerName(customer.name || '');
    if (!customerEmail) setCustomerEmail(customer.email || '');
    if (!customerPhone) setCustomerPhone(customer.phone || '');
    if (!shippingAddress && customer.addresses?.length > 0) {
      const def = customer.addresses.find((a) => a.isDefault) || customer.addresses[0];
      setShippingAddress(`${def.line1}, ${def.city} ${def.state} ${def.postalCode}, ${def.country}`);
    }
  }, [customer, customerName, customerEmail, customerPhone, shippingAddress]);

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setCheckoutError(null);
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName,
          customerEmail,
          customerPhone,
          shippingAddress,
          paymentMethod,
          promoCode: appliedPromo || promoCode,
          currency,
          items: cart.map((line) => ({
            productId: line.product.id,
            color: line.color,
            size: line.size,
            quantity: line.quantity,
            includeRugPad: Boolean(line.includeRugPad),
            isSwatch: Boolean(line.isSwatch),
          })),
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setOrderId(data.orderId);
        clearCart();
      } else {
        setCheckoutError(data.error || 'Failed to place order. Please try again.');
      }
    } catch {
      setCheckoutError('Network error while placing order. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="pb-12">
      <div className="bg-geometric-pattern py-5 md:py-7 text-center">
        <div className="max-w-site mx-auto px-6">
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold">Shopping Bag &amp; Checkout</h1>
        </div>
      </div>
      <div className="fringe-divider" />

      <div className="max-w-site mx-auto px-6 pt-8">
        {orderId ? (
          <div className="bg-white border border-cardBorder p-10 text-center max-w-xl mx-auto">
            <CheckCircle2 size={40} className="text-emerald-700 mx-auto mb-3" />
            <h2 className="text-2xl font-bold mb-2">Order Confirmed</h2>
            <p className="text-brandMuted mb-2">
              Order ID: <code className="font-semibold text-brandText">{orderId}</code>
            </p>
            <p className="text-brandMuted mb-6">
              Your order has been registered to your Bhadohi Looms account.
            </p>
            <div className="flex gap-3 justify-center flex-wrap">
              <Link href="/account" className="btn-primary">
                View in My Account
              </Link>
              <Link href="/collections/all" className="btn-outline">
                Continue Shopping
              </Link>
            </div>
          </div>
        ) : cart.length === 0 ? (
          <div className="text-center py-14">
            <p className="mb-4 text-brandMuted">Your cart is currently empty.</p>
            <Link href="/collections/all" className="btn-primary">
              Browse Carpets
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Stepper */}
            <div className="grid grid-cols-3 gap-1.5 sm:gap-2 max-w-2xl mx-auto text-center text-[11px] sm:text-xs font-bold">
              {[
                { key: 'bag' as const, label: '1. Bag & Coupon' },
                { key: 'address' as const, label: '2. Shipping Address' },
                { key: 'payment' as const, label: '3. Payment' },
              ].map((s) => (
                <button
                  key={s.key}
                  type="button"
                  onClick={() => setStep(s.key)}
                  className={`py-2.5 border ${
                    step === s.key
                      ? 'bg-accent text-white border-accent'
                      : 'bg-white text-brandMuted border-cardBorder'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>

            {step === 'bag' && (
              <div className="grid grid-cols-1 lg:grid-cols-[1.6fr_1fr] gap-8 items-start">
                <div className="bg-white border border-cardBorder">
                  {cart.map((line) => (
                    <div
                      key={`${line.product.id}-${line.color}-${line.size}-${Boolean(line.isSwatch)}`}
                      className="flex flex-wrap sm:flex-nowrap items-center gap-3 sm:gap-4 p-4 sm:p-5 border-b border-[#f0ece6]"
                    >
                      <img
                        src={line.product.image}
                        alt={line.product.title}
                        className="w-16 h-20 sm:w-20 sm:h-24 object-cover shrink-0"
                        onError={(e) => {
                          (e.currentTarget as HTMLImageElement).src = ASSETS.fallbackCarpet;
                        }}
                      />
                      <div className="flex-1 min-w-0">
                        <Link
                          href={`/products/${line.product.slug}`}
                          className="font-bold text-[15px] hover:text-accent"
                        >
                          {line.product.title} {line.isSwatch ? '(Texture Swatch)' : ''}
                        </Link>
                        <p className="text-xs text-brandMuted">
                          Color: {line.color} &bull; Size: {line.size}
                        </p>
                        <p className="font-bold mt-1">
                          {formatPrice(line.unitPrice + (line.includeRugPad ? RUG_PAD_PRICE : 0))}
                        </p>
                        {!line.isSwatch && (
                          <label className="inline-flex items-center gap-1.5 text-xs mt-1.5 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={Boolean(line.includeRugPad)}
                              onChange={() => toggleRugPad(line.product.id, line.color, line.size)}
                            />
                            <span>Include Non-Slip Rug Pad (+{formatPrice(RUG_PAD_PRICE)})</span>
                          </label>
                        )}
                      </div>
                      <div className="inline-flex items-center border border-frameBorder h-[30px]">
                        <button
                          type="button"
                          className="w-7 h-full font-bold"
                          onClick={() =>
                            updateQty(
                              line.product.id,
                              line.color,
                              line.size,
                              line.quantity - 1,
                              line.isSwatch
                            )
                          }
                        >
                          -
                        </button>
                        <span className="min-w-[28px] text-center text-xs font-semibold">
                          {String(line.quantity).padStart(2, '0')}
                        </span>
                        <button
                          type="button"
                          className="w-7 h-full font-bold"
                          onClick={() =>
                            updateQty(
                              line.product.id,
                              line.color,
                              line.size,
                              line.quantity + 1,
                              line.isSwatch
                            )
                          }
                        >
                          +
                        </button>
                      </div>
                      <button
                        type="button"
                        className="text-brandMuted hover:text-red-700"
                        onClick={() =>
                          removeFromCart(line.product.id, line.color, line.size, line.isSwatch)
                        }
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))}
                </div>

                <div className="bg-white border border-cardBorder p-6 flex flex-col gap-3">
                  <h3 className="text-lg font-bold">Order Summary</h3>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Coupon code (try WELCOME10)"
                      value={promoCode}
                      onChange={(e) => setPromoCode(e.target.value)}
                      className="flex-1 p-2.5 border border-frameBorder text-xs uppercase"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const code = promoCode.trim().toUpperCase();
                        if (code === 'WELCOME10' || code === 'LOOM500') {
                          setAppliedPromo(code);
                          setPromoMsg(`Code ${code} applied!`);
                        } else {
                          setAppliedPromo('');
                          setPromoMsg('Invalid coupon code. Try WELCOME10 or LOOM500.');
                        }
                      }}
                      className="btn-dark py-2 px-4 text-xs"
                    >
                      Apply
                    </button>
                  </div>
                  {promoMsg && (
                    <p
                      className={`text-xs ${
                        appliedPromo ? 'text-emerald-700 font-semibold' : 'text-red-700'
                      }`}
                    >
                      {promoMsg}
                    </p>
                  )}
                  <div className="flex justify-between text-sm pt-2">
                    <span>Shipping</span>
                    <strong>Free</strong>
                  </div>
                  {appliedPromo && (
                    <div className="flex justify-between text-sm text-emerald-700">
                      <span>Discount ({appliedPromo})</span>
                      <strong>
                        -{appliedPromo === 'WELCOME10' ? '10%' : '₹500'}
                      </strong>
                    </div>
                  )}
                  <div className="flex justify-between pt-3 border-t border-cardBorder text-base font-bold">
                    <span>Subtotal</span>
                    <span>{formatPrice(cartSubtotal)}</span>
                  </div>
                  {!customer ? (
                    <div className="mt-2 pt-3 border-t border-cardBorder flex flex-col gap-2 text-center">
                      <p className="text-xs text-brandMuted flex items-center justify-center gap-1.5">
                        <Lock size={13} className="text-accent" /> Sign in or create an account to
                        checkout
                      </p>
                      <div className="grid grid-cols-2 gap-2">
                        <Link href="/login?redirect=/cart" className="btn-primary py-2.5 text-xs">
                          Sign In
                        </Link>
                        <Link href="/signup?redirect=/cart" className="btn-outline py-2.5 text-xs">
                          Create Account
                        </Link>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setStep('address')}
                      className="btn-primary w-full mt-2"
                    >
                      PROCEED TO ADDRESS &rarr;
                    </button>
                  )}
                </div>
              </div>
            )}

            {step === 'address' && customer && (
              <div className="bg-white border border-cardBorder p-6 max-w-2xl mx-auto flex flex-col gap-4">
                <h3 className="text-lg font-bold">2. Shipping Address</h3>
                {customer.addresses?.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-brandMuted">Saved Addresses</p>
                    {customer.addresses.map((addr, idx) => {
                      const formatted = `${addr.line1}, ${addr.city} ${addr.state} ${addr.postalCode}, ${addr.country}`;
                      return (
                        <label
                          key={idx}
                          className={`flex items-start gap-2.5 p-3 border text-xs cursor-pointer ${
                            shippingAddress === formatted
                              ? 'border-accent bg-pageBg'
                              : 'border-frameBorder'
                          }`}
                        >
                          <input
                            type="radio"
                            name="savedAddr"
                            checked={shippingAddress === formatted}
                            onChange={() => setShippingAddress(formatted)}
                          />
                          <div>
                            <strong>{addr.label}</strong>
                            <p className="text-brandMuted">{formatted}</p>
                          </div>
                        </label>
                      );
                    })}
                  </div>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    placeholder="Full Name"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="p-2.5 border border-frameBorder text-sm"
                  />
                  <input
                    type="tel"
                    required
                    placeholder="Phone Number"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    className="p-2.5 border border-frameBorder text-sm"
                  />
                </div>
                <textarea
                  rows={2}
                  required
                  placeholder="Full Shipping Address"
                  value={shippingAddress}
                  onChange={(e) => setShippingAddress(e.target.value)}
                  className="p-2.5 border border-frameBorder text-sm"
                />
                <div className="flex justify-between pt-2">
                  <button
                    type="button"
                    onClick={() => setStep('bag')}
                    className="btn-outline text-xs"
                  >
                    &larr; Back to Bag
                  </button>
                  <button
                    type="button"
                    disabled={!customerName.trim() || !customerPhone.trim() || !shippingAddress.trim()}
                    onClick={() => setStep('payment')}
                    className="btn-primary text-xs"
                  >
                    CONTINUE TO PAYMENT &rarr;
                  </button>
                </div>
              </div>
            )}

            {step === 'payment' && customer && (
              <form
                onSubmit={handlePlaceOrder}
                className="bg-white border border-cardBorder p-6 max-w-xl mx-auto flex flex-col gap-4"
              >
                <h3 className="text-lg font-bold">3. Select Payment Mode</h3>
                <div className="flex flex-col gap-2 text-xs">
                  {[
                    { id: 'cod' as const, label: 'Cash on Delivery (COD)' },
                    { id: 'upi' as const, label: 'UPI / Instant Bank Transfer' },
                    { id: 'card' as const, label: 'Credit / Debit Card' },
                  ].map((pm) => (
                    <label
                      key={pm.id}
                      className={`flex items-center gap-2 p-3 border cursor-pointer ${
                        paymentMethod === pm.id
                          ? 'border-accent bg-pageBg font-semibold'
                          : 'border-frameBorder'
                      }`}
                    >
                      <input
                        type="radio"
                        name="paymentMethod"
                        checked={paymentMethod === pm.id}
                        onChange={() => setPaymentMethod(pm.id)}
                      />
                      <span>{pm.label}</span>
                    </label>
                  ))}
                </div>
                <div className="flex justify-between pt-3 border-t border-cardBorder text-base font-bold">
                  <span>Subtotal</span>
                  <span>{formatPrice(cartSubtotal)}</span>
                </div>
                <p className="text-[11px] text-brandMuted leading-relaxed">
                  By placing an order, you agree to our{' '}
                  <Link href="/pages/shipping" className="text-accent underline">
                    Shipping Policy
                  </Link>
                  ,{' '}
                  <Link href="/pages/returns" className="text-accent underline">
                    30-Day Returns
                  </Link>
                  ,{' '}
                  <Link href="/pages/privacy" className="text-accent underline">
                    Privacy Policy
                  </Link>
                  , and{' '}
                  <Link href="/pages/terms" className="text-accent underline">
                    Terms &amp; Conditions
                  </Link>
                  .
                </p>
                {checkoutError && (
                  <p className="text-xs text-red-700 bg-red-50 border border-red-200 p-2.5">
                    {checkoutError}
                  </p>
                )}
                <div className="flex justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => setStep('address')}
                    className="btn-outline text-xs"
                  >
                    &larr; Back
                  </button>
                  <button type="submit" disabled={submitting} className="btn-dark flex-1">
                    {submitting ? 'PLACING ORDER...' : 'PLACE ORDER'}
                  </button>
                </div>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
