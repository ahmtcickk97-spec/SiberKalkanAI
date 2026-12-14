"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { KLASORLER, SIMULASYON_ORNEKLERI } from "@/data/icerik";
import { MAKS_GIRDI_UZUNLUGU, type AnalizTuru } from "@/lib/kurallar";
import {
  MAKS_IKILI_DOSYA_BAYT,
  MAKS_METIN_DOSYA_BAYT,
} from "@/lib/dosya";
import type { HibritAnalizSonucu } from "@/lib/hibrit";
import { useAnaliz } from "@/components/AnalizSaglayici";
import { TaramaTerminali } from "@/components/motion/TaramaTerminali";

const TUR_SECENEKLERI: ReadonlyArray<{ deger: AnalizTuru; etiket: string }> = [
  { deger: "sms", etiket: "SMS" },
  { deger: "eposta", etiket: "E-posta" },
  { deger: "baglanti", etiket: "Bağlantı" },
];

type SeciliEk =
  | {
      tur: "ikili";
      ad: string;
      mimeType: string;
      base64Veri: string;
      boyutBayt: number;
      onizlemeUrl: string | null;
    }
  | {
      tur: "metin";
      ad: string;
      icerik: string;
      boyutBayt: number;
    };

function boyutuBicimlendir(bayt: number): string {
  if (bayt < 1024) return `${bayt} B`;
  if (bayt < 1024 * 1024) return `${(bayt / 1024).toFixed(1)} KB`;
  return `${(bayt / (1024 * 1024)).toFixed(2)} MB`;
}

function dosyayiDataUrlOku(dosya: Blob): Promise<string> {
  return new Promise((coz, reddet) => {
    const okuyucu = new FileReader();
    okuyucu.onload = () => {
      if (typeof okuyucu.result === "string") {
        coz(okuyucu.result);
      } else {
        reddet(new Error("Dosya okunamadı."));
      }
    };
    okuyucu.onerror = () => reddet(new Error("Dosya okuma hatası."));
    okuyucu.readAsDataURL(dosya);
  });
}

/**
 * Yüksek çözünürlüklü telefon fotoğraflarını veya büyük ekran görüntülerini
 * sunucu sınırına takılmaması için istemcide okunabilirliği koruyarak küçültür.
 */
async function gorseliOptimizeEt(dosya: File): Promise<{
  mimeType: string;
  dataUrl: string;
  boyutBayt: number;
}> {
  const orijinalDataUrl = await dosyayiDataUrlOku(dosya);

  // 1.4 MB altındaki görselleri olduğu gibi koru
  if (dosya.size <= 1_400_000) {
    return {
      mimeType: dosya.type,
      dataUrl: orijinalDataUrl,
      boyutBayt: dosya.size,
    };
  }

  return new Promise((coz, reddet) => {
    const img = new window.Image();
    img.onload = () => {
      const maksKenar = 1600;
      let genislik = img.width;
      let yukseklik = img.height;

      if (genislik > maksKenar || yukseklik > maksKenar) {
        const oran = Math.min(maksKenar / genislik, maksKenar / yukseklik);
        genislik = Math.round(genislik * oran);
        yukseklik = Math.round(yukseklik * oran);
      }

      const canvas = document.createElement("canvas");
      canvas.width = genislik;
      canvas.height = yukseklik;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        coz({
          mimeType: dosya.type,
          dataUrl: orijinalDataUrl,
          boyutBayt: dosya.size,
        });
        return;
      }

      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, genislik, yukseklik);
      ctx.drawImage(img, 0, 0, genislik, yukseklik);

      const ciktiDataUrl = canvas.toDataURL("image/jpeg", 0.85);
      const base64Govde = ciktiDataUrl.split(",")[1] ?? "";
      const yaklasikBayt = Math.floor((base64Govde.length * 3) / 4);

      coz({
        mimeType: "image/jpeg",
        dataUrl: ciktiDataUrl,
        boyutBayt: yaklasikBayt,
      });
    };
    img.onerror = () => reddet(new Error("Görsel işlenemedi."));
    img.src = orijinalDataUrl;
  });
}

