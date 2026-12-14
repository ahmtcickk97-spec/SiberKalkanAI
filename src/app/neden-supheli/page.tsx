"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { KlasorSablonu } from "@/components/KlasorSablonu";
import { useAnaliz } from "@/components/AnalizSaglayici";
import { SIMULASYON_ORNEKLERI } from "@/data/icerik";
import {
  type AnalizGerekcesi,
  analizEtKurallar,
  metniDefangEt,
} from "@/lib/kurallar";
import { SiraliKart, SiraliVurgu } from "@/components/motion/SiraliKart";

interface MetinParcasi {
  metin: string;
  vurgu?: {
    kaynak: "kural" | "llm";
    baslik: string;
    sira: number;
  };
}

function vurguluParcalaraAyir(
  orijinalMetin: string,
  gerekceler: AnalizGerekcesi[]
): MetinParcasi[] {
  const aralikli = gerekceler
    .filter(
      (g): g is AnalizGerekcesi & { aralik: { baslangic: number; bitis: number } } =>
        Boolean(
          g.aralik &&
            g.aralik.baslangic >= 0 &&
            g.aralik.bitis > g.aralik.baslangic &&
            g.aralik.bitis <= orijinalMetin.length
        )
    )
    .sort((a, b) => {
      if (a.aralik.baslangic !== b.aralik.baslangic) {
        return a.aralik.baslangic - b.aralik.baslangic;
      }
      return b.aralik.bitis - a.aralik.bitis;
    });

  // Çakışan aralıkları ele
  const secilenler: typeof aralikli = [];
  let imlec = 0;
  for (const bulgu of aralikli) {
    if (bulgu.aralik.baslangic >= imlec) {
      secilenler.push(bulgu);
      imlec = bulgu.aralik.bitis;
    }
  }

  if (secilenler.length === 0) {
    return [{ metin: metniDefangEt(orijinalMetin) }];
  }

  const parcalar: MetinParcasi[] = [];
  let sonIndeks = 0;

  secilenler.forEach((bulgu, idx) => {
    if (bulgu.aralik.baslangic > sonIndeks) {
      parcalar.push({
        metin: metniDefangEt(
          orijinalMetin.slice(sonIndeks, bulgu.aralik.baslangic)
        ),
      });
    }
    parcalar.push({
      metin: metniDefangEt(
        orijinalMetin.slice(bulgu.aralik.baslangic, bulgu.aralik.bitis)
      ),
      vurgu: {
        kaynak: bulgu.kaynak,
        baslik: bulgu.baslik,
        sira: idx,
      },
    });
    sonIndeks = bulgu.aralik.bitis;
  });

  if (sonIndeks < orijinalMetin.length) {
    parcalar.push({
      metin: metniDefangEt(orijinalMetin.slice(sonIndeks)),
    });
  }

  return parcalar;
}

