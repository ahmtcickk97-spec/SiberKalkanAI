"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/Logo";
import { KLASORLER } from "@/data/icerik";

export function Navbar() {
  const pathname = usePathname();
  const [klasorMenuAcik, setKlasorMenuAcik] = useState(false);
  const [mobilMenuAcik, setMobilMenuAcik] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setKlasorMenuAcik(false);
    setMobilMenuAcik(false);
  }, [pathname]);

  useEffect(() => {
    const disariTiklama = (olay: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(olay.target as Node)) {
        setKlasorMenuAcik(false);
      }
    };
    const klavyeKontrol = (olay: KeyboardEvent) => {
      if (olay.key === "Escape") {
        setKlasorMenuAcik(false);
        setMobilMenuAcik(false);
      }
    };
    document.addEventListener("mousedown", disariTiklama);
    document.addEventListener("keydown", klavyeKontrol);
    return () => {
      document.removeEventListener("mousedown", disariTiklama);
      document.removeEventListener("keydown", klavyeKontrol);
    };
  }, []);

  return (
    <header className="sticky top-0 z-40 border-b border-cyan-400/20 bg-[#070b14]/85 backdrop-blur-md print:hidden">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        <Link
          href="/"
          className="rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-[#22d3ee]"
          aria-label="SiberKalkan AI Ana Sayfa"
        >
          <Logo boyut="orta" />
        </Link>

        {/* Masaüstü Menü */}
        <nav className="hidden items-center gap-4 md:flex" aria-label="Ana menü">
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setKlasorMenuAcik((onceki) => !onceki)}
              aria-expanded={klasorMenuAcik}
              aria-haspopup="true"
              className="inline-flex items-center gap-2 rounded-lg border border-slate-700/80 bg-slate-900/70 px-3.5 py-2 font-mono text-sm text-slate-200 transition hover:border-[#22d3ee]/60 hover:text-[#22d3ee] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#22d3ee]"
            >
              <span>Klasörler</span>
              <svg
                className={`h-4 w-4 transition-transform ${
                  klasorMenuAcik ? "rotate-180 text-[#22d3ee]" : ""
                }`}
                viewBox="0 0 20 20"
                fill="currentColor"
                aria-hidden="true"
              >
                <path
                  fillRule="evenodd"
                  d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
                  clipRule="evenodd"
                />
              </svg>
            </button>

            {klasorMenuAcik && (
              <div
                role="menu"
                className="absolute right-0 mt-2 w-80 rounded-xl border border-cyan-400/30 bg-[#0b1221]/95 p-2 shadow-[0_12px_40px_rgba(0,0,0,0.65)] backdrop-blur-xl"
              >
                {KLASORLER.map((klasor) => {
                  const aktif = pathname === klasor.yol;
                  return (
                    <Link
                      key={klasor.yol}
                      href={klasor.yol}
                      role="menuitem"
                      className={`block rounded-lg px-3 py-2.5 transition ${
                        aktif
                          ? "border border-cyan-400/40 bg-cyan-950/50 text-[#22d3ee]"
                          : "text-slate-200 hover:bg-slate-800/70 hover:text-[#22d3ee]"
                      }`}
                    >
                      <div className="flex items-center justify-between font-mono text-xs text-[#a78bfa]">
                        <span>{klasor.etiket}</span>
                        {aktif && <span className="text-[#39ff88]">Aktif</span>}
                      </div>
                      <div className="mt-0.5 text-sm font-semibold">
                        {klasor.baslik}
                      </div>
                      <div className="mt-0.5 text-xs text-slate-400">
                        {klasor.kisaAciklama}
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>

          <Link
            href="/#analiz-kutusu"
            className="inline-flex items-center gap-2 rounded-lg border border-[#22d3ee]/60 bg-[#22d3ee]/15 px-4 py-2 font-mono text-sm font-semibold text-[#22d3ee] shadow-[0_0_15px_rgba(34,211,238,0.18)] transition hover:bg-[#22d3ee]/25 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#22d3ee]"
          >
            <span>$ Analiz Edin</span>
          </Link>
        </nav>

        {/* Mobil Hamburger Butonu */}
        <button
          type="button"
          onClick={() => setMobilMenuAcik((onceki) => !onceki)}
          aria-expanded={mobilMenuAcik}
          aria-label="Menüyü açın veya kapatın"
          className="inline-flex items-center justify-center rounded-lg border border-slate-700 bg-slate-900/70 p-2 text-slate-200 hover:border-[#22d3ee]/60 hover:text-[#22d3ee] md:hidden"
        >
          {mobilMenuAcik ? (
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          ) : (
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          )}
        </button>
      </div>

      {/* Mobil Açılır Menü */}
      {mobilMenuAcik && (
        <nav
          aria-label="Mobil menü"
          className="border-t border-cyan-400/20 bg-[#070b14]/95 px-4 py-4 md:hidden"
        >
          <div className="mb-3">
            <Link
              href="/#analiz-kutusu"
              className="flex w-full items-center justify-center rounded-lg border border-[#22d3ee]/60 bg-[#22d3ee]/15 px-4 py-2.5 font-mono text-sm font-semibold text-[#22d3ee]"
            >
              $ Analiz Edin
            </Link>
          </div>
          <div className="mb-1.5 font-mono text-xs uppercase tracking-wider text-slate-400">
            Bilgi Klasörleri
          </div>
          <div className="grid gap-1.5">
            {KLASORLER.map((klasor) => {
              const aktif = pathname === klasor.yol;
              return (
                <Link
                  key={klasor.yol}
                  href={klasor.yol}
                  className={`rounded-lg px-3 py-2 text-sm ${
                    aktif
                      ? "border border-cyan-400/40 bg-cyan-950/40 font-semibold text-[#22d3ee]"
                      : "text-slate-200 hover:bg-slate-800/60"
                  }`}
                >
                  <span className="mr-2 font-mono text-xs text-[#a78bfa]">
                    0{klasor.sira}
                  </span>
                  {klasor.baslik}
                </Link>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
}
