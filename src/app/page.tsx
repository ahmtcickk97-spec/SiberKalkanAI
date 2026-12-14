"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { KLASORLER, SIMULASYON_ORNEKLERI } from "@/data/icerik";
import { MAKS_GIRDI_UZUNLUGU, type AnalizTuru } from "@/lib/kurallar";
import type { HibritAnalizSonucu } from "@/lib/hibrit";
import { useAnaliz } from "@/components/AnalizSaglayici";
import { TaramaTerminali } from "@/components/motion/TaramaTerminali";

const TUR_SECENEKLERI: ReadonlyArray<{ deger: AnalizTuru; etiket: string }> = [
  { deger: "sms", etiket: "SMS" },
  { deger: "eposta", etiket: "E-posta" },
  { deger: "baglanti", etiket: "Bağlantı" },
];

export default function AnaSayfa() {
  const router = useRouter();
  const { sonucuKaydet } = useAnaliz();

  const [metin, setMetin] = useState("");
  const [tur, setTur] = useState<AnalizTuru>("sms");
  const [yukleniyor, setYukleniyor] = useState(false);
  const [hata, setHata] = useState<string | null>(null);
  const [seciliSimulasyon, setSeciliSimulasyon] = useState<string | null>(null);

  const ornekYukle = (id: string) => {
    const bulunan = SIMULASYON_ORNEKLERI.find((o) => o.id === id);
    if (!bulunan) return;
    setMetin(bulunan.metin);
    setTur(bulunan.tur);
    setSeciliSimulasyon(bulunan.baslik);
    setHata(null);
  };

  const analizGonder = async (olay: React.FormEvent) => {
    olay.preventDefault();
    setHata(null);

    const temiz = metin.trim();
    if (!temiz) {
      setHata("Lütfen analiz etmek istediğiniz şüpheli e-posta, SMS veya bağlantıyı yapıştırın.");
      return;
    }
    if (metin.length > MAKS_GIRDI_UZUNLUGU) {
      setHata(`Metin en fazla ${MAKS_GIRDI_UZUNLUGU} karakter olabilir.`);
      return;
    }

    setYukleniyor(true);
    const baslangic = Date.now();

    try {
      const yanit = await fetch("/api/analiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ metin, tur }),
      });

      const veri = (await yanit.json()) as
        | { basarili: true; sonuc: HibritAnalizSonucu }
        | { basarili: false; hata: string };

      if (!yanit.ok || !veri.basarili) {
        setHata(
          "hata" in veri && veri.hata
            ? veri.hata
            : "Analiz sırasında beklenmeyen bir sorun oluştu. Lütfen tekrar deneyin."
        );
        setYukleniyor(false);
        return;
      }

      // Hareket azaltma kapalıysa terminal tarama adımlarının okunabilmesi için kısa geçiş süresi
      const hareketAzalt =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const gecenSure = Date.now() - baslangic;
      if (!hareketAzalt && gecenSure < 720) {
        await new Promise((coz) => window.setTimeout(coz, 720 - gecenSure));
      }

      sonucuKaydet(veri.sonuc);
      router.push("/analiz");
    } catch {
      setHata("Sunucuya ulaşılamadı. İnternet bağlantınızı kontrol edip tekrar deneyin.");
      setYukleniyor(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
      {/* Kısa Başlık Alanı */}
      <section className="text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-[#22d3ee]/35 bg-[#0b1325]/90 px-3.5 py-1 font-mono text-xs text-[#22d3ee]">
          <span className="h-2 w-2 rounded-full bg-[#39ff88]" />
          <span>$ siberkalkan --analiz</span>
        </div>

        <h1 className="mt-4 font-mono text-3xl font-extrabold tracking-tight text-slate-50 sm:text-5xl">
          Tıklamadan önce{" "}
          <span className="text-[#22d3ee] drop-shadow-[0_0_16px_rgba(34,211,238,0.35)]">
            analiz et
          </span>
        </h1>

        <p className="mx-auto mt-3 max-w-2xl text-sm text-slate-300 sm:text-base">
          Şüpheli mesaj veya bağlantıyı yapıştırın; kişisel verileriniz maskelenerek saniyeler içinde açıklanabilir risk skoru ve eylem adımları üretilsin.
        </p>
      </section>

      {/* Ana Analiz Kutusu */}
      <section
        id="analiz-kutusu"
        aria-label="Şüpheli içerik analiz formu"
        className="siber-kart mt-8 rounded-2xl border border-[#22d3ee]/35 p-5 shadow-[0_0_40px_rgba(34,211,238,0.1)] sm:p-6"
      >
        <form onSubmit={analizGonder}>
          {/* Tür Seçimi */}
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div
              role="radiogroup"
              aria-label="İçerik türü seçimi"
              className="inline-flex rounded-xl border border-slate-700/80 bg-[#060a14] p-1"
            >
              {TUR_SECENEKLERI.map((secenek) => {
                const secili = tur === secenek.deger;
                return (
                  <button
                    key={secenek.deger}
                    type="button"
                    role="radio"
                    aria-checked={secili}
                    onClick={() => setTur(secenek.deger)}
                    disabled={yukleniyor}
                    className={`rounded-lg px-3.5 py-1.5 font-mono text-xs font-semibold transition sm:text-sm ${
                      secili
                        ? "bg-[#22d3ee]/20 text-[#22d3ee] shadow-[0_0_12px_rgba(34,211,238,0.25)]"
                        : "text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    {secenek.etiket}
                  </button>
                );
              })}
            </div>

            <span
              className={`font-mono text-xs ${
                metin.length > MAKS_GIRDI_UZUNLUGU ? "text-[#ff3b5c]" : "text-slate-400"
              }`}
            >
              {metin.length} / {MAKS_GIRDI_UZUNLUGU}
            </span>
          </div>

          {/* Büyük Metin Kutusu */}
          <label htmlFor="supheli-girdi" className="sr-only">
            Şüpheli e-posta, SMS veya bağlantı
          </label>
          <textarea
            id="supheli-girdi"
            rows={5}
            value={metin}
            onChange={(e) => {
              setMetin(e.target.value);
              if (seciliSimulasyon) setSeciliSimulasyon(null);
              if (hata) setHata(null);
            }}
            disabled={yukleniyor}
            placeholder="Şüpheli e-posta, SMS veya bağlantıyı buraya yapıştır"
            className="w-full resize-y rounded-xl border border-slate-700/90 bg-[#050913]/90 p-4 text-sm leading-relaxed text-slate-100 placeholder-slate-500 transition focus:border-[#22d3ee] focus:outline-none focus:ring-2 focus:ring-[#22d3ee]/30 sm:text-base"
          />

          {/* 3 Hazır Örnek Simülasyon Butonu */}
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs text-slate-400">Hazır örnekler:</span>
            {SIMULASYON_ORNEKLERI.map((ornek) => (
              <button
                key={ornek.id}
                type="button"
                onClick={() => ornekYukle(ornek.id)}
                disabled={yukleniyor}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700/90 bg-slate-900/75 px-3 py-1.5 text-xs text-slate-200 transition hover:border-[#a78bfa]/60 hover:text-[#22d3ee] disabled:opacity-50"
              >
                <span className="rounded bg-[#a78bfa]/20 px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#a78bfa]">
                  {ornek.etiket}
                </span>
                <span>{ornek.baslik}</span>
              </button>
            ))}
          </div>

          {seciliSimulasyon && (
            <p className="mt-2 font-mono text-xs text-[#39ff88]">
              ✓ &quot;{seciliSimulasyon}&quot; simülasyonu yüklendi (.example/.test). İncelemek için &quot;Analiz et&quot; butonuna basın.
            </p>
          )}

          {hata && (
            <div
              role="alert"
              className="mt-4 rounded-xl border border-[#ff3b5c]/50 bg-[#ff3b5c]/15 px-4 py-3 text-sm text-rose-200"
            >
              <span className="mr-1.5 font-mono font-bold text-[#ff3b5c]">[HATA]</span>
              {hata}
            </div>
          )}

          {/* Analiz Et Butonu ve Tek Satır Gizlilik Notu */}
          <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-slate-400">
              <span className="font-mono font-semibold text-[#39ff88]">Gizlilik:</span>{" "}
              Girilen mesajlar sunucuda saklanmaz ve loglanmaz; bağlantılara asla istek atılmaz.
            </p>

            <div className="flex items-center gap-2">
              {metin.length > 0 && !yukleniyor && (
                <button
                  type="button"
                  onClick={() => {
                    setMetin("");
                    setSeciliSimulasyon(null);
                    setHata(null);
                  }}
                  className="rounded-xl border border-slate-700 px-3.5 py-3 font-mono text-xs text-slate-300 transition hover:border-slate-500"
                >
                  Temizle
                </button>
              )}
              <button
                type="submit"
                disabled={yukleniyor}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#22d3ee]/80 bg-[#22d3ee] px-6 py-3 font-mono text-sm font-bold text-[#070b14] shadow-[0_0_24px_rgba(34,211,238,0.35)] transition hover:bg-cyan-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#22d3ee] disabled:cursor-wait disabled:opacity-75 sm:w-auto"
              >
                <span>{yukleniyor ? "Taranıyor..." : "Analiz et"}</span>
                <span aria-hidden="true">→</span>
              </button>
            </div>
          </div>

          {/* Radar ve Sıralı Terminal Tarama Animasyonu */}
          <TaramaTerminali aktif={yukleniyor} />
        </form>
      </section>

      {/* 6 Klasör Kartı */}
      <section aria-label="Bilgi klasörleri" className="mt-10">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-mono text-sm font-bold uppercase tracking-wider text-slate-300">
            Bilgi ve İnceleme Klasörleri
          </h2>
          <span className="font-mono text-xs text-slate-400">6 Klasör</span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {KLASORLER.map((klasor) => (
            <Link
              key={klasor.yol}
              href={klasor.yol}
              className="siber-kart group flex flex-col justify-between rounded-2xl border border-slate-700/80 p-5 transition hover:border-[#22d3ee]/60 hover:shadow-[0_0_24px_rgba(34,211,238,0.12)]"
            >
              <div>
                <div className="font-mono text-xs font-semibold text-[#a78bfa]">
                  {klasor.etiket}
                </div>
                <h3 className="mt-1.5 font-mono text-lg font-bold text-slate-100 group-hover:text-[#22d3ee]">
                  {klasor.baslik}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
                  {klasor.kisaAciklama}
                </p>
              </div>
              <div className="mt-4 font-mono text-xs font-semibold text-[#22d3ee]">
                Klasörü aç →
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
