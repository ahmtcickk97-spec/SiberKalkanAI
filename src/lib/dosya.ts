import { MAKS_GIRDI_UZUNLUGU } from "@/lib/kurallar";

export const MAKS_IKILI_DOSYA_BAYT = 3 * 1024 * 1024; // Sıkıştırma sonrası sunucu sınırı: 3 MB
export const MAKS_METIN_DOSYA_BAYT = 512 * 1024; // Metin/EML dosyaları için 512 KB

export const DESTEKLENEN_IKILI_MIME_TIPLERI = [
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/gif",
  "application/pdf",
] as const;

export type DesteklenenIkiliMime =
  (typeof DESTEKLENEN_IKILI_MIME_TIPLERI)[number];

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

function dosyaAdiniTemizle(hamAd: string): string {
  const temiz = hamAd.replace(/[^\w.\-çğıöşüÇĞİÖŞÜ ]+/g, "_").trim();
  return (temiz || "ek-dosya").slice(0, 80);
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
    // 89 50 4E 47 0D 0A 1A 0A
    return (
      baytlar[0] === 0x89 &&
      baytlar[1] === 0x50 &&
      baytlar[2] === 0x4e &&
      baytlar[3] === 0x47
    );
  }

  if (mime === "image/jpeg") {
    // FF D8 FF
    return baytlar[0] === 0xff && baytlar[1] === 0xd8 && baytlar[2] === 0xff;
  }

  if (mime === "image/gif") {
    // GIF87a veya GIF89a
    return (
      baytlar[0] === 0x47 &&
      baytlar[1] === 0x49 &&
      baytlar[2] === 0x46 &&
      baytlar[3] === 0x38
    );
  }

  if (mime === "image/webp") {
    // RIFF....WEBP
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
    // %PDF-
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
    // İlk 24 base64 karakteri (18 bayt) sihirli bayt kontrolü için yeterlidir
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

/**
 * Sunucuya gönderilen görsel veya PDF ekini MIME türü, boyut ve dosya imzası (magic bytes) açısından doğrular.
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
      hataMesaji: "Dosya biçimi geçersiz. Lütfen PNG, JPG, WEBP veya PDF yükleyin.",
    };
  }

  const mime = aday.mimeType.trim().toLowerCase();
  if (
    !(DESTEKLENEN_IKILI_MIME_TIPLERI as readonly string[]).includes(mime)
  ) {
    return {
      gecerli: false,
      hataMesaji:
        "Desteklenmeyen dosya türü. Yalnızca PNG, JPG, WEBP, GIF görselleri ile PDF, EML ve TXT dosyaları kabul edilir.",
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

  const yaklasikBayt = Math.floor((temizBase64.length * 3) / 4);
  if (yaklasikBayt > MAKS_IKILI_DOSYA_BAYT) {
    return {
      gecerli: false,
      hataMesaji: "Yüklenen görsel veya PDF çok büyük (en fazla 3 MB). Lütfen yalnızca mesaj bölgesinin ekran görüntüsünü yükleyin.",
    };
  }

  const baslikBaytlari = ilkBaytlariCoz(temizBase64);
  const dogrulanmisMime = mime as DesteklenenIkiliMime;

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
 * HTML veya .eml (ham e-posta) dosyası içeriğini ASLA çalıştırmadan güvenli düz metne dönüştürür
 * ve gizli <a href="..."> bağlantı hedeflerini de görünür metne ekler.
 */
export function metinDosyasiniAyikla(
  hamIcerik: string,
  dosyaAdi: string
): string {
  const kucukAd = dosyaAdi.toLowerCase();
  let islenen = hamIcerik.replace(/\r\n/g, "\n");

  // .eml dosyasıysa önemli başlıkları (From, Subject, Reply-To) koruyup MIME gürültüsünü sadeleştir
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

      // Quoted-printable yumuşak satır sonlarını (=) ve =3D eşittirlerini temizle
      const temizGovde = govde
        .replace(/=\n/g, "")
        .replace(/=3D/gi, "=")
        .replace(/--[^\s]+--\s*$/g, "");

      islenen = [...secilenBasliklar, "", temizGovde].join("\n");
    }
  }

  // HTML içeriyorsa <a href="..."> içindeki gerçek bağlantı adreslerini kaybetmeden etiketleri sök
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
