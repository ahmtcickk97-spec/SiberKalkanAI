import React from "react";
import type { RiskSeviyesi } from "@/lib/kurallar";

interface RiskGostergeProps {
  skor: number;
  seviye: RiskSeviyesi;
}

/**
 * Yarım daire SVG risk göstergesi (0-100).
 * SSR, @media print ve prefers-reduced-motion durumlarında doğrudan GERÇEK skoru ve yay doluluğunu gösterir (asla 0 göstermez).
 * Hareket açıkken CSS keyframe ile 0'dan hedef skora akıcı şekilde dolar.
 */
export function RiskGosterge({ skor, seviye }: RiskGostergeProps) {
  const sinirliSkor = Math.min(100, Math.max(0, Math.round(skor)));
  const yaricap = 78;
  const yarimCevre = Math.PI * yaricap; // ~245.04
  const hedefBosluk = yarimCevre * (1 - sinirliSkor / 100);

  const renk =
    seviye === "Yüksek Risk"
      ? "#ff3b5c"
      : seviye === "Şüpheli"
      ? "#ff9f1c"
      : "#39ff88";

  const rozetSinifi =
    seviye === "Yüksek Risk"
      ? "border-[#ff3b5c]/60 bg-[#ff3b5c]/15 text-[#ff3b5c] shadow-[0_0_20px_rgba(255,59,92,0.28)]"
      : seviye === "Şüpheli"
      ? "border-[#ff9f1c]/60 bg-[#ff9f1c]/15 text-[#ff9f1c] shadow-[0_0_20px_rgba(255,159,28,0.25)]"
      : "border-[#39ff88]/60 bg-[#39ff88]/15 text-[#39ff88] shadow-[0_0_20px_rgba(57,255,136,0.22)]";

  const cssDegiskenleri = {
    "--gauge-tam": `${yarimCevre}`,
    "--gauge-hedef": `${hedefBosluk}`,
  } as React.CSSProperties;

  return (
    <div
      className="flex flex-col items-center"
      role="img"
      aria-label={`Risk skoru 100 üzerinden ${sinirliSkor}, seviye: ${seviye}`}
    >
      <div className="relative w-56 sm:w-64">
        <svg viewBox="0 0 200 118" className="w-full overflow-visible">
          {/* Arka plan iz yayı */}
          <path
            d="M 22 100 A 78 78 0 0 1 178 100"
            fill="none"
            stroke="rgba(148, 163, 184, 0.2)"
            strokeWidth="14"
            strokeLinecap="round"
          />

          {/* Aktif risk yayı — varsayılan strokeDashoffset gerçek skordur */}
          <path
            d="M 22 100 A 78 78 0 0 1 178 100"
            fill="none"
            stroke={renk}
            strokeWidth="14"
            strokeLinecap="round"
            strokeDasharray={yarimCevre}
            strokeDashoffset={hedefBosluk}
            style={cssDegiskenleri}
            className="gauge-yay-dolum"
          />

          {/* Eksen işaretleri */}
          <text
            x="20"
            y="116"
            className="fill-slate-400 font-mono text-[10px]"
            textAnchor="middle"
          >
            0
          </text>
          <text
            x="100"
            y="12"
            className="fill-slate-400 font-mono text-[10px]"
            textAnchor="middle"
          >
            50
          </text>
          <text
            x="180"
            y="116"
            className="fill-slate-400 font-mono text-[10px]"
            textAnchor="middle"
          >
            100
          </text>
        </svg>

        {/* Gerçek skor değeri doğrudan DOM'da render edilir (SSR/print güvenli) */}
        <div className="absolute inset-x-0 bottom-3 flex flex-col items-center">
          <span
            className="font-mono text-4xl font-extrabold tracking-tight sm:text-5xl print:text-black"
            style={{ color: renk }}
          >
            {sinirliSkor}
          </span>
          <span className="font-mono text-xs text-slate-400 print:text-slate-600">
            / 100 RİSK SKORU
          </span>
        </div>
      </div>

      {/* Renkli parlayan seviye rozeti */}
      <div
        className={`seviye-parlama mt-2 inline-flex items-center gap-2 rounded-full border px-4 py-1.5 font-mono text-sm font-bold tracking-wide print:border-slate-800 print:bg-transparent print:text-black print:shadow-none ${rozetSinifi}`}
      >
        <span
          className="h-2.5 w-2.5 rounded-full print:hidden"
          style={{ backgroundColor: renk }}
        />
        <span>{seviye.toUpperCase()}</span>
      </div>
    </div>
  );
}
