import React from "react";

interface SiraliKartProps {
  sira?: number;
  className?: string;
  children: React.ReactNode;
}

/**
 * Gerekçe kartlarını sırayla kaydırarak ve görünür kılarak ekrana getirir (transform + opacity).
 */
export function SiraliKart({ sira = 0, className = "", children }: SiraliKartProps) {
  const gecikme = Math.min(sira * 90, 630);
  return (
    <div
      style={{ animationDelay: `${gecikme}ms` }}
      className={`kart-kayarak-gel ${className}`}
    >
      {children}
    </div>
  );
}

interface SiraliVurguProps {
  sira?: number;
  kaynak: "kural" | "llm";
  baslik?: string;
  children: React.ReactNode;
}

/**
 * Şüpheli metin ifadelerini sırayla renkli olarak vurgular.
 */
export function SiraliVurgu({
  sira = 0,
  kaynak,
  baslik,
  children,
}: SiraliVurguProps) {
  const gecikme = Math.min(sira * 120, 840);
  const renkSinifi =
    kaynak === "llm"
      ? "border-[#a78bfa]/70 bg-[#a78bfa]/20 text-purple-100"
      : "border-[#ff3b5c]/70 bg-[#ff3b5c]/20 text-rose-100";

  return (
    <mark
      title={baslik}
      style={{ animationDelay: `${gecikme}ms` }}
      className={`supheli-ifade-vurgu mx-0.5 inline rounded border px-1.5 py-0.5 font-mono text-[0.92em] print:border-slate-700 print:bg-slate-200 print:text-black ${renkSinifi}`}
    >
      {children}
    </mark>
  );
}
