import { MAKS_GIRDI_UZUNLUGU } from "@/lib/kurallar";

export const MAKS_DOSYA_BAYT = 3 * 1024 * 1024; // Tüm dosyalar için üst sınır: 3 MB
export const MAKS_IKILI_DOSYA_BAYT = MAKS_DOSYA_BAYT;
export const MAKS_METIN_DOSYA_BAYT = MAKS_DOSYA_BAYT;

export const DESTEKLENEN_IKILI_MIME_TIPLERI = [
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/gif",
  "application/pdf",
] as const;

export type DesteklenenIkiliMime =
  (typeof DESTEKLENEN_IKILI_MIME_TIPLERI)[number];

/**
 * Her ikili MIME türü için kabul edilen dosya uzantıları.
 */
const IKILI_MIME_UZANTI_HARITASI: Record<DesteklenenIkiliMime, readonly string[]> = {
  "image/png": [".png"],
  "image/jpeg": [".jpg", ".jpeg"],
  "image/webp": [".webp"],
  "image/gif": [".gif"],
  "application/pdf": [".pdf"],
};

/**
 * Metin / e-posta dosyaları için kabul edilen uzantı ve MIME eşleşmeleri.
 * Not: Bazı işletim sistemleri/tarayıcılar .eml dosyalarında MIME değerini boş ("") bırakabilir.
 */
const METIN_UZANTI_MIME_HARITASI: Record<string, readonly string[]> = {
  ".txt": ["text/plain", ""],
  ".eml": ["message/rfc822", "text/plain", ""],
  ".html": ["text/html", "text/plain", ""],
  ".htm": ["text/html", "text/plain", ""],
};

export interface EkDosyaGirdisi {
  ad: string;
  mimeType: string;
  /** Yalnızca base64 gövdesi (data:...;base64, öneki olmadan veya önekli) */
  base64Veri: string;
}

export interface DogrulanmisIkiliDosya {
  ad: string;
  mimeType: DesteklenenIkiliMime;
  temizBase64: string;
  baytBoyutu: number;
  kategori: "gorsel" | "belge";
}

export type IkiliDosyaDogrulamaSonucu =
  | { gecerli: true; dosya: DogrulanmisIkiliDosya }
  | { gecerli: false; hataMesaji: string };

export interface MetinDosyasiGirdisi {
  ad: string;
  mimeType?: string;
  icerik: string;
  boyutBayt?: number;
}

export type MetinDosyasiDogrulamaSonucu =
  | { gecerli: true; temizAd: string; ayiklananMetin: string }
  | { gecerli: false; hataMesaji: string };

function dosyaAdiniTemizle(hamAd: string): string {
  const temiz = hamAd.replace(/[^\w.\-çğıöşüÇĞİÖŞÜ ]+/g, "_").trim();
  return (temiz || "ek-dosya").slice(0, 80);
}

export function dosyaUzantisiniAl(dosyaAdi: string): string {
  const temiz = dosyaAdi.trim().toLowerCase();
  const sonNokta = temiz.lastIndexOf(".");
  if (sonNokta <= 0 || sonNokta === temiz.length - 1) {
    return "";
  }
  return temiz.slice(sonNokta);
}

/**
 * Dosya uzantısı ile bildirilen MIME türünün birbiriyle tutarlı ve izinli olup olmadığını doğrular.
 */
