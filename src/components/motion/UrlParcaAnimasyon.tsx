import React from "react";
import type { UrlAnalizDetayi, UrlParcaTuru } from "@/lib/kurallar";

interface UrlParcaAnimasyonProps {
  detay: UrlAnalizDetayi;
}

interface ParcaKutusu {
  anahtar: UrlParcaTuru;
  etiket: string;
  deger: string;
  ornekNot: string;
}

/**
 * URL parçalarını sırayla ayırarak gösterir; sorunlu parçalar kırmızı vurgulanır ve bir kez yanıp söner.
 * Hiçbir parça tıklanabilir bağlantı (<a>) olarak render edilmez.
 */
export function UrlParcaAnimasyon({ detay }: UrlParcaAnimasyonProps) {
  const { parcalar, sorunluParcalar } = detay;
  const sorunHaritasi = new Map<UrlParcaTuru, string>();
  for (const s of sorunluParcalar) {
    if (!sorunHaritasi.has(s.parca)) {
      sorunHaritasi.set(s.parca, s.neden);
    }
  }

  const gosterilecekProtokol =
    parcalar.protokol === "https"
      ? "hxxps:// (HTTPS)"
      : parcalar.protokol === "http"
      ? "hxxp:// (HTTP - Şifresiz)"
      : "Belirtilmemiş";

  const kutular: ParcaKutusu[] = [
    {
      anahtar: "protokol",
      etiket: "Protokol",
      deger: gosterilecekProtokol,
      ornekNot: "İletişim şifrelemesi",
    },
  ];

  if (parcalar.kullaniciBilgisi) {
    kutular.push({
      anahtar: "kullaniciBilgisi",
      etiket: "Kullanıcı (@) Hilesi",
      deger: `${parcalar.kullaniciBilgisi}@`,
      ornekNot: "Sahte ön ek!",
    });
  }

  kutular.push(
    {
      anahtar: "altAlan",
      etiket: "Alt Alan (Subdomain)",
      deger: parcalar.altAlan || "— (Yok)",
      ornekNot: "Alan adı ön eki",
    },
    {
      anahtar: "alanAdi",
      etiket: "Ana Alan Gövdesi",
      deger: parcalar.alanAdi || "—",
      ornekNot: `eTLD+1: ${parcalar.etld1}`,
    },
    {
      anahtar: "uzanti",
      etiket: "Uzantı (TLD)",
      deger: parcalar.uzanti ? `.${parcalar.uzanti}` : "— (IP)",
      ornekNot: "Kayıt uzantısı",
    },
    {
      anahtar: "yol",
      etiket: "Yol / Parametre",
      deger: parcalar.yol || "/ (Kök dizin)",
      ornekNot: "Sayfa adresi",
    }
  );

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {kutular.map((kutu, idx) => {
        const sorunNedeni = sorunHaritasi.get(kutu.anahtar);
        const sorunluMu = Boolean(sorunNedeni);

        return (
          <div
            key={`${kutu.anahtar}-${idx}`}
            style={{ animationDelay: `${idx * 85}ms` }}
            className={`url-parca-belir rounded-xl border p-3.5 ${
              sorunluMu
                ? "url-sorunlu-birkez-yan border-[#ff3b5c]/80 bg-[#ff3b5c]/15 shadow-[0_0_16px_rgba(255,59,92,0.2)]"
                : "border-slate-700/80 bg-[#070d1b]/90"
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
                {kutu.etiket}
              </span>
              {sorunluMu ? (
                <span className="rounded bg-[#ff3b5c]/25 px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#ff3b5c]">
                  SORUNLU
                </span>
              ) : (
                <span className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] text-slate-400">
                  PARÇA 0{idx + 1}
                </span>
              )}
            </div>

            <div
              className={`mt-1.5 break-all font-mono text-sm font-bold ${
                sorunluMu ? "text-[#ff3b5c]" : "text-[#22d3ee]"
              }`}
            >
              {kutu.deger}
            </div>

            <div className="mt-1.5 text-xs leading-snug text-slate-300">
              {sorunNedeni ?? (
                <span className="text-slate-400">{kutu.ornekNot}</span>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