export default function AnaSayfa() {
  const router = useRouter();
  const { sonucuKaydet } = useAnaliz();
  const dosyaInputRef = useRef<HTMLInputElement>(null);

  const [metin, setMetin] = useState("");
  const [tur, setTur] = useState<AnalizTuru>("sms");
  const [seciliEk, setSeciliEk] = useState<SeciliEk | null>(null);
  const [surukleniyor, setSurukleniyor] = useState(false);
  const [dosyaIsleniyor, setDosyaIsleniyor] = useState(false);
  const [yukleniyor, setYukleniyor] = useState(false);
  const [hata, setHata] = useState<string | null>(null);
  const [seciliSimulasyon, setSeciliSimulasyon] = useState<string | null>(null);

  const ornekYukle = (id: string) => {
    const bulunan = SIMULASYON_ORNEKLERI.find((o) => o.id === id);
    if (!bulunan) return;
    setMetin(bulunan.metin);
    setTur(bulunan.tur);
    setSeciliEk(null);
    setSeciliSimulasyon(bulunan.baslik);
    setHata(null);
  };

  const dosyaIsle = async (dosya: File) => {
    setHata(null);
    setSeciliSimulasyon(null);

    const ad = dosya.name || "ekran-goruntusu.png";
    const kucukAd = ad.toLowerCase();
    const mime = (dosya.type || "").toLowerCase();

    // 1) Görsel dosyaları (PNG, JPG, WEBP, GIF)
    if (
      mime === "image/png" ||
      mime === "image/jpeg" ||
      mime === "image/webp" ||
      mime === "image/gif"
    ) {
      if (dosya.size > 12 * 1024 * 1024) {
        setHata("Görsel dosyası en fazla 12 MB olabilir.");
        return;
      }
      setDosyaIsleniyor(true);
      try {
        const optimize = await gorseliOptimizeEt(dosya);
        if (optimize.boyutBayt > MAKS_IKILI_DOSYA_BAYT) {
          setHata("Görsel sıkıştırılmasına rağmen 3 MB sınırını aşıyor. Lütfen yalnızca mesaj kısmını kırparak yükleyin.");
          return;
        }
        const base64Veri = optimize.dataUrl.split(",")[1] ?? "";
        setSeciliEk({
          tur: "ikili",
          ad,
          mimeType: optimize.mimeType,
          base64Veri,
          boyutBayt: optimize.boyutBayt,
          onizlemeUrl: optimize.dataUrl,
        });
      } catch {
        setHata("Görsel okunurken bir hata oluştu. Lütfen farklı bir ekran görüntüsü deneyin.");
      } finally {
        setDosyaIsleniyor(false);
      }
      return;
    }

    // 2) PDF Belgesi
    if (mime === "application/pdf" || kucukAd.endsWith(".pdf")) {
      if (dosya.size > MAKS_IKILI_DOSYA_BAYT) {
        setHata("PDF belgesi en fazla 3 MB olabilir.");
        return;
      }
      setDosyaIsleniyor(true);
      try {
        const dataUrl = await dosyayiDataUrlOku(dosya);
        const base64Veri = dataUrl.split(",")[1] ?? "";
        setSeciliEk({
          tur: "ikili",
          ad,
          mimeType: "application/pdf",
          base64Veri,
          boyutBayt: dosya.size,
          onizlemeUrl: null,
        });
      } catch {
        setHata("PDF dosyası okunamadı.");
      } finally {
        setDosyaIsleniyor(false);
      }
      return;
    }

    // 3) Metin / E-posta dosyaları (.eml, .txt, .html, .htm)
    if (
      kucukAd.endsWith(".eml") ||
      kucukAd.endsWith(".txt") ||
      kucukAd.endsWith(".html") ||
      kucukAd.endsWith(".htm") ||
      mime === "text/plain" ||
      mime === "text/html" ||
      mime === "message/rfc822"
    ) {
      if (dosya.size > MAKS_METIN_DOSYA_BAYT) {
        setHata("E-posta veya metin dosyası en fazla 512 KB olabilir.");
        return;
      }
      setDosyaIsleniyor(true);
      try {
        const icerik = await dosya.text();
        if (!icerik.trim()) {
          setHata("Seçilen metin dosyası boş görünüyor.");
          return;
        }
        if (kucukAd.endsWith(".eml")) {
          setTur("eposta");
        }
        setSeciliEk({
          tur: "metin",
          ad,
          icerik,
          boyutBayt: dosya.size,
        });
      } catch {
        setHata("Dosya metni okunamadı.");
      } finally {
        setDosyaIsleniyor(false);
      }
      return;
    }

    setHata(
      "Desteklenmeyen dosya biçimi. Lütfen ekran görüntüsü (PNG, JPG, WEBP, GIF), PDF, EML veya TXT dosyası ekleyin."
    );
  };

  const panoYapistirKontrol = (
    olay: React.ClipboardEvent<HTMLTextAreaElement>
  ) => {
    const ogeler = olay.clipboardData?.items;
    if (!ogeler) return;

    for (let i = 0; i < ogeler.length; i++) {
      const oge = ogeler[i];
      if (oge.type.startsWith("image/")) {
        const gorselDosya = oge.getAsFile();
        if (gorselDosya) {
          olay.preventDefault();
          const uzanti = gorselDosya.type.split("/")[1] || "png";
          const adlandirilmis = new File(
            [gorselDosya],
            `pano-ekran-goruntusu.${uzanti}`,
            { type: gorselDosya.type }
          );
          void dosyaIsle(adlandirilmis);
          return;
        }
      }
    }
  };

  const analizGonder = async (olay: React.FormEvent) => {
    olay.preventDefault();
    setHata(null);

    const temiz = metin.trim();
    if (!temiz && !seciliEk) {
      setHata(
        "Lütfen şüpheli mesajı/bağlantıyı kutuya yapıştırın veya bir ekran görüntüsü / dosya ekleyin."
      );
      return;
    }
    if (metin.length > MAKS_GIRDI_UZUNLUGU) {
      setHata(`Metin en fazla ${MAKS_GIRDI_UZUNLUGU} karakter olabilir.`);
      return;
    }

    setYukleniyor(true);
    const baslangic = Date.now();

    try {
      const istekGovdesi: Record<string, unknown> = {
        metin,
        tur,
      };

      if (seciliEk?.tur === "ikili") {
        istekGovdesi.ekDosya = {
          ad: seciliEk.ad,
          mimeType: seciliEk.mimeType,
          base64Veri: seciliEk.base64Veri,
        };
      } else if (seciliEk?.tur === "metin") {
        istekGovdesi.ekMetinDosyasi = {
          ad: seciliEk.ad,
          icerik: seciliEk.icerik,
        };
      }

      const yanit = await fetch("/api/analiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(istekGovdesi),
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
          Şüpheli SMS, e-posta, bağlantı metnini yapıştırın veya ekran görüntüsünü/dosyasını ekleyin; saniyeler içinde açıklanabilir risk analizi üretilsin.
        </p>
      </section>

      {/* Ana Analiz Kutusu (Sürükle-Bırak ve Ctrl+V Destekli) */}
      <section
        id="analiz-kutusu"
        aria-label="Şüpheli içerik analiz formu"
        onDragOver={(e) => {
          e.preventDefault();
          if (!yukleniyor) setSurukleniyor(true);
        }}
        onDragLeave={(e) => {
          e.preventDefault();
          setSurukleniyor(false);
        }}
        onDrop={(e) => {
          e.preventDefault();
          setSurukleniyor(false);
          if (yukleniyor) return;
          const ilkDosya = e.dataTransfer.files?.[0];
          if (ilkDosya) {
            void dosyaIsle(ilkDosya);
          }
        }}
        className={`siber-kart mt-8 rounded-2xl border p-5 transition sm:p-6 ${
          surukleniyor
            ? "border-[#39ff88] shadow-[0_0_45px_rgba(57,255,136,0.25)]"
            : "border-[#22d3ee]/35 shadow-[0_0_40px_rgba(34,211,238,0.1)]"
        }`}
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
            onPaste={panoYapistirKontrol}
            onChange={(e) => {
              setMetin(e.target.value);
              if (seciliSimulasyon) setSeciliSimulasyon(null);
              if (hata) setHata(null);
            }}
            disabled={yukleniyor}
            placeholder="Şüpheli e-posta, SMS veya bağlantıyı buraya yapıştır (veya Ctrl+V ile ekran görüntüsü yapıştır)"
            className="w-full resize-y rounded-xl border border-slate-700/90 bg-[#050913]/90 p-4 text-sm leading-relaxed text-slate-100 placeholder-slate-500 transition focus:border-[#22d3ee] focus:outline-none focus:ring-2 focus:ring-[#22d3ee]/30 sm:text-base"
          />

          {/* Ekran Görüntüsü / Fotoğraf / Dosya Yükleme Çubuğu */}
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-dashed border-slate-700/90 bg-[#050913]/70 px-3.5 py-2.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <input
                ref={dosyaInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif,application/pdf,.eml,.txt,.html,.htm"
                onChange={(e) => {
                  const secilen = e.target.files?.[0];
                  if (secilen) {
                    void dosyaIsle(secilen);
                  }
                  e.target.value = "";
                }}
                disabled={yukleniyor || dosyaIsleniyor}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => dosyaInputRef.current?.click()}
                disabled={yukleniyor || dosyaIsleniyor}
                className="inline-flex items-center gap-2 rounded-lg border border-[#22d3ee]/50 bg-[#22d3ee]/10 px-3 py-1.5 font-mono text-xs font-semibold text-[#22d3ee] transition hover:bg-[#22d3ee]/20 disabled:opacity-50"
              >
                <svg
                  className="h-4 w-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.8}
                    d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                  />
                </svg>
                <span>
                  {dosyaIsleniyor
                    ? "Dosya hazırlanıyor..."
                    : "Ekran Görüntüsü / Dosya Ekle"}
                </span>
              </button>

              <span className="text-xs text-slate-400">
                PNG, JPG, WEBP, PDF, EML, TXT — sürükle-bırak veya <code className="text-slate-300">Ctrl+V</code>
              </span>
            </div>
          </div>

          {/* Seçilen Görsel veya Dosya Önizleme Kartı */}
          {seciliEk && (
            <div className="mt-3 flex items-center justify-between gap-3 rounded-xl border border-[#39ff88]/45 bg-[#39ff88]/10 p-3">
              <div className="flex min-w-0 items-center gap-3">
                {seciliEk.tur === "ikili" && seciliEk.onizlemeUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={seciliEk.onizlemeUrl}
                    alt="Yüklenen ekran görüntüsü önizlemesi"
                    className="h-14 w-14 shrink-0 rounded-lg border border-slate-700 object-cover"
                  />
                ) : (
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-cyan-400/40 bg-[#070d1b] font-mono text-xs font-bold text-[#22d3ee]">
                    {seciliEk.tur === "ikili" ? "PDF" : "DOSYA"}
                  </div>
                )}

                <div className="min-w-0">
                  <div className="truncate font-mono text-xs font-bold text-slate-100 sm:text-sm">
                    {seciliEk.ad}
                  </div>
                  <div className="mt-0.5 font-mono text-[11px] text-[#39ff88]">
                    {boyutuBicimlendir(seciliEk.boyutBayt)} • Sunucuda saklanmaz, analiz sonrası bellekten silinir
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSeciliEk(null)}
                disabled={yukleniyor}
                aria-label="Eklenen dosyayı kaldır"
                className="shrink-0 rounded-lg border border-slate-700 bg-slate-900/80 px-2.5 py-1.5 font-mono text-xs text-slate-300 transition hover:border-[#ff3b5c] hover:text-[#ff3b5c]"
              >
                Kaldır ✕
              </button>
            </div>
          )}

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
              Girilen mesajlar ve yüklenen ekran görüntüleri/dosyalar sunucuda saklanmaz; bağlantılara istek atılmaz.
            </p>

            <div className="flex items-center gap-2">
              {(metin.length > 0 || seciliEk) && !yukleniyor && (
                <button
                  type="button"
                  onClick={() => {
                    setMetin("");
                    setSeciliEk(null);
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
                disabled={yukleniyor || dosyaIsleniyor}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#22d3ee]/80 bg-[#22d3ee] px-6 py-3 font-mono text-sm font-bold text-[#070b14] shadow-[0_0_24px_rgba(34,211,238,0.35)] transition hover:bg-cyan-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#22d3ee] disabled:cursor-wait disabled:opacity-75 sm:w-auto"
              >
                <span>{yukleniyor ? "Taranıyor..." : "Analiz et"}</span>
                <span aria-hidden="true">→</span>
              </button>
            </div>
          </div>

          {/* Radar ve Sıralı Terminal Tarama Animasyonu */}
          <TaramaTerminali aktif={yukleniyor} ekVarMi={Boolean(seciliEk)} />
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
