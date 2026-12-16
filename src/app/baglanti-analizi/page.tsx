"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { KlasorSablonu } from "@/components/KlasorSablonu";
import { useAnaliz } from "@/components/AnalizSaglayici";
import { UrlParcaAnimasyon } from "@/components/motion/UrlParcaAnimasyon";
import { SIMULASYON_ORNEKLERI } from "@/data/icerik";
import { analizEtUrl, urlAdaylariniCikar, type UrlAnalizDetayi } from "@/lib/kurallar";

export default function BaglantiAnaliziSayfasi() {
  const { sonuc } = useAnaliz();
  const [manuelUrl, setManuelUrl] = useState("");

  const { urlListesi, ornekModu } = useMemo((): {
    urlListesi: UrlAnalizDetayi[];
    ornekModu: boolean;
  } => {
    if (manuelUrl.trim().length >= 4) {
      const adaylar = urlAdaylariniCikar(manuelUrl.trim(), "baglanti");
      const hedef = adaylar.length > 0 ? adaylar[0].url : manuelUrl.trim();
      return {
        urlListesi: [analizEtUrl(hedef).detay],
        ornekModu: false,
      };
    }

    if (sonuc) {
      return {
        urlListesi: sonuc.urlAnalizleri,
        ornekModu: false,
      };
    }

    // Aktif analiz yoksa e-Devlet simülasyon bağlantısını örnek olarak parçala
    const varsayilan = SIMULASYON_ORNEKLERI[2];
    const adaylar = urlAdaylariniCikar(varsayilan.metin, varsayilan.tur);
    return {
      urlListesi: adaylar.map((a) => analizEtUrl(a.url, a.aralik).detay),
      ornekModu: true,
    };
  }, [sonuc, manuelUrl]);

  return (
    <KlasorSablonu
      aktifYol="/baglanti-analizi"
      ustEtiket="KLASÖR 02 / URL VE ALAN ADI PARÇALAMA"
      baslik="Bağlantı Analizi"
      kisacaMaddeler={[
        "Bağlantılar sunucudan açılmadan yalnızca metin olarak protokol, alan ve uzantıya ayrılır.",
        "Gerçek hedefi belirleyen ana alan adı (eTLD+1) resmî kurum listesiyle karşılaştırılır.",
        "Listemizde bulunmayan markalar ve alan adları şeffaflık için doğrulanmadı rozeti alır.",
      ]}
      detayBolumleri={[
        {
          id: "etld1-nedir",
          baslik: "Bir bağlantıda gerçekte hangi siteye gittiğimi nasıl anlarım (eTLD+1)?",
          icerik: (
            <p>
              Saldırganlar adresin sol tarafına güvenilir kelimeler ekler (örneğin{" "}
              <code>turkiye.gov.tr.sahte-adres.test/giris</code>). Oysa gerçekte gideceğiniz siteyi
              ilk tek eğik çizgiden (<code>/</code>) hemen önceki son alan adı ve uzantı belirler
              (bu örnekte <code>sahte-adres.test</code>).
            </p>
          ),
        },
        {
          id: "punycode-nedir",
          baslik: "Benzer harf (homoglif) ve Punycode (xn--) saldırısı nedir?",
          icerik: (
            <p>
              <code>edev1et</code> (l yerine 1 rakamı) veya Kiril alfabesindeki ikiz harfler kullanılarak
              insan gözünün fark edemeyeceği sahte alan adları tescil edilir. Tarayıcılar uluslararası
              karakterli adresleri arka planda <code>xn--</code> ile başlayan Punycode biçimine çevirir.
            </p>
          ),
        },
      ]}
    >
      {ornekModu && (
        <div className="rounded-xl border border-[#a78bfa]/45 bg-[#a78bfa]/10 p-4 text-xs text-purple-100 sm:text-sm">
          <span className="mr-2 rounded bg-[#a78bfa]/25 px-2 py-0.5 font-mono font-bold text-[#a78bfa]">
            ÖRNEK SİMÜLASYON
          </span>
          Henüz bir mesaj analiz etmediniz; aşağıda simülasyon bağlantısının parça analizi gösteriliyor.{" "}
          <Link href="/#analiz-kutusu" className="font-mono font-semibold text-[#22d3ee] underline">
            Ana sayfada tam analiz yapın →
          </Link>
        </div>
      )}

      {/* Hızlı Metin Tabanlı Bağlantı Parçalama Kutusu */}
      <section className="siber-kart rounded-2xl border border-slate-700/80 p-5">
        <label
          htmlFor="hizli-url-test"
          className="block font-mono text-xs font-semibold uppercase tracking-wider text-slate-300"
        >
          Bağlantıyı Metin Olarak Parçalayın (İstek Gönderilmez)
        </label>
        <div className="mt-2 flex flex-col gap-2 sm:flex-row">
          <input
            id="hizli-url-test"
            type="text"
            maxLength={500}
            value={manuelUrl}
            onChange={(e) => setManuelUrl(e.target.value)}
            placeholder="Örn: http://giris.turkiye-gov-iade.example/dogrula"
            className="flex-1 rounded-xl border border-slate-700 bg-[#050913] px-3.5 py-2.5 font-mono text-xs text-slate-100 placeholder-slate-500 focus:border-[#22d3ee] focus:outline-none sm:text-sm"
          />
          {manuelUrl && (
            <button
              type="button"
              onClick={() => setManuelUrl("")}
              className="rounded-xl border border-slate-700 px-4 py-2 font-mono text-xs text-slate-300 hover:border-slate-500"
            >
              Sıfırlayın
            </button>
          )}
        </div>
      </section>

      {/* Bulunan Bağlantıların Parçalanması */}
      {urlListesi.length === 0 ? (
        <div className="siber-kart rounded-2xl border border-slate-700/80 p-6 text-sm text-slate-300">
          Son analiz ettiğiniz mesajda herhangi bir web bağlantısı (URL) tespit edilmedi. Yukarıdaki kutuya
          bir bağlantı yapıştırarak parça analizini hemen deneyebilirsiniz.
        </div>
      ) : (
        urlListesi.map((detay, idx) => {
          const { markaKontrolu } = detay;
          return (
            <section
              key={`${detay.defangedUrl}-${idx}`}
              className="siber-kart space-y-5 rounded-2xl border border-[#22d3ee]/30 p-5 sm:p-6"
            >
              {/* Etkisizleştirilmiş (Defanged) Bağlantı Başlığı — ASLA <a> etiketi değil */}
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-xs text-slate-400">
                    ETKİSİZLEŞTİRİLMİŞ BAĞLANTI #{idx + 1} (TIKLANAMAZ)
                  </span>

                  {/* Marka Doğrulama Rozeti */}
                  {markaKontrolu.durum === "dogrulandi" && (
                    <span className="rounded-full border border-[#39ff88]/60 bg-[#39ff88]/15 px-3 py-1 font-mono text-xs font-bold text-[#39ff88]">
                      ✓ Resmî Alan Doğrulandı
                    </span>
                  )}
                  {markaKontrolu.durum === "taklit" && (
                    <span className="rounded-full border border-[#ff3b5c]/70 bg-[#ff3b5c]/15 px-3 py-1 font-mono text-xs font-bold text-[#ff3b5c]">
                      ✕ Resmî Alan Taklidi!
                    </span>
                  )}
                  {markaKontrolu.durum === "dogrulanmadi" && (
                    <span className="rounded-full border border-[#ff9f1c]/60 bg-[#ff9f1c]/15 px-3 py-1 font-mono text-xs font-bold text-[#ff9f1c]">
                      ? Doğrulanmadı
                    </span>
                  )}
                </div>

                <code className="mt-2 block break-all rounded-xl border border-slate-800 bg-[#050913] p-3.5 font-mono text-xs text-slate-100 sm:text-sm">
                  {detay.defangedUrl}
                </code>
              </div>

              {/* Sıralı URL Parça Kutuları */}
              <UrlParcaAnimasyon detay={detay} />

              {/* Resmî Alan Adı Karşılaştırma Kutusu */}
              <div
                className={`rounded-xl border p-4 text-xs sm:text-sm ${
                  markaKontrolu.durum === "taklit"
                    ? "border-[#ff3b5c]/50 bg-[#ff3b5c]/10 text-rose-100"
                    : markaKontrolu.durum === "dogrulandi"
                    ? "border-[#39ff88]/45 bg-[#39ff88]/10 text-emerald-100"
                    : "border-slate-700 bg-[#070d1b] text-slate-300"
                }`}
              >
                <div className="font-mono font-bold">
                  Marka / Kurum Alan Adı Kontrolü:
                </div>
                <p className="mt-1 leading-relaxed">{markaKontrolu.benzerlikNotu}</p>

                {markaKontrolu.resmiAlanlar.length > 0 && (
                  <div className="mt-3 grid gap-2 border-t border-white/10 pt-3 font-mono text-xs sm:grid-cols-2">
                    <div>
                      <span className="text-slate-400">Bağlantıdaki eTLD+1: </span>
                      <span className="font-bold text-white">{detay.parcalar.etld1}</span>
                    </div>
                    <div>
                      <span className="text-slate-400">Gerçek Resmî Adres: </span>
                      <span className="font-bold text-[#39ff88]">
                        {markaKontrolu.resmiAlanlar.join(", ")}
                      </span>
                    </div>
                    <div className="sm:col-span-2 text-[11px] text-slate-400">
                      Kaynak: {markaKontrolu.kaynak} • Son Kontrol: {markaKontrolu.sonKontrol}
                    </div>
                  </div>
                )}
              </div>
            </section>
          );
        })
      )}
    </KlasorSablonu>
  );
}