export function uzantiVeMimeDogrula(
  dosyaAdi: string,
  mimeType: string
):
  | { gecerli: true; sinif: "ikili"; mime: DesteklenenIkiliMime; uzanti: string }
  | { gecerli: true; sinif: "metin"; uzanti: string }
  | { gecerli: false; hataMesaji: string } {
  const uzanti = dosyaUzantisiniAl(dosyaAdi);
  const mime = (mimeType || "").trim().toLowerCase();

  if (!uzanti) {
    return {
      gecerli: false,
      hataMesaji:
        "Dosya uzantısı belirlenemedi. Lütfen geçerli uzantıya sahip bir dosya (.png, .jpg, .webp, .gif, .pdf, .eml, .txt, .html) yükleyin.",
    };
  }

  // 1) İkili görsel / PDF kontrolü (hem uzantı hem MIME eşleşmeli)
  for (const izinliMime of DESTEKLENEN_IKILI_MIME_TIPLERI) {
    const izinliUzantilar = IKILI_MIME_UZANTI_HARITASI[izinliMime];
    const uzantiEslesiyor = izinliUzantilar.includes(uzanti);
    const mimeEslesiyor = mime === izinliMime;

    if (uzantiEslesiyor && mimeEslesiyor) {
      return {
        gecerli: true,
        sinif: "ikili",
        mime: izinliMime,
        uzanti,
      };
    }

    if (uzantiEslesiyor && !mimeEslesiyor) {
      return {
        gecerli: false,
        hataMesaji: `Dosya uzantısı (${uzanti}) ile dosya türü (${mime || "belirsiz"}) uyuşmuyor. Lütfen geçerli bir ${izinliUzantilar.join("/")} dosyası yükleyin.`,
      };
    }

    if (!uzantiEslesiyor && mimeEslesiyor) {
      return {
        gecerli: false,
        hataMesaji: `Dosya türü (${mime}) ile dosya uzantısı (${uzanti}) uyuşmuyor. Güvenlik nedeniyle dosya reddedildi.`,
      };
    }
  }

  // 2) Metin / e-posta dosyası kontrolü (.txt, .eml, .html, .htm)
  const izinliMetinMimelari = METIN_UZANTI_MIME_HARITASI[uzanti];
  if (izinliMetinMimelari) {
    if (!izinliMetinMimelari.includes(mime)) {
      return {
        gecerli: false,
        hataMesaji: `Dosya uzantısı (${uzanti}) ile bildirilen MIME türü (${mime}) uyuşmuyor. Güvenlik nedeniyle dosya reddedildi.`,
      };
    }
    return {
      gecerli: true,
      sinif: "metin",
      uzanti,
    };
  }

  return {
    gecerli: false,
    hataMesaji: `Desteklenmeyen dosya türü (${uzanti}). Yalnızca PNG, JPG, JPEG, WEBP, GIF, PDF, EML, TXT ve HTML dosyaları yükleyebilirsiniz.`,
  };
}

/**
 * Base64 verisinin ilk baytlarını (magic bytes) kontrol ederek sahte uzantılı çalıştırılabilir dosyaları reddeder.
 */
function sihirliBaytEslesiyorMu(
  mime: DesteklenenIkiliMime,
  baytlar: Uint8Array
): boolean {
  if (baytlar.length < 8) return false;

  if (mime === "image/png") {
    return (
      baytlar[0] === 0x89 &&
      baytlar[1] === 0x50 &&
      baytlar[2] === 0x4e &&
      baytlar[3] === 0x47
    );
  }

  if (mime === "image/jpeg") {
    return baytlar[0] === 0xff && baytlar[1] === 0xd8 && baytlar[2] === 0xff;
  }

  if (mime === "image/gif") {
    return (
      baytlar[0] === 0x47 &&
      baytlar[1] === 0x49 &&
      baytlar[2] === 0x46 &&
      baytlar[3] === 0x38
    );
  }

  if (mime === "image/webp") {
    if (baytlar.length < 12) return false;
    return (
      baytlar[0] === 0x52 &&
      baytlar[1] === 0x49 &&
      baytlar[2] === 0x46 &&
      baytlar[3] === 0x46 &&
      baytlar[8] === 0x57 &&
      baytlar[9] === 0x45 &&
      baytlar[10] === 0x42 &&
      baytlar[11] === 0x50
    );
  }

  if (mime === "application/pdf") {
    return (
      baytlar[0] === 0x25 &&
      baytlar[1] === 0x50 &&
      baytlar[2] === 0x44 &&
      baytlar[3] === 0x46 &&
      baytlar[4] === 0x2d
    );
  }

  return false;
}

