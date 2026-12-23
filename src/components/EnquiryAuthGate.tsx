'use client';

import React from 'react';
import Link from 'next/link';
import { Lock, LogIn, UserPlus } from 'lucide-react';

interface EnquiryAuthGateProps {
  redirectPath: string;
  title?: string;
  description?: string;
  compact?: boolean;
}

/**
 * Shared sign-in / sign-up prompt shown before submitting contact or bespoke carpet enquiries.
 */
export function EnquiryAuthGate({
  redirectPath,
  title = 'Sign In or Create an Account to Submit an Enquiry',
  description = 'Sign in so we can attach your email and phone details, log your request to your Collector Portal, and notify you as soon as our specialists respond.',
  compact = false,
}: EnquiryAuthGateProps) {
  const encodedRedirect = encodeURIComponent(redirectPath || '/');
  const loginHref = `/login?redirect=${encodedRedirect}`;
  const signupHref = `/signup?redirect=${encodedRedirect}`;

  return (
    <div
      className={`bg-white border border-cardBorder text-center flex flex-col items-center gap-3 shadow-sm ${
        compact ? 'p-4 sm:p-5' : 'p-6 sm:p-8'
      }`}
    >
      <div className="w-11 h-11 rounded-full bg-accent/10 text-accent flex items-center justify-center">
        <Lock size={20} />
      </div>
      <div className="space-y-1 max-w-md">
        <h3 className={compact ? 'text-base font-bold text-brandText' : 'text-xl font-bold text-brandText'}>
          {title}
        </h3>
        <p className="text-xs text-brandMuted leading-relaxed">{description}</p>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-3 pt-1 w-full">
        <Link href={loginHref} className="btn-primary py-2.5 px-5 text-xs sm:text-sm inline-flex items-center gap-1.5">
          <LogIn size={14} /> Sign In
        </Link>
        <Link href={signupHref} className="btn-outline py-2.5 px-5 text-xs sm:text-sm inline-flex items-center gap-1.5">
          <UserPlus size={14} /> Sign Up / Create Account
        </Link>
      </div>
    </div>
  );
}
