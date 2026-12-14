import React from "react";

/**
 * Arka planda yavaş akan siber ızgara ve devre hatları (yalnızca SVG, transform ve opacity kullanır).
 * Yazdırma (@media print) modunda gizlenir, prefers-reduced-motion'da durağanlaşır.
 */
export function SiberArkaPlan() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden print:hidden"
    >
      {/* Koyu ana zemin ve yumuşak neon parlamalar */}
      <div className="absolute inset-0 bg-[#070b14]" />
      <div
        className="absolute -top-40 left-1/2 h-[460px] w-[780px] -translate-x-1/2 rounded-full opacity-20 blur-3xl"
        style={{
          background:
            "radial-gradient(circle, rgba(34,211,238,0.45) 0%, rgba(167,139,250,0.18) 45%, transparent 75%)",
        }}
      />

      {/* Yavaş akan ince ızgara katmanı */}
      <div className="siber-izgara-akis absolute -inset-[64px] opacity-30" />

      {/* İnce SVG devre çizgileri */}
      <svg
        className="absolute inset-0 h-full w-full opacity-25"
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="xMidYMid slice"
        viewBox="0 0 1200 800"
      >
        <g stroke="#22d3ee" strokeWidth="1" fill="none" className="devre-nabiz">
          <path d="M0 140 H220 L260 180 H430" strokeOpacity="0.35" />
          <circle cx="434" cy="180" r="3" fill="#22d3ee" fillOpacity="0.6" />
          <path d="M1200 220 H940 L890 270 H730" strokeOpacity="0.3" />
          <circle cx="726" cy="270" r="3" fill="#39ff88" fillOpacity="0.6" />
          <path d="M0 640 H180 L230 590 H380" strokeOpacity="0.25" />
          <circle cx="384" cy="590" r="3" fill="#a78bfa" fillOpacity="0.55" />
          <path d="M1200 660 H1010 L960 610 H820" stroke="#a78bfa" strokeOpacity="0.28" />
        </g>
      </svg>
    </div>
  );
}