function ilkBaytlariCoz(temizBase64: string): Uint8Array | null {
  try {
    const parca = temizBase64.slice(0, 24);
    if (typeof Buffer !== "undefined") {
      return new Uint8Array(Buffer.from(parca, "base64"));
    }
    const ikili = atob(parca);
    const dizi = new Uint8Array(ikili.length);
    for (let i = 0; i < ikili.length; i++) {
      dizi[i] = ikili.charCodeAt(i);
    }
    return dizi;
  } catch {
    return null;
  }
}

function base64BaytBoyutuHesapla(temizBase64: string): number {
  const dolgu = temizBase64.endsWith("==")
    ? 2
    : temizBase64.endsWith("=")
    ? 1
    : 0;
  return Math.floor((temizBase64.length * 3) / 4) - dolgu;
}

/**
 * Sunucuya gönderilen görsel veya PDF ekini uzantı, MIME türü, 3 MB boyut sınırı ve dosya imzası (magic bytes) açısından doğrular.
 */
export function dogrulaIkiliDosya(girdi: unknown): IkiliDosyaDogrulamaSonucu {
  if (!girdi || typeof girdi !== "object") {
    return {
      gecerli: false,
      hataMesaji: "Yüklenen dosya verisi okunamadı.",
    };
  }

  const aday = girdi as Record<string, unknown>;
  if (
    typeof aday.ad !== "string" ||
    typeof aday.mimeType !== "string" ||
    typeof aday.base64Veri !== "string"
  ) {
    return {
      gecerli: false,
      hataMesaji: "Dosya biçimi geçersiz. Lütfen PNG, JPG, WEBP, GIF veya PDF yükleyin.",
    };
  }

  const turKontrol = uzantiVeMimeDogrula(aday.ad, aday.mimeType);
  if (!turKontrol.gecerli) {
    return {
      gecerli: false,
      hataMesaji: turKontrol.hataMesaji,
    };
  }

  if (turKontrol.sinif !== "ikili") {
    return {
      gecerli: false,
      hataMesaji: "Metin tabanlı dosyalar ikili görsel alanı üzerinden gönderilemez.",
    };
  }

  const temizBase64 = aday.base64Veri
    .replace(/^data:[^;]+;base64,/i, "")
    .replace(/\s+/g, "");

  if (temizBase64.length === 0 || !/^[A-Za-z0-9+/=]+$/.test(temizBase64)) {
    return {
      gecerli: false,
      hataMesaji: "Dosya içeriği bozuk veya boş görünüyor.",
    };
  }

  const yaklasikBayt = base64BaytBoyutuHesapla(temizBase64);
  if (yaklasikBayt > MAKS_DOSYA_BAYT) {
    return {
      gecerli: false,
      hataMesaji: "Dosya boyutu 3 MB sınırını aşıyor. Lütfen en fazla 3 MB boyutunda bir görsel veya PDF yükleyin.",
    };
  }

  const baslikBaytlari = ilkBaytlariCoz(temizBase64);
  const dogrulanmisMime = turKontrol.mime;

  if (!baslikBaytlari || !sihirliBaytEslesiyorMu(dogrulanmisMime, baslikBaytlari)) {
    return {
      gecerli: false,
      hataMesaji: "Dosya içeriği belirtilen görsel/PDF biçimiyle eşleşmiyor. Güvenlik nedeniyle dosya reddedildi.",
    };
  }

  return {
    gecerli: true,
    dosya: {
      ad: dosyaAdiniTemizle(aday.ad),
      mimeType: dogrulanmisMime,
      temizBase64,
      baytBoyutu: yaklasikBayt,
      kategori: dogrulanmisMime === "application/pdf" ? "belge" : "gorsel",
    },
  };
}

/**
 * Metin / e-posta (.txt, .eml, .html) dosyalarını uzantı, MIME ve 3 MB boyut sınırına göre doğrular ve düz metne ayıklar.
 */
