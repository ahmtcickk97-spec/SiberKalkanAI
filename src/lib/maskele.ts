export type MaskeTuru = "TC" | "IBAN" | "KART" | "TEL" | "EPOSTA";

export interface MaskelemeSonucu {
  maskeliMetin: string;
  toplamMaskelenen: number;
  turler: MaskeTuru[];
  sayilar: Record<MaskeTuru, number>;
  ozetNotu: string | null;
}

/**
 * Kredi/banka kartı numaraları için Luhn algoritması doğrulaması (13-19 hane).
 */
export function luhnGecerliMi(rakamlar: string): boolean {
  const temiz = rakamlar.replace(/\D/g, "");
  if (temiz.length < 13 || temiz.length > 19) {
    return false;
  }
  // Tamamı aynı rakamdan oluşan dizileri (örn. 0000000000000000) ele
  if (/^(\d)\1+$/.test(temiz)) {
    return false;
  }

  let toplam = 0;
  let ciftMi = false;

  for (let i = temiz.length - 1; i >= 0; i--) {
    let hane = Number(temiz[i]);
    if (ciftMi) {
      hane *= 2;
      if (hane > 9) {
        hane -= 9;
      }
    }
    toplam += hane;
    ciftMi = !ciftMi;
  }

  return toplam % 10 === 0;
}

/**
 * LLM'e gönderilmeden önce metindeki kişisel verileri maskeler:
 * TC kimlik no (11 hane), IBAN, kart numarası (Luhn), telefon ve e-posta adresi.
 * Not: http(s)://kullanici@alan.com biçimindeki sahte URL'lerin '@' aldatmacasını bozmamak için
 * protokol içeren URL otoriteleri e-posta maskelemesinden hariç tutulur.
 */
export function maskeleKisiselVeri(metin: string): MaskelemeSonucu {
  const sayilar: Record<MaskeTuru, number> = {
    TC: 0,
    IBAN: 0,
    KART: 0,
    TEL: 0,
    EPOSTA: 0,
  };

  let sonuc = metin;

  // 1) IBAN (TR + 24 rakam, boşluklu veya bitişik; ayrıca genel uluslararası IBAN deseni)
  const trIbanRegex = /\bTR\s?\d{2}(?:\s?\d{4}){5}\s?\d{2}\b/gi;
  sonuc = sonuc.replace(trIbanRegex, () => {
    sayilar.IBAN += 1;
    return "[IBAN]";
  });

  // 2) Kart Numarası (13-19 hane, boşluk veya tek tire ayrımlı, Luhn doğrulamalı)
  const kartAdayRegex = /\b(?:\d[ -]?){12,18}\d\b/g;
  sonuc = sonuc.replace(kartAdayRegex, (eslesme) => {
    const sadeceRakam = eslesme.replace(/\D/g, "");
    if (luhnGecerliMi(sadeceRakam)) {
      sayilar.KART += 1;
      return "[KART]";
    }
    return eslesme;
  });

  // 3) E-posta adresi (URL içindeki http://user@host yapısını bozmamak için öncesinde '://' olmamalı)
  const epostaRegex = /(?<!:\/\/)(?<![A-Za-z0-9._%+-])[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g;
  sonuc = sonuc.replace(epostaRegex, (eslesme, ofset: number, tamMetin: string) => {
    // Öncesinde http://kullanici.ad gibi bir URL şeması var mı kontrol et
    const oncesi = tamMetin.slice(Math.max(0, ofset - 32), ofset);
    if (/(?:https?|hxxps?):\/\/[^\s/]*$/i.test(oncesi)) {
      return eslesme;
    }
    sayilar.EPOSTA += 1;
    return "[EPOSTA]";
  });

  // 4) Türkiye telefon numaraları (+90 5xx..., 05xx..., 0 (5xx)..., 0212..., 0850..., 5xx xxx xx xx)
  const telefonRegex =
    /(?:(?:\+90|0090)\s*|(?<!\d)0)\(?\s*[23458]\d{2}\s*\)?[\s.-]*\d{3}[\s.-]*\d{2}[\s.-]*\d{2}\b|\b5\d{2}(?:[\s.-]+\d{3}[\s.-]+\d{2}[\s.-]+\d{2})\b/g;
  sonuc = sonuc.replace(telefonRegex, () => {
    sayilar.TEL += 1;
    return "[TEL]";
  });

  // 5) T.C. Kimlik Numarası (0 ile başlamayan 11 haneli tam sayı)
  const tcRegex = /\b[1-9]\d{10}\b/g;
  sonuc = sonuc.replace(tcRegex, () => {
    sayilar.TC += 1;
    return "[TC]";
  });

  const turler = (Object.keys(sayilar) as MaskeTuru[]).filter(
    (tur) => sayilar[tur] > 0
  );
  const toplamMaskelenen = turler.reduce((acc, tur) => acc + sayilar[tur], 0);

  const ozetNotu =
    toplamMaskelenen > 0
      ? `${toplamMaskelenen} kişisel veri (${turler.map((t) => `[${t}]`).join(", ")}) LLM'e gönderilmeden maskelendi.`
      : null;

  return {
    maskeliMetin: sonuc,
    toplamMaskelenen,
    turler,
    sayilar,
    ozetNotu,
  };
}
