"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAnaliz } from "@/components/AnalizSaglayici";
import { RiskGosterge } from "@/components/motion/RiskGosterge";
import { SiraliKart } from "@/components/motion/SiraliKart";
import { metniDefangEt } from "@/lib/kurallar";

export default function AnalizSonucSayfasi() {
  const router = useRouter();
  const { sonuc, yuklendi } = useAnaliz();

  useEffect(() => {
    if (yuklendi && !sonuc) {
      router.replace("/");
    }
  }, [yuklendi, sonuc, router]);

  if (!yuklendi || !sonuc) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center font-mono text-sm text-slate-400">
        Analiz verisi kontrol ediliyor...
      </div>
    );
  }

  const enOnemliUcNeden = sonuc.gerekceler.slice(0, 3);
  const simdiNeYapAdimlari = sonuc.oneriler.slice(0, 3);

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-10">
      {/* Yazdırma / PDF Başlığı (yalnızca print modunda görünür) */}
      <div className="mb-6 hidden border-b border-slate-400 pb-4 print:block">
        <h1 className="font-mono text-xl font-bold text-black">
          SiberKalkan AI — Siber Risk Analiz Raporu
        </h1>
        <p className="mt-1 text-xs text-slate-600">
          Oluşturulma Zamanı: {new Date(sonuc.analizZamani).toLocaleString("tr-TR")} | Motor:{" "}
          {sonuc.motorEtiketi}
        </p>
      </div>

      {/* Üst Eylem Çubuğu */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 print:hidden">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900/70 px-3.5 py-2 font-mono text-xs text-slate-200 transition hover:border-[#22d3ee]/60 hover:text-[#22d3ee]"
        >
          <span>← Yeni analiz yapın</span>
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`rounded-lg border px-3 py-1.5 font-mono text-xs font-semibold ${
              sonuc.calismaModu === "hibrit"
                ? "border-[#a78bfa]/50 bg-[#a78bfa]/15 text-[#a78bfa]"
                : "border-[#22d3ee]/50 bg-[#22d3ee]/15 text-[#22d3ee]"
            }`}
          >
            {sonuc.motorEtiketi}
          </span>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#22d3ee]/60 bg-[#22d3ee]/15 px-3.5 py-2 font-mono text-xs font-semibold text-[#22d3ee] transition hover:bg-[#22d3ee]/25"
          >
            <span>Raporu yazdırın / PDF</span>
          </button>
        </div>
      </div>

      {/* Ana Risk Özeti Kartı */}
      <section
        aria-label="Risk skoru ve özet"
        className="siber-kart rounded-2xl border border-[#22d3ee]/35 p-6 shadow-[0_0_32px_rgba(34,211,238,0.1)] sm:p-8"
      >
        <div className="grid items-center gap-6 md:grid-cols-[260px_1fr]">
          <RiskGosterge skor={sonuc.skor} seviye={sonuc.seviye} />

          <div>
            <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
              <span className="rounded bg-slate-800 px-2.5 py-1 text-[#22d3ee] print:border print:border-slate-400 print:bg-white print:text-black">
                Tür: {sonuc.tur === "eposta" ? "E-posta" : sonuc.tur === "baglanti" ? "Bağlantı" : "SMS"}
              </span>
              {sonuc.ekBilgisi && (
                <span className="rounded border border-[#39ff88]/40 bg-[#39ff88]/10 px-2.5 py-1 text-[#39ff88] print:border-slate-400 print:bg-white print:text-black">
                  Ek:{" "}
                  {sonuc.ekBilgisi.kategori === "gorsel"
                    ? "Ekran Görüntüsü"
                    : sonuc.ekBilgisi.kategori === "belge"
                    ? "PDF Belgesi"
                    : "Dosya"}{" "}
                  ({sonuc.ekBilgisi.dosyaAdi})
                </span>
              )}
              <span className="rounded bg-slate-800 px-2.5 py-1 text-slate-200 print:border print:border-slate-400 print:bg-white print:text-black">
                {sonuc.sahtecilikTuru}
              </span>
            </div>

            <h1 className="mt-3 font-mono text-xl font-bold text-slate-50 sm:text-2xl print:text-black">
              Analiz Özeti
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-200 sm:text-base print:text-slate-800">
              {sonuc.ozet}
            </p>

            {/* Alt skorlar ve gizlilik maskeleme notu */}
            <div className="mt-4 flex flex-wrap gap-3 font-mono text-xs text-slate-400 print:text-slate-700">
              <span>Kural Skoru: {sonuc.kuralSkoru}/100</span>
              {sonuc.llmSkoru !== null && (
                <span>• Yapay Zekâ Skoru: {sonuc.llmSkoru}/100</span>
              )}
            </div>

            {sonuc.maskeleme.ozetNotu && (
              <div className="mt-3 rounded-lg border border-[#39ff88]/40 bg-[#39ff88]/10 px-3.5 py-2 font-mono text-xs text-[#39ff88] print:border-slate-400 print:bg-slate-100 print:text-black">
                🔒 {sonuc.maskeleme.ozetNotu}
              </div>
            )}
          </div>
        </div>

        {/* Motorlar Farklı Görüşte Uyarısı (>30 puan fark) */}
        {sonuc.celiskiUyarisi && sonuc.celiskiAciklamasi && (
          <div
            role="alert"
            className="mt-6 rounded-xl border border-[#ff9f1c]/60 bg-[#ff9f1c]/15 p-4 text-sm text-amber-100 print:border-slate-600 print:bg-slate-100 print:text-black"
          >
            <div className="font-mono text-xs font-bold uppercase tracking-wider text-[#ff9f1c] print:text-black">
              ⚠ Motorlar farklı görüşte
            </div>
            <p className="mt-1 leading-relaxed">{sonuc.celiskiAciklamasi}</p>
          </div>
        )}
      </section>

      {/* En Önemli 3 Neden & Şimdi Ne Yap */}
      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        {/* En Önemli 3 Neden */}
        <section
          aria-label="En önemli üç neden"
          className="siber-kart rounded-2xl border border-slate-700/80 p-6"
        >
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-mono text-lg font-bold text-slate-100 print:text-black">
              En Önemli 3 Neden
            </h2>
            <span className="font-mono text-xs text-slate-400">
              Toplam {sonuc.gerekceler.length} bulgu
            </span>
          </div>

          {enOnemliUcNeden.length === 0 ? (
            <div className="rounded-xl border border-[#39ff88]/30 bg-[#39ff88]/10 p-4 text-sm text-slate-200 print:border-slate-300 print:text-black">
              Metin veya bağlantıda bilinen oltalama kurallarını tetikleyen belirgin bir şüpheli ifade saptanmadı.
              Yine de göndericiyi bağımsız kanaldan teyit etmeniz önerilir.
            </div>
          ) : (
            <div className="space-y-3">
              {enOnemliUcNeden.map((neden, idx) => (
                <SiraliKart
                  key={`${neden.kimlik}-${idx}`}
                  sira={idx}
                  className="rounded-xl border border-slate-700/90 bg-[#070d1b]/90 p-4 print:border-slate-300 print:bg-white"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-sm font-bold text-slate-100 print:text-black">
                      {idx + 1}. {neden.baslik}
                    </span>
                    <span
                      className={`rounded px-2 py-0.5 font-mono text-[11px] font-semibold ${
                        neden.kaynak === "llm"
                          ? "bg-[#a78bfa]/20 text-[#a78bfa]"
                          : "bg-[#22d3ee]/20 text-[#22d3ee]"
                      } print:border print:border-slate-400 print:text-black`}
                    >
                      {neden.kaynak === "llm" ? "Yapay zeka" : "Kural motoru"}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-300 sm:text-sm print:text-slate-700">
                    {neden.aciklama}
                  </p>
                  <div className="mt-2 break-all rounded bg-slate-900/90 px-2.5 py-1.5 font-mono text-xs text-[#ff9f1c] print:bg-slate-100 print:text-black">
                    Kanıt: &quot;{metniDefangEt(neden.kanit)}&quot;
                  </div>
                </SiraliKart>
              ))}
            </div>
          )}
        </section>

        {/* Şimdi Ne Yap (3 Adım) */}
        <section
          aria-label="Şimdi ne yapmalısınız"
          className="siber-kart rounded-2xl border border-slate-700/80 p-6"
        >
          <h2 className="mb-4 font-mono text-lg font-bold text-slate-100 print:text-black">
            Şimdi Ne Yapmalısınız? (3 Adım)
          </h2>

          <ol className="space-y-3">
            {simdiNeYapAdimlari.map((adim, idx) => (
              <li
                key={idx}
                className="flex items-start gap-3 rounded-xl border border-slate-700/80 bg-[#070d1b]/90 p-4 print:border-slate-300 print:bg-white"
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#39ff88]/50 bg-[#39ff88]/15 font-mono text-xs font-bold text-[#39ff88] print:border-slate-700 print:text-black">
                  0{idx + 1}
                </span>
                <p className="text-sm leading-relaxed text-slate-200 print:text-slate-800">
                  {adim}
                </p>
              </li>
            ))}
          </ol>
        </section>
      </div>

      {/* Ekran görüntüsü / dosya analizi yapıldıysa okunan metni ekranda da göster; yazdırmada tüm metinler gösterilir */}
      <section
        className={`mt-6 rounded-2xl border border-slate-700/80 p-5 ${
          sonuc.ekBilgisi ? "siber-kart block" : "hidden print:block"
        }`}
      >
        <h2 className="font-mono text-sm font-bold text-slate-100 print:text-black">
          {sonuc.ekBilgisi
            ? "Görselden / Dosyadan Okunan İçerik (Bağlantılar Etkisizleştirilmiş)"
            : "İncelenen İçerik (Bağlantılar Etkisizleştirilmiş)"}
        </h2>
        <p className="mt-2 whitespace-pre-wrap break-words rounded-xl border border-slate-800 bg-[#050913] p-3.5 font-mono text-xs leading-relaxed text-slate-200 print:border-slate-300 print:bg-white print:text-slate-800">
          {metniDefangEt(sonuc.girdiMetni)}
        </p>
      </section>

      {/* İlgili Klasörlere Bağlantılar */}
      <section aria-label="Detaylı inceleme klasörleri" className="mt-8 print:hidden">
        <h2 className="mb-3 font-mono text-xs font-bold uppercase tracking-wider text-slate-400">
          Detaylı İnceleme Klasörleri
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Link
            href="/neden-supheli"
            className="siber-kart rounded-xl border border-slate-700/80 p-4 transition hover:border-[#22d3ee]/60"
          >
            <div className="font-mono text-xs text-[#22d3ee]">01 / GEREKÇELER</div>
            <div className="mt-1 font-mono text-sm font-bold text-slate-100">
              Neden Şüpheli? ({sonuc.gerekceler.length})
            </div>
            <div className="mt-1 text-xs text-slate-400">
              Metin üzerindeki tüm vurguları görün →
            </div>
          </Link>

          <Link
            href="/baglanti-analizi"
            className="siber-kart rounded-xl border border-slate-700/80 p-4 transition hover:border-[#22d3ee]/60"
          >
            <div className="font-mono text-xs text-[#22d3ee]">02 / URL PARÇALAMA</div>
            <div className="mt-1 font-mono text-sm font-bold text-slate-100">
              Bağlantı Analizi ({sonuc.urlAnalizleri.length})
            </div>
            <div className="mt-1 text-xs text-slate-400">
              Alan adı ve uzantıyı parça parça inceleyin →
            </div>
          </Link>

          <Link
            href="/ne-yapmali"
            className="siber-kart rounded-xl border border-slate-700/80 p-4 transition hover:border-[#39ff88]/60"
          >
            <div className="font-mono text-xs text-[#39ff88]">03 / EYLEM REHBERİ</div>
            <div className="mt-1 font-mono text-sm font-bold text-slate-100">
              Ne Yapmalı & USOM
            </div>
            <div className="mt-1 text-xs text-slate-400">
              Acil müdahale ve resmî ihbar kanalları →
            </div>
          </Link>

          <Link
            href="/oltalama-turleri"
            className="siber-kart rounded-xl border border-slate-700/80 p-4 transition hover:border-[#a78bfa]/60"
          >
            <div className="font-mono text-xs text-[#a78bfa]">04 / TEHDİT KALIPLARI</div>
            <div className="mt-1 font-mono text-sm font-bold text-slate-100">
              Oltalama Türleri
            </div>
            <div className="mt-1 text-xs text-slate-400">
              Benzer dolandırıcılık kalıplarını tanıyın →
            </div>
          </Link>
        </div>
      </section>
    </div>
  );
}
