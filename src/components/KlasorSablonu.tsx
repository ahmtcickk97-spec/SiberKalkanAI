"use client";

import React, { useState } from "react";
import Link from "next/link";
import { KLASORLER } from "@/data/icerik";
import { useAnaliz } from "@/components/AnalizSaglayici";

export interface DetayBolumuKaydi {
  id: string;
  baslik: string;
  icerik: React.ReactNode;
}

interface KlasorSablonuProps {
  aktifYol: string;
  baslik: string;
  ustEtiket: string;
  kisacaMaddeler: [string] | [string, string] | [string, string, string];
  detayBolumleri: DetayBolumuKaydi[];
  children: React.ReactNode;
}

export function KlasorSablonu({
  aktifYol,
  baslik,
  ustEtiket,
  kisacaMaddeler,
  detayBolumleri,
  children,
}: KlasorSablonuProps) {
  const { sonuc } = useAnaliz();
  const [acikDetaylar, setAcikDetaylar] = useState<Record<string, boolean>>({});

  const mevcutIndeks = KLASORLER.findIndex((k) => k.yol === aktifYol);
  const oncekiKlasor = mevcutIndeks > 0 ? KLASORLER[mevcutIndeks - 1] : null;
  const siradakiKlasor =
    mevcutIndeks !== -1 && mevcutIndeks < KLASORLER.length - 1
      ? KLASORLER[mevcutIndeks + 1]
      : null;

  const detayDegistir = (id: string) => {
    setAcikDetaylar((onceki) => ({
      ...onceki,
      [id]: !onceki[id],
    }));
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-10">
      {/* Breadcrumb */}
      <nav
        aria-label="Sayfa konumu"
        className="mb-5 flex flex-wrap items-center justify-between gap-2 font-mono text-xs text-slate-400"
      >
        <ol className="flex flex-wrap items-center gap-1.5">
          <li>
            <Link href="/" className="hover:text-[#22d3ee]">
              Ana Sayfa
            </Link>
          </li>
          <li aria-hidden="true" className="text-slate-600">
            /
          </li>
          <li className="text-slate-400">Klasörler</li>
          <li aria-hidden="true" className="text-slate-600">
            /
          </li>
          <li className="font-semibold text-[#22d3ee]" aria-current="page">
            {baslik}
          </li>
        </ol>

        {sonuc && (
          <Link
            href="/analiz"
            className="inline-flex items-center gap-1.5 rounded-md border border-[#22d3ee]/40 bg-[#22d3ee]/10 px-2.5 py-1 text-xs text-[#22d3ee] transition hover:bg-[#22d3ee]/20"
          >
            <span>← Son Analiz Raporuna Dönün ({sonuc.skor}/100)</span>
          </Link>
        )}
      </nav>

      {/* Başlık */}
      <header className="mb-6">
        <div className="font-mono text-xs font-semibold uppercase tracking-widest text-[#a78bfa]">
          {ustEtiket}
        </div>
        <h1 className="mt-1 font-mono text-2xl font-bold tracking-tight text-slate-50 sm:text-3xl">
          {baslik}
        </h1>
      </header>

      {/* Üstte "Kısaca" Kutusu (en fazla 3 madde, her madde <= 15 kelime) */}
      <section
        aria-label="Kısaca özet"
        className="siber-kart mb-8 rounded-2xl border border-[#22d3ee]/35 bg-[#0b1324]/85 p-5 shadow-[0_0_24px_rgba(34,211,238,0.08)]"
      >
        <div className="mb-3 flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-[#22d3ee]">
          <span className="inline-block h-2 w-2 rounded-full bg-[#39ff88]" />
          <span>Kısaca</span>
        </div>
        <ul className="space-y-2 text-sm leading-relaxed text-slate-200 sm:text-base">
          {kisacaMaddeler.map((madde, idx) => (
            <li key={idx} className="flex items-start gap-2.5">
              <span className="mt-1 font-mono text-xs text-[#39ff88]">▸</span>
              <span>{madde}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Klasör Ana İçeriği */}
      <div className="space-y-6">{children}</div>

      {/* Altta Kapalı Gelen "Detayları göster" Bölümleri */}
      {detayBolumleri.length > 0 && (
        <section aria-label="Ek detaylar" className="mt-10 space-y-3">
          <h2 className="font-mono text-xs font-semibold uppercase tracking-wider text-slate-400">
            Derinlemesine Bilgi
          </h2>
          {detayBolumleri.map((bolum) => {
            const acikMi = Boolean(acikDetaylar[bolum.id]);
            return (
              <div
                key={bolum.id}
                className="rounded-xl border border-slate-700/80 bg-[#0b1221]/80 backdrop-blur-md"
              >
                <button
                  type="button"
                  onClick={() => detayDegistir(bolum.id)}
                  aria-expanded={acikMi}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition hover:text-[#22d3ee] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#22d3ee]"
                >
                  <span className="font-mono text-sm font-semibold text-slate-100">
                    {bolum.baslik}
                  </span>
                  <span className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-cyan-400/30 bg-cyan-950/40 px-2.5 py-1 font-mono text-xs text-[#22d3ee]">
                    <span>{acikMi ? "Detayları gizleyin" : "Detayları gösterin"}</span>
                    <span aria-hidden="true">{acikMi ? "−" : "+"}</span>
                  </span>
                </button>
                {acikMi && (
                  <div className="border-t border-slate-800 px-5 py-4 text-sm leading-relaxed text-slate-300">
                    {bolum.icerik}
                  </div>
                )}
              </div>
            );
          })}
        </section>
      )}

      {/* Önceki / Sıradaki Klasör Navigasyonu */}
      <nav
        aria-label="Klasörler arası geçiş"
        className="mt-10 grid gap-3 border-t border-slate-800 pt-6 sm:grid-cols-2"
      >
        {oncekiKlasor ? (
          <Link
            href={oncekiKlasor.yol}
            className="group rounded-xl border border-slate-700/80 bg-[#0b1221]/75 p-4 transition hover:border-[#22d3ee]/60"
          >
            <div className="font-mono text-xs text-slate-400">← Önceki Klasör</div>
            <div className="mt-1 font-mono text-sm font-semibold text-slate-100 group-hover:text-[#22d3ee]">
              {oncekiKlasor.baslik}
            </div>
          </Link>
        ) : (
          <Link
            href="/"
            className="group rounded-xl border border-slate-700/80 bg-[#0b1221]/75 p-4 transition hover:border-[#22d3ee]/60"
          >
            <div className="font-mono text-xs text-slate-400">← Başlangıç</div>
            <div className="mt-1 font-mono text-sm font-semibold text-slate-100 group-hover:text-[#22d3ee]">
              Ana Sayfa & Analiz Aracı
            </div>
          </Link>
        )}

        {siradakiKlasor ? (
          <Link
            href={siradakiKlasor.yol}
            className="group rounded-xl border border-slate-700/80 bg-[#0b1221]/75 p-4 text-left sm:text-right transition hover:border-[#22d3ee]/60"
          >
            <div className="font-mono text-xs text-slate-400">Sıradaki Klasör →</div>
            <div className="mt-1 font-mono text-sm font-semibold text-slate-100 group-hover:text-[#22d3ee]">
              {siradakiKlasor.baslik}
            </div>
          </Link>
        ) : (
          <Link
            href="/#analiz-kutusu"
            className="group rounded-xl border border-[#39ff88]/40 bg-[#39ff88]/10 p-4 text-left sm:text-right transition hover:border-[#39ff88]/80"
          >
            <div className="font-mono text-xs text-[#39ff88]">Uygulamaya Geç →</div>
            <div className="mt-1 font-mono text-sm font-semibold text-slate-100">
              Şüpheli Mesajı Analiz Edin
            </div>
          </Link>
        )}
      </nav>
    </div>
  );
}