export default function NedenSupheliSayfasi() {
  const { sonuc } = useAnaliz();

  const gosterilenVeri = useMemo(() => {
    if (sonuc) {
      return {
        ornekMi: false,
        metin: sonuc.girdiMetni,
        gerekceler: sonuc.gerekceler,
        motorEtiketi: sonuc.motorEtiketi,
      };
    }
    const varsayilan = SIMULASYON_ORNEKLERI[0];
    const kural = analizEtKurallar(varsayilan.metin, varsayilan.tur);
    return {
      ornekMi: true,
      metin: varsayilan.metin,
      gerekceler: kural.gerekceler,
      motorEtiketi: "Yerel Motor (Örnek Simülasyon)",
    };
  }, [sonuc]);

  const metinParcalari = useMemo(
    () => vurguluParcalaraAyir(gosterilenVeri.metin, gosterilenVeri.gerekceler),
    [gosterilenVeri]
  );

  return (
    <KlasorSablonu
      aktifYol="/neden-supheli"
      ustEtiket="KLASÖR 01 / GEREKÇELER VE KANITLAR"
      baslik="Neden Şüpheli?"
      kisacaMaddeler={[
        "Mesajdaki riskli cümleler ve bağlantılar renkli kutularla metin üzerinde doğrudan işaretlenir.",
        "Her bulgunun yanında kural motoru veya yapay zekâ kaynağı açıkça belirtilir.",
        "Bağlantılar güvenli inceleme için tıklanamaz hxxp biçiminde etkisizleştirilerek ekranda gösterilir.",
      ]}
      detayBolumleri={[
        {
          id: "etiket-farki",
          baslik: "Kural motoru ve Yapay zekâ etiketleri ne anlama geliyor?",
          icerik: (
            <p>
              <strong>Kural motoru</strong> bulguları; alan adı yapısı (eTLD+1), şifresiz bağlantı,
              aciliyet kalıpları veya kart/şifre isteme gibi kesin ve test edilebilir kurallardan üretilir.{" "}
              <strong>Yapay zekâ</strong> bulguları ise mesajın bağlamını, sosyal mühendislik tonunu ve
              dolaylı ikna taktiklerini açıklar.
            </p>
          ),
        },
        {
          id: "defang-nedir",
          baslik: "Bağlantılarda neden http yerine hxxp yazıyor?",
          icerik: (
            <p>
              Siber güvenlik raporlarında zararlı olma ihtimali bulunan adreslerin yanlışlıkla tıklanmasını
              önlemek için <code>http://</code> ifadesi <code>hxxp://</code> biçimine dönüştürülür (defanging).
              Böylece adresi güvenle okuyabilir ama yanlışlıkla açamazsınız.
            </p>
          ),
        },
      ]}
    >
      {gosterilenVeri.ornekMi && (
        <div className="rounded-xl border border-[#a78bfa]/45 bg-[#a78bfa]/10 p-4 text-xs text-purple-100 sm:text-sm">
          <span className="mr-2 rounded bg-[#a78bfa]/25 px-2 py-0.5 font-mono font-bold text-[#a78bfa]">
            ÖRNEK İNCELEME
          </span>
          Henüz kendi mesajınızı analiz etmediniz; aşağıda simülasyon mesajının gerekçe vurguları gösteriliyor.{" "}
          <Link href="/#analiz-kutusu" className="font-mono font-semibold text-[#22d3ee] underline">
            Kendi mesajınızı analiz edin →
          </Link>
        </div>
      )}

      {/* Metin Üzerinde Vurgulanan Şüpheli İfadeler */}
      <section className="siber-kart rounded-2xl border border-slate-700/80 p-5 sm:p-6">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-mono text-sm font-bold uppercase tracking-wider text-slate-200">
            Metin Üzerinde Kanıt Vurguları
          </h2>
          <div className="flex flex-wrap items-center gap-3 font-mono text-xs">
            <span className="inline-flex items-center gap-1.5 text-rose-200">
              <span className="h-2.5 w-2.5 rounded-sm border border-[#ff3b5c] bg-[#ff3b5c]/35" />
              Kural motoru
            </span>
            <span className="inline-flex items-center gap-1.5 text-purple-200">
              <span className="h-2.5 w-2.5 rounded-sm border border-[#a78bfa] bg-[#a78bfa]/35" />
              Yapay zeka
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#050913]/95 p-4 text-sm leading-7 text-slate-100 sm:text-base">
          {metinParcalari.map((parca, idx) =>
            parca.vurgu ? (
              <SiraliVurgu
                key={idx}
                sira={parca.vurgu.sira}
                kaynak={parca.vurgu.kaynak}
                baslik={parca.vurgu.baslik}
              >
                {parca.metin}
              </SiraliVurgu>
            ) : (
              <span key={idx} className="whitespace-pre-wrap break-words">
                {parca.metin}
              </span>
            )
          )}
        </div>
      </section>

      {/* Tüm Gerekçe Kartları */}
      <section aria-label="Tespit edilen tüm gerekçeler" className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-mono text-sm font-bold uppercase tracking-wider text-slate-300">
            Açıklamalı Gerekçe Listesi ({gosterilenVeri.gerekceler.length})
          </h2>
          <span className="font-mono text-xs text-slate-400">
            {gosterilenVeri.motorEtiketi}
          </span>
        </div>

        {gosterilenVeri.gerekceler.length === 0 ? (
          <div className="siber-kart rounded-xl border border-[#39ff88]/35 p-5 text-sm text-slate-200">
            Bu içerikte herhangi bir kural veya yapay zekâ risk gerekçesi tetiklenmedi.
          </div>
        ) : (
          gosterilenVeri.gerekceler.map((gerekce, idx) => (
            <SiraliKart
              key={`${gerekce.kimlik}-${idx}`}
              sira={idx}
              className="siber-kart rounded-xl border border-slate-700/80 p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-mono text-base font-bold text-slate-100">
                  {idx + 1}. {gerekce.baslik}
                </h3>
                <div className="flex items-center gap-2 font-mono text-xs">
                  <span
                    className={`rounded-md border px-2.5 py-0.5 font-semibold ${
                      gerekce.kaynak === "llm"
                        ? "border-[#a78bfa]/50 bg-[#a78bfa]/15 text-[#a78bfa]"
                        : "border-[#22d3ee]/50 bg-[#22d3ee]/15 text-[#22d3ee]"
                    }`}
                  >
                    {gerekce.kaynak === "llm" ? "Yapay zeka" : "Kural motoru"}
                  </span>
                </div>
              </div>

              <p className="mt-2 text-sm leading-relaxed text-slate-300">
                {gerekce.aciklama}
              </p>

              <div className="mt-3 break-all rounded-lg border border-slate-800 bg-[#050913] px-3 py-2 font-mono text-xs text-[#ff9f1c]">
                Eşleşen Kanıt: &quot;{metniDefangEt(gerekce.kanit)}&quot;
              </div>
            </SiraliKart>
          ))
        )}
      </section>
    </KlasorSablonu>
  );
}
