import React from "react";
import Link from "next/link";

export function YasalUyariBandi() {
  return (
    <div
      role="note"
      aria-label="Yardımcı araç uyarısı"
      className="border-b border-[#ff9f1c]/25 bg-[#ff9f1c]/10 px-4 py-2 text-center text-xs text-amber-200 print:border-slate-300 print:bg-white print:text-slate-700"
    >
      <span className="mr-1.5 font-mono font-semibold text-[#ff9f1c] print:text-slate-900">
        [UYARI]
      </span>
      Sonuçlar yardımcı niteliktedir, kesin güvenlik garantisi vermez. Şüpheli durumda bilgi işlem birimine veya bankanıza danışın.
    </div>
  );
}

export function Footer() {
  return (
    <footer className="mt-16 border-t border-cyan-400/20 bg-[#050811]/90 py-8 text-slate-300 print:mt-8 print:border-slate-300 print:bg-white print:text-slate-700">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid gap-6 md:grid-cols-2 md:items-center">
          <div>
            <p className="font-mono text-sm font-semibold text-slate-100 print:text-slate-900">
              Hazırlayan: Ahmet Çiçek — Zeytinburnu Gençlik Merkezi 3. Dönem Yapay Zeka Atölyesi
            </p>
            <p className="mt-2 text-xs leading-relaxed text-slate-400 print:text-slate-600">
              SiberKalkanAI eğitim ve ön farkındalık amaçlı siber risk analizi aracıdır. Oltalama içeriği üretmek için
              tasarlanmamıştır; yalnızca analiz eder. Uygulamadaki hazır senaryolar tamamen sentetik simülasyondur (.example / .test).
              Girilen mesajlar ve yüklenen dosyalar sunucuda saklanmaz, loglanmaz ve bağlantılara sunucudan istek gönderilmez.
            </p>
          </div>

          <div className="flex flex-wrap gap-3 text-xs font-mono md:justify-end print:hidden">
            <Link
              href="/ne-yapmali"
              className="rounded-md border border-slate-700/80 bg-slate-900/60 px-3 py-1.5 text-slate-300 transition hover:border-[#22d3ee]/50 hover:text-[#22d3ee]"
            >
              USOM İhbar Rehberi
            </Link>
            <Link
              href="/nasil-calisir"
              className="rounded-md border border-slate-700/80 bg-slate-900/60 px-3 py-1.5 text-slate-300 transition hover:border-[#22d3ee]/50 hover:text-[#22d3ee]"
            >
              Gizlilik & Sınırlılıklar
            </Link>
            <Link
              href="/oltayi-fark-et"
              className="rounded-md border border-slate-700/80 bg-slate-900/60 px-3 py-1.5 text-slate-300 transition hover:border-[#39ff88]/50 hover:text-[#39ff88]"
            >
              Oltayı Fark Edin Sınavı
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
