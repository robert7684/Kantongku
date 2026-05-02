"use client";

import { useEffect, useRef } from "react";

interface BannerAdProps {
  slot: string;
  format?: "auto" | "rectangle" | "leaderboard" | "vertical";
  className?: string;
}

export function BannerAd({ slot, format = "auto", className = "" }: BannerAdProps) {
  const pushed = useRef(false);
  const adsenseId = process.env.NEXT_PUBLIC_ADSENSE_ID;

  useEffect(() => {
    if (pushed.current || !adsenseId) return;
    try {
      // @ts-expect-error AdSense global
      (window.adsbygoogle = window.adsbygoogle || []).push({});
      pushed.current = true;
      // Track impression non-blocking
      fetch("/api/ads/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slot, page: window.location.pathname }),
        keepalive: true,
      }).catch(() => {});
    } catch (e) {
      // AdBlock atau gagal load — silent
    }
  }, [slot, adsenseId]);

  if (!adsenseId) {
    // Placeholder saat dev (tidak ada AdSense ID)
    return (
      <div
        className={`ad-container border border-dashed border-gray-300 bg-gray-50 p-4 text-center ${className}`}
        aria-label="Iklan placeholder"
      >
        <p className="text-xs text-gray-400">Iklan</p>
        <p className="text-sm text-gray-500">Slot AdSense {slot}</p>
      </div>
    );
  }

  return (
    <div className={`ad-container ${className}`} aria-label="Iklan">
      <p className="mb-1 text-center text-xs text-gray-400">Iklan</p>
      <ins
        className="adsbygoogle"
        style={{ display: "block" }}
        data-ad-client={adsenseId}
        data-ad-slot={slot}
        data-ad-format={format}
        data-full-width-responsive="true"
      />
    </div>
  );
}

export function SidebarAd() {
  return (
    <BannerAd
      slot="1234567890"
      format="rectangle"
      className="sticky top-4 hidden lg:block"
    />
  );
}

export function InContentAd() {
  return (
    <BannerAd
      slot="0987654321"
      format="auto"
      className="my-6 border-t border-b border-gray-100 py-4"
    />
  );
}

/** Native referral card (komisi mitra). Tetap berlabel iklan. */
export function ReferralCard({
  title,
  description,
  ctaText,
  ctaHref,
  partner,
}: {
  title: string;
  description: string;
  ctaText: string;
  ctaHref: string;
  partner: string;
}) {
  return (
    <div className="rounded-xl border border-brand-200 bg-brand-50 p-4">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium uppercase tracking-wide text-brand-700">
          Rekomendasi berbayar
        </span>
        <span className="text-xs text-gray-500">via {partner}</span>
      </div>
      <h4 className="mt-2 text-base font-semibold text-gray-900">{title}</h4>
      <p className="mt-1 text-sm text-gray-600">{description}</p>
      <a
        href={ctaHref}
        target="_blank"
        rel="noopener noreferrer sponsored"
        className="mt-3 inline-flex h-9 items-center rounded-lg bg-brand-600 px-3 text-sm font-medium text-white hover:bg-brand-700"
      >
        {ctaText}
      </a>
    </div>
  );
}