export function dogrulaMetinDosyasi(girdi: unknown): MetinDosyasiDogrulamaSonucu {
  if (!girdi || typeof girdi !== "object") {
    return {
      gecerli: false,
      hataMesaji: "Yüklenen metin dosyası okunamadı.",
    };
  }

  const aday = girdi as Record<string, unknown>;
  if (typeof aday.ad !== "string" || typeof aday.icerik !== "string") {
    return {
      gecerli: false,
      hataMesaji: "Metin dosyası biçimi geçersiz.",
    };
  }

  const mimeType = typeof aday.mimeType === "string" ? aday.mimeType : "";
  const turKontrol = uzantiVeMimeDogrula(aday.ad, mimeType);
  if (!turKontrol.gecerli) {
    return {
      gecerli: false,
      hataMesaji: turKontrol.hataMesaji,
    };
  }

  if (turKontrol.sinif !== "metin") {
    return {
      gecerli: false,
      hataMesaji: "Görsel veya PDF dosyaları metin dosyası alanı üzerinden gönderilemez.",
    };
  }

  const hesaplananBayt =
    typeof aday.boyutBayt === "number" && Number.isFinite(aday.boyutBayt)
      ? aday.boyutBayt
      : new TextEncoder().encode(aday.icerik).byteLength;

  if (hesaplananBayt > MAKS_DOSYA_BAYT) {
    return {
      gecerli: false,
      hataMesaji: "Dosya boyutu 3 MB sınırını aşıyor. Lütfen en fazla 3 MB boyutunda bir dosya yükleyin.",
    };
  }

  if (aday.icerik.includes("\u0000")) {
    return {
      gecerli: false,
      hataMesaji: "Dosya ikili (binary) veri içeriyor; geçerli bir metin veya e-posta dosyası değil.",
    };
  }

  const ayiklananMetin = metinDosyasiniAyikla(aday.icerik, aday.ad);
  if (!ayiklananMetin) {
    return {
      gecerli: false,
      hataMesaji: "Seçilen dosya içinde analiz edilebilecek okunabilir bir metin bulunamadı.",
    };
  }

  return {
    gecerli: true,
    temizAd: dosyaAdiniTemizle(aday.ad),
    ayiklananMetin,
  };
}

/**
 * HTML veya .eml (ham e-posta) dosyası içeriğini ASLA çalıştırmadan güvenli düz metne dönüştürür
 * ve gizli <a href="..."> bağlantı hedeflerini de görünür metne ekler.
 */
export function metinDosyasiniAyikla(
  hamIcerik: string,
  dosyaAdi: string
): string {
  const kucukAd = dosyaAdi.toLowerCase();
  let islenen = hamIcerik.replace(/\r\n/g, "\n");

  if (kucukAd.endsWith(".eml")) {
    const ciftSatir = islenen.indexOf("\n\n");
    if (ciftSatir !== -1) {
      const hamBasliklar = islenen.slice(0, ciftSatir);
      const govde = islenen.slice(ciftSatir + 2);
      const secilenBasliklar: string[] = [];

      for (const satir of hamBasliklar.split("\n")) {
        if (/^(?:From|To|Subject|Reply-To|Return-Path):/i.test(satir)) {
          secilenBasliklar.push(satir.trim());
        }
      }

      const temizGovde = govde
        .replace(/=\n/g, "")
        .replace(/=3D/gi, "=")
        .replace(/--[^\s]+--\s*$/g, "");

      islenen = [...secilenBasliklar, "", temizGovde].join("\n");
    }
  }

  if (/<[a-z][\s\S]*>/i.test(islenen)) {
    islenen = islenen
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(
        /<a\b[^>]*?\bhref\s*=\s*["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi,
        (_tam, href: string, icMetin: string) => `${icMetin} (${href}) `
      )
      .replace(/<br\s*\/?>/gi, "\n")
      .replace(/<\/(?:p|div|tr|li|h[1-6])>/gi, "\n")
      .replace(/<[^>]+>/g, " ")
      .replace(/&nbsp;/gi, " ")
      .replace(/&amp;/gi, "&")
      .replace(/&lt;/gi, "<")
      .replace(/&gt;/gi, ">")
      .replace(/&quot;/gi, '"');
  }

  return islenen
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
    .slice(0, MAKS_GIRDI_UZUNLUGU);
}
