"use client";

import React, { useEffect, useMemo, useState } from "react";

interface TaramaTerminaliProps {
  aktif: boolean;
  ekVarMi?: boolean;
}

export function TaramaTerminali({ aktif, ekVarMi = false }: TaramaTerminaliProps) {
  const satirlar = useMemo(
    () =>
      ekVarMi
        ? [
            "[DOSYA] ekran görüntüsü / belge okunuyor",
            "[URL] alan adı inceleniyor",
            "[METİN] ifadeler taranıyor",
            "[LLM] gerekçeler açıklanıyor",
          ]
        : [
            "[URL] alan adı inceleniyor",
            "[METİN] ifadeler taranıyor",
            "[LLM] gerekçeler açıklanıyor",
          ],
    [ekVarMi]
  );

  const [gorunenAdim, setGorunenAdim] = useState(1);

  useEffect(() => {
    if (!aktif) {
      setGorunenAdim(1);
      return;
    }

    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setGorunenAdim(satirlar.length);
      return;
    }

    const zamanlayicilar = satirlar.slice(1).map((_, idx) =>
      window.setTimeout(() => setGorunenAdim(idx + 2), (idx + 1) * 240)
    );

    return () => {
      zamanlayicilar.forEach((t) => window.clearTimeout(t));
    };
  }, [aktif, satirlar]);

  if (!aktif) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="mt-5 rounded-xl border border-[#22d3ee]/45 bg-[#050913]/95 p-4 font-mono text-xs text-slate-200 shadow-[0_0_25px_rgba(34,211,238,0.16)] sm:text-sm"
    >
      <div className="flex items-center gap-4">
        {/* SVG Radar Tarama Halkası */}
        <div className="relative h-12 w-12 shrink-0" aria-hidden="true">
          <svg viewBox="0 0 48 48" className="h-full w-full">
            <circle
              cx="24"
              cy="24"
              r="20"
              fill="none"
              stroke="rgba(34, 211, 238, 0.25)"
              strokeWidth="1.5"
            />
            <circle
              cx="24"
              cy="24"
              r="12"
              fill="none"
              stroke="rgba(34, 211, 238, 0.2)"
              strokeWidth="1"
            />
            <line
              x1="4"
              y1="24"
              x2="44"
              y2="24"
              stroke="rgba(34, 211, 238, 0.15)"
              strokeWidth="1"
            />
            <line
              x1="24"
              y1="4"
              x2="24"
              y2="44"
              stroke="rgba(34, 211, 238, 0.15)"
              strokeWidth="1"
            />
            <g className="radar-donus origin-center">
              <path
                d="M24 24 L24 4 A20 20 0 0 1 41.3 14 Z"
                fill="rgba(57, 255, 136, 0.28)"
              />
              <line
                x1="24"
                y1="24"
                x2="24"
                y2="4"
                stroke="#39ff88"
                strokeWidth="2"
              />
            </g>
            <circle cx="24" cy="24" r="2.5" fill="#22d3ee" />
          </svg>
        </div>

        {/* Sıralı Terminal Çıktısı */}
        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="text-[#22d3ee]">
            $ siberkalkan --analiz{ekVarMi ? " --ek-dosya" : ""}
          </div>
          {satirlar.map((satir, idx) => {
            const gorunur = idx < gorunenAdim;
            return (
              <div
                key={satir}
                className={`flex items-center gap-2 transition-opacity duration-200 ${
                  gorunur ? "opacity-100" : "opacity-0"
                }`}
              >
                <span className="text-[#39ff88]">›</span>
                <span>{satir}</span>
                {idx === gorunenAdim - 1 && (
                  <span className="inline-block h-3.5 w-1.5 bg-[#22d3ee] terminal-imlec" />
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
