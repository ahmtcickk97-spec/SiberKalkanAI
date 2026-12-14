import { parse as tldParse } from "tldts";
import { DOGRULANMIS_MARKALAR, type MarkaKaydi } from "@/data/marka-alanlari";

export const MAKS_GIRDI_UZUNLUGU = 2000;
export const MIN_GIRDI_UZUNLUGU = 3;

export type AnalizTuru = "eposta" | "sms" | "baglanti";
export type RiskSeviyesi = "Düşük" | "Şüpheli" | "Yüksek Risk";
export type GerekceKaynagi = "kural" | "llm";
export type MarkaDogrulamaDurumu = "dogrulandi" | "taklit" | "dogrulanmadi";
export type UrlParcaTuru =
  | "protokol"
  | "kullaniciBilgisi"
  | "altAlan"
  | "alanAdi"
  | "uzanti"
  | "yol";

export interface MetinAraligi {
  baslangic: number;
  bitis: number;
}

export interface AnalizGerekcesi {
  kimlik: string;
  baslik: string;
  aciklama: string;
  agirlik: number;
  kanit: string;
  aralik: MetinAraligi | null;
  kaynak: GerekceKaynagi;
  kategori: "url" | "metin" | "genel";
}

export interface UrlParcalari {
  protokol: string;
  kullaniciBilgisi: string;
  altAlan: string;
  alanAdi: string;
  uzanti: string;
  etld1: string;
  tamHost: string;
  yol: string;
  ipMi: boolean;
}

export interface UrlSorunluParca {
  parca: UrlParcaTuru;
  neden: string;
}

export interface MarkaKontrolSonucu {
  durum: MarkaDogrulamaDurumu;
  markaAdi: string | null;
  resmiAlanlar: string[];
  kaynak: string | null;
  sonKontrol: string | null;
  benzerlikNotu: string;
}

export interface UrlAnalizDetayi {
  hamUrl: string;
  defangedUrl: string;
  aralik: MetinAraligi;
  parcalar: UrlParcalari;
  sorunluParcalar: UrlSorunluParca[];
  markaKontrolu: MarkaKontrolSonucu;
  riskPuani: number;
}

export interface KuralAnalizSonucu {
  skor: number;
  seviye: RiskSeviyesi;
  gerekceler: AnalizGerekcesi[];
  urlAnalizleri: UrlAnalizDetayi[];
  sahtecilikTuru: string;
  ozet: string;
  oneriler: string[];
}

export type GirdiDogrulamaSonucu =
  | { gecerli: true; temizMetin: string; tur: AnalizTuru }
  | { gecerli: false; hataMesaji: string };

const GECERLI_TURLER: readonly AnalizTuru[] = ["eposta", "sms", "baglanti"];

const KISALTICI_SERVISLER = new Set([
  "bit.ly",
  "tinyurl.com",
  "t.co",
  "goo.gl",
  "is.gd",
  "cutt.ly",
  "rb.gy",
  "shorturl.at",
  "tiny.cc",
  "ow.ly",
  "v.gd",
  "rebrand.ly",
  "s.id",
  "bl.ink",
  "lnkd.in",
]);

const RISKLI_TLD_LISTESI = new Set([
  "xyz",
  "top",
  "click",
  "loan",
  "work",
  "gq",
  "tk",
  "ml",
  "cf",
  "ga",
  "zip",
  "mov",
  "icu",
  "buzz",
  "rest",
  "cam",
  "monster",
  "cyou",
  "cfd",
  "sbs",
  "vip",
  "win",
  "bid",
  "shop",
  "live",
]);

const TURKIYE_COKLU_UZANTILAR = [
  "gov.tr",
  "com.tr",
  "edu.tr",
  "org.tr",
  "bel.tr",
  "pol.tr",
  "k12.tr",
  "av.tr",
  "dr.tr",
  "net.tr",
  "gen.tr",
  "info.tr",
  "biz.tr",
  "web.tr",
  "tv.tr",
  "name.tr",
  "bbs.tr",
  "tel.tr",
  "tsk.tr",
  "kep.tr",
];

const REZERVE_TEST_UZANTILAR = new Set([
  "example",
  "test",
  "invalid",
  "localhost",
]);

/**
 * Kullanıcı girdisini boşluk, uzunluk ve tür açısından doğrular.
 */
export function dogrulaGirdi(
  girdi: unknown,
  tur: unknown = "sms"
): GirdiDogrulamaSonucu {
  if (typeof girdi !== "string") {
    return {
      gecerli: false,
      hataMesaji: "Lütfen analiz edilecek metni geçerli bir yazı olarak girin.",
    };
  }

  if (girdi.length > MAKS_GIRDI_UZUNLUGU) {
    return {
      gecerli: false,
      hataMesaji: `Girilen metin çok uzun (${girdi.length} karakter). Güvenlik nedeniyle en fazla ${MAKS_GIRDI_UZUNLUGU} karakter analiz edilebilir.`,
    };
  }

  const temizMetin = girdi.trim();
  if (temizMetin.length === 0) {
    return {
      gecerli: false,
      hataMesaji: "Lütfen analiz etmek istediğiniz şüpheli mesajı veya bağlantıyı girin.",
    };
  }

  if (temizMetin.length < MIN_GIRDI_UZUNLUGU) {
    return {
      gecerli: false,
      hataMesaji: "Analiz için en az 3 karakterlik bir mesaj veya bağlantı girmelisiniz.",
    };
  }

  const secilenTur: AnalizTuru =
    typeof tur === "string" && (GECERLI_TURLER as readonly string[]).includes(tur)
      ? (tur as AnalizTuru)
      : "sms";

  return {
    gecerli: true,
    temizMetin,
    tur: secilenTur,
  };
}

/**
 * Skora göre standart risk seviyesini döndürür.
 */
export function skordanSeviye(skor: number): RiskSeviyesi {
  if (skor >= 65) return "Yüksek Risk";
  if (skor >= 35) return "Şüpheli";
  return "Düşük";
}

/**
 * Bağlantıyı tıklanamaz (defanged) hxxp:// veya hxxps:// biçimine dönüştürür.
 */
export function defangUrl(hamUrl: string): string {
  const temiz = hamUrl.trim();
  if (/^https:\/\//i.test(temiz)) {
    return temiz.replace(/^https:\/\//i, "hxxps://");
  }
  if (/^http:\/\//i.test(temiz)) {
    return temiz.replace(/^http:\/\//i, "hxxp://");
  }
  if (/^hxxps?:\/\//i.test(temiz)) {
    return temiz.replace(/^hxxps/i, "hxxps").replace(/^hxxp(?!s)/i, "hxxp");
  }
  return `hxxp://${temiz}`;
}

/**
 * Metin içerisindeki tüm http/https bağlantılarını tıklanamaz hxxp/hxxps biçimine çevirir.
 */
export function metniDefangEt(metin: string): string {
  return metin
    .replace(/\bhttps:\/\//gi, "hxxps://")
    .replace(/\bhttp:\/\//gi, "hxxp://");
}

/**
 * RFC 3492 uyumlu saf TypeScript Punycode çözücü (tarayıcı ve Node.js ortamında bağımsız çalışır).
 */
export function punycodeCoz(etiket: string): string {
  const kucuk = etiket.toLowerCase();
  if (!kucuk.startsWith("xn--")) return etiket;

  const girdi = kucuk.slice(4);
  const taban = 36;
  const tMin = 1;
  const tMax = 26;
  const skew = 38;
  const damp = 700;
  let bias = 72;
  let n = 128;

  const cikti: number[] = [];
  const sonTire = girdi.lastIndexOf("-");
  let indeks = 0;

  if (sonTire > 0) {
    for (let j = 0; j < sonTire; j++) {
      cikti.push(girdi.charCodeAt(j));
    }
    indeks = sonTire + 1;
  } else if (sonTire === 0) {
    indeks = 1;
  }

  const adapt = (delta: number, numPoints: number, firstTime: boolean): number => {
    let d = firstTime ? Math.floor(delta / damp) : delta >> 1;
    d += Math.floor(d / numPoints);
    let k = 0;
    while (d > ((taban - tMin) * tMax) >> 1) {
      d = Math.floor(d / (taban - tMin));
      k += taban;
    }
    return k + Math.floor(((taban - tMin + 1) * d) / (d + skew));
  };

  let i = 0;
  while (indeks < girdi.length) {
    const eskiI = i;
    let w = 1;
    for (let k = taban; ; k += taban) {
      if (indeks >= girdi.length) return etiket;
      const kod = girdi.charCodeAt(indeks++);
      const digit =
        kod - 48 < 10
          ? kod - 22
          : kod - 65 < 26
          ? kod - 65
          : kod - 97 < 26
          ? kod - 97
          : taban;
      if (digit >= taban) return etiket;
      i += digit * w;
      const t = k <= bias ? tMin : k >= bias + tMax ? tMax : k - bias;
      if (digit < t) break;
      w *= taban - t;
    }
    const outLen = cikti.length + 1;
    bias = adapt(i - eskiI, outLen, eskiI === 0);
    n += Math.floor(i / outLen);
    i %= outLen;
    cikti.splice(i, 0, n);
    i++;
  }

  try {
    return String.fromCodePoint(...cikti);
  } catch {
    return etiket;
  }
}

/**
 * Homoglif (Kiril/Yunan harfleri, rakam-harf benzerlikleri ve Türkçe aksanlar) normalizasyonu.
 */
function homoglifNormalizeEt(girdi: string): string {
  const harita: Record<string, string> = {
    "0": "o",
    "1": "i",
    "3": "e",
    "4": "a",
    "5": "s",
    "8": "b",
    ç: "c",
    ğ: "g",
    ı: "i",
    ö: "o",
    ş: "s",
    ü: "u",
    â: "a",
    î: "i",
    û: "u",
    // Kiril benzer harfler
    "\u0430": "a",
    "\u0435": "e",
    "\u043e": "o",
    "\u0440": "p",
    "\u0441": "c",
    "\u0445": "x",
    "\u0443": "y",
    "\u0456": "i",
    "\u0458": "j",
    "\u04bb": "h",
    "\u043a": "k",
    "\u043c": "m",
    "\u0442": "t",
    // Yunan benzer harfler
    "\u03bf": "o",
    "\u03b1": "a",
    "\u03b5": "e",
    "\u03b9": "i",
    "\u03ba": "k",
    "\u03bd": "v",
    "\u03c1": "p",
    "\u03c4": "t",
  };

  let sonuc = "";
  for (const ch of girdi.toLowerCase()) {
    sonuc += harita[ch] ?? ch;
  }
  return sonuc;
}

/**
 * Host içerisinde Latin dışı karışık alfabe (Kiril/Yunan) veya rakam-harf ikamesi var mı kontrol eder.
 */
function kirilVeyaYunanHarfVarMi(host: string): boolean {
  return /[\u0370-\u03ff\u0400-\u04ff]/.test(host);
}

/**
 * İki dizge arasındaki Levenshtein düzenleme mesafesi.
 */
function levenshteinMesafesi(a: string, b: string): number {
  if (a === b) return 0;
  if (a.length === 0) return b.length;
  if (b.length === 0) return a.length;

  const satir = Array.from({ length: b.length + 1 }, (_, idx) => idx);

  for (let i = 1; i <= a.length; i++) {
    let oncekiCapraz = satir[0];
    satir[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const gecici = satir[j];
      const maliyet = a[i - 1] === b[j - 1] ? 0 : 1;
      satir[j] = Math.min(
        satir[j] + 1,
        satir[j - 1] + 1,
        oncekiCapraz + maliyet
      );
      oncekiCapraz = gecici;
    }
  }

  return satir[b.length];
}

/**
 * Metin içindeki URL adaylarını konumlarıyla (başlangıç-bitiş) çıkarır.
 * E-posta adreslerini (örn. destek@kurum.example) URL olarak almaz;
 * ancak http://turkiye.gov.tr@zararli.example biçimindeki URL'leri yakalar.
 */
export function urlAdaylariniCikar(
  metin: string,
  tur: AnalizTuru = "sms"
): Array<{ url: string; aralik: MetinAraligi }> {
  const bulunanlar: Array<{ url: string; aralik: MetinAraligi }> = [];

  // 1) Şemalı URL'ler (http://, https://, hxxp://, hxxps://) veya www. ile başlayanlar
  const semaliRegex = /\b(?:(?:https?|hxxps?):\/\/|www\.)[^\s<>"{}|\\^`[\]]+/gi;
  let eslesme: RegExpExecArray | null;

  while ((eslesme = semaliRegex.exec(metin)) !== null) {
    const temiz = sondakiNoktalamayiTemizle(eslesme[0]);
    if (temiz.length >= 4) {
      bulunanlar.push({
        url: temiz,
        aralik: {
          baslangic: eslesme.index,
          bitis: eslesme.index + temiz.length,
        },
      });
    }
  }

  // 2) Şemasız çıplak bağlantılar (örn. bit.ly/abc123, edevlet-iade.example/giris)
  const ciplakRegex =
    /(?<![@/A-Za-z0-9._%+-])\b(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+(?:com\.tr|gov\.tr|edu\.tr|org\.tr|bel\.tr|net\.tr|gen\.tr|tr|com|net|org|info|io|co|me|ly|gl|gd|gy|at|cc|id|ink|example|test|xyz|top|click|loan|work|gq|tk|ml|cf|ga|zip|mov|icu|buzz|rest|cam|monster|shop|vip|live)(?:\/[^\s<>"{}|\\^`[\]]*)?/gi;

  while ((eslesme = ciplakRegex.exec(metin)) !== null) {
    const bas = eslesme.index;
    const temiz = sondakiNoktalamayiTemizle(eslesme[0]);
    const son = bas + temiz.length;

    // E-posta adresinin sağ tarafı mı? (hemen öncesinde '@' varsa atla)
    if (bas > 0 && metin[bas - 1] === "@") {
      continue;
    }

    // Zaten şemalı URL aralığının içindeyse tekrar ekleme
    const cakisiyor = bulunanlar.some(
      (b) => bas >= b.aralik.baslangic && bas < b.aralik.bitis
    );
    if (cakisiyor) continue;

    // Tür "baglanti" ise veya yol ("/") içeriyorsa ya da bilinen kısaltıcı/şüpheli TLD ise ekle
    const kucuk = temiz.toLowerCase();
    const yolVar = kucuk.includes("/");
    const kisalticiVar = Array.from(KISALTICI_SERVISLER).some(
      (k) => kucuk === k || kucuk.startsWith(`${k}/`)
    );
    if (tur === "baglanti" || yolVar || kisalticiVar || /\.(?:example|test|gov\.tr|com\.tr|xyz|top|click)\b/.test(kucuk)) {
      bulunanlar.push({
        url: temiz,
        aralik: { baslangic: bas, bitis: son },
      });
    }
  }

  return bulunanlar.sort((a, b) => a.aralik.baslangic - b.aralik.baslangic);
}

function sondakiNoktalamayiTemizle(ham: string): string {
  return ham.replace(/[.,;:!?)'"\]]+$/g, "");
}

/**
 * Bir host adını eTLD+1 mantığıyla (tldts + Türkiye uzantıları + RFC 2606 .example/.test desteği) parçalar.
 */
export function ayristirHost(hamHost: string): {
  tamHost: string;
  ipMi: boolean;
  altAlan: string;
  alanAdi: string;
  uzanti: string;
  etld1: string;
} {
  const host = hamHost.toLowerCase().replace(/\.$/, "");

  // IPv4 veya köşeli parantezli IPv6 kontrolü
  const ipv4Mi = /^(?:\d{1,3}\.){3}\d{1,3}$/.test(host);
  const ipv6Mi = /^\[[0-9a-f:]+\]$/i.test(host) || /^[0-9a-f:]+:[0-9a-f:]+$/i.test(host);

  if (ipv4Mi || ipv6Mi) {
    return {
      tamHost: host,
      ipMi: true,
      altAlan: "",
      alanAdi: host,
      uzanti: "",
      etld1: host,
    };
  }

  const parcalar = host.split(".").filter(Boolean);
  if (parcalar.length < 2) {
    return {
      tamHost: host,
      ipMi: false,
      altAlan: "",
      alanAdi: host,
      uzanti: "",
      etld1: host,
    };
  }

  // RFC 2606 rezerve test uzantıları (.example, .test, .invalid, .localhost)
  const sonParca = parcalar[parcalar.length - 1];
  if (REZERVE_TEST_UZANTILAR.has(sonParca)) {
    const alanAdi = parcalar[parcalar.length - 2];
    const altAlan = parcalar.slice(0, -2).join(".");
    return {
      tamHost: host,
      ipMi: false,
      altAlan,
      alanAdi,
      uzanti: sonParca,
      etld1: `${alanAdi}.${sonParca}`,
    };
  }

  // Türkiye çok parçalı uzantılar (.gov.tr, .com.tr, .edu.tr vb.) için kesin kontrol
  for (const trUzanti of TURKIYE_COKLU_UZANTILAR) {
    if (host === trUzanti) break;
    if (host.endsWith(`.${trUzanti}`)) {
      const uzantiParcaSayisi = trUzanti.split(".").length;
      if (parcalar.length > uzantiParcaSayisi) {
        const alanAdi = parcalar[parcalar.length - uzantiParcaSayisi - 1];
        const altAlan = parcalar
          .slice(0, parcalar.length - uzantiParcaSayisi - 1)
          .join(".");
        return {
          tamHost: host,
          ipMi: false,
          altAlan,
          alanAdi,
          uzanti: trUzanti,
          etld1: `${alanAdi}.${trUzanti}`,
        };
      }
    }
  }

  // Genel eTLD+1 ayrıştırması (tldts)
  const parsed = tldParse(host, { allowPrivateDomains: false });
  if (parsed.domain && parsed.publicSuffix && parsed.domainWithoutSuffix) {
    return {
      tamHost: host,
      ipMi: false,
      altAlan: parsed.subdomain || "",
      alanAdi: parsed.domainWithoutSuffix,
      uzanti: parsed.publicSuffix,
      etld1: parsed.domain,
    };
  }

  // Yedek (son iki etiket)
  const uzanti = parcalar[parcalar.length - 1];
  const alanAdi = parcalar[parcalar.length - 2];
  const altAlan = parcalar.slice(0, -2).join(".");
  return {
    tamHost: host,
    ipMi: false,
    altAlan,
    alanAdi,
    uzanti,
    etld1: `${alanAdi}.${uzanti}`,
  };
}

/**
 * Tek bir URL dizgesini yalnızca metin olarak ayrıştırır (ASLA ağ isteği yapmaz).
 */
export function parcalaUrlMetni(hamUrl: string): UrlParcalari {
  const temiz = hamUrl.trim();
  let protokol = "belirsiz";
  let kalan = temiz;

  const protokolEslesme = kalan.match(/^(https?|hxxps?):\/\//i);
  if (protokolEslesme) {
    const hamProtokol = protokolEslesme[1].toLowerCase();
    protokol = hamProtokol.startsWith("hxxps") || hamProtokol === "https" ? "https" : "http";
    kalan = kalan.slice(protokolEslesme[0].length);
  }

  // Otorite (host ve varsa user@) ile yol (/..., ?..., #...) ayrımı
  const yolIndeks = kalan.search(/[/?#]/);
  const otorite = yolIndeks === -1 ? kalan : kalan.slice(0, yolIndeks);
  const yol = yolIndeks === -1 ? "" : kalan.slice(yolIndeks);

  // '@' işaretiyle kullanıcı bilgisi aldatmacası kontrolü
  let kullaniciBilgisi = "";
  let hostVePort = otorite;
  const atIndeks = otorite.lastIndexOf("@");
  if (atIndeks !== -1) {
    kullaniciBilgisi = otorite.slice(0, atIndeks);
    hostVePort = otorite.slice(atIndeks + 1);
  }

  // Port numarasını ayır (IPv6 köşeli parantezini koruyarak)
  let safHost = hostVePort;
  if (safHost.startsWith("[")) {
    const kapanis = safHost.indexOf("]");
    if (kapanis !== -1) {
      safHost = safHost.slice(0, kapanis + 1);
    }
  } else {
    const ikiNokta = safHost.indexOf(":");
    if (ikiNokta !== -1) {
      safHost = safHost.slice(0, ikiNokta);
    }
  }

  const ayrismis = ayristirHost(safHost);

  return {
    protokol,
    kullaniciBilgisi,
    altAlan: ayrismis.altAlan,
    alanAdi: ayrismis.alanAdi,
    uzanti: ayrismis.uzanti,
    etld1: ayrismis.etld1,
    tamHost: ayrismis.tamHost,
    yol,
    ipMi: ayrismis.ipMi,
  };
}

/**
 * URL parçalarını doğrulanmış resmî kurum/marka listesiyle karşılaştırır.
 */
function kontrolEtMarkaTaklidi(parcalar: UrlParcalari): {
  sonuc: MarkaKontrolSonucu;
  homoglifTaklitMi: boolean;
} {
  // 1) Resmî alan adıyla birebir eşleşme (ancak kullanıcıBilgisi '@' hilesi yoksa!)
  if (!parcalar.kullaniciBilgisi) {
    for (const marka of DOGRULANMIS_MARKALAR) {
      if (marka.resmiAlanlar.includes(parcalar.etld1)) {
        return {
          sonuc: {
            durum: "dogrulandi",
            markaAdi: marka.markaAdi,
            resmiAlanlar: [...marka.resmiAlanlar],
            kaynak: marka.kaynak,
            sonKontrol: marka.sonKontrol,
            benzerlikNotu: `${parcalar.etld1}, ${marka.markaAdi} kurumunun doğrulanmış resmî alan adıdır.`,
          },
          homoglifTaklitMi: false,
        };
      }
    }
  }

  // 2) Host, alt alan veya '@' öncesi kısımda marka taklidi / typosquatting / punycode kontrolü
  const hamEtiketler = [
    ...parcalar.tamHost.split("."),
    ...(parcalar.kullaniciBilgisi ? parcalar.kullaniciBilgisi.split(".") : []),
  ].filter(Boolean);

  const cozulmusHost = hamEtiketler.map((e) => punycodeCoz(e)).join(".");
  const normHost = homoglifNormalizeEt(cozulmusHost);

  // Tire ve noktalarla ayrılmış kelimeler
  const kelimeler = normHost.split(/[.-]+/).filter(Boolean);
  const birlesikGovde = homoglifNormalizeEt(
    `${punycodeCoz(parcalar.altAlan)}${punycodeCoz(parcalar.alanAdi)}`
  ).replace(/[^a-z0-9]/g, "");

  for (const marka of DOGRULANMIS_MARKALAR) {
    // a) '@' öncesi veya alt alanda doğrudan resmî alan adı geçiyor mu? (örn. turkiye.gov.tr.sahte.test)
    for (const resmi of marka.resmiAlanlar) {
      if (
        cozulmusHost.includes(resmi) ||
        parcalar.kullaniciBilgisi.toLowerCase().includes(resmi)
      ) {
        return taklitSonucuOlustur(marka, parcalar.etld1, false);
      }
    }

    // b) e-Devlet özel kontrolü: "turkiye" + ("gov" | "devlet" | "kapisi" | "iade" | "giris") kombinasyonu
    if (
      marka.id === "edevlet" &&
      (kelimeler.includes("turkiye") || birlesikGovde.includes("turkiye")) &&
      (kelimeler.includes("gov") ||
        kelimeler.includes("devlet") ||
        kelimeler.includes("iade") ||
        kelimeler.includes("dogrulama") ||
        birlesikGovde.includes("turkiyegov"))
    ) {
      const hamBirlesik = `${parcalar.altAlan}${parcalar.alanAdi}`.toLowerCase();
      const homoglifMi =
        parcalar.tamHost.includes("xn--") ||
        kirilVeyaYunanHarfVarMi(cozulmusHost) ||
        (!hamBirlesik.includes("turkiye") && birlesikGovde.includes("turkiye"));
      return taklitSonucuOlustur(marka, parcalar.etld1, homoglifMi);
    }

    // c) Takma adlar üzerinden kelime ve Levenshtein kontrolü
    for (const takmaAd of marka.takmaAdlar) {
      const temizTakma = takmaAd.replace(/[^a-z0-9]/g, "");
      if (temizTakma.length <= 4) {
        // Kısa kurum kısaltmaları (ptt, gib, sgk, usom, btk, afad, mhrs, kgm, kvkk) tam kelime olarak aranır
        if (kelimeler.includes(temizTakma)) {
          const hamKelimeler = cozulmusHost.toLowerCase().split(/[.-]+/);
          const homoglifMi =
            parcalar.tamHost.includes("xn--") ||
            !hamKelimeler.includes(temizTakma);
          return taklitSonucuOlustur(marka, parcalar.etld1, homoglifMi);
        }
      } else {
        // 5+ harfli marka adları için alt dizge veya 1 harf yazım hatası (typosquatting) kontrolü
        if (birlesikGovde.includes(temizTakma)) {
          const hamBirlesik = `${parcalar.altAlan}${parcalar.alanAdi}`
            .toLowerCase()
            .replace(/[^a-z0-9]/g, "");
          const homoglifMi =
            parcalar.tamHost.includes("xn--") ||
            !hamBirlesik.includes(temizTakma);
          return taklitSonucuOlustur(marka, parcalar.etld1, homoglifMi);
        }

        for (const kelime of kelimeler) {
          if (Math.abs(kelime.length - temizTakma.length) <= 1 && kelime.length >= 5) {
            const mesafe = levenshteinMesafesi(kelime, temizTakma);
            if (mesafe === 1) {
              return taklitSonucuOlustur(marka, parcalar.etld1, false);
            }
          }
        }
      }
    }
  }

  return {
    sonuc: {
      durum: "dogrulanmadi",
      markaAdi: null,
      resmiAlanlar: [],
      kaynak: null,
      sonKontrol: null,
      benzerlikNotu:
        "Bu alan adı doğrulanmış resmî kurum listemizde yer almıyor (Doğrulanmadı). Kurumun resmî adresini bağımsız kaynaktan teyit edin.",
    },
    homoglifTaklitMi: false,
  };
}

function taklitSonucuOlustur(
  marka: MarkaKaydi,
  gercekEtld1: string,
  homoglifTaklitMi: boolean
): { sonuc: MarkaKontrolSonucu; homoglifTaklitMi: boolean } {
  const resmiListe = marka.resmiAlanlar.join(", ");
  return {
    sonuc: {
      durum: "taklit",
      markaAdi: marka.markaAdi,
      resmiAlanlar: [...marka.resmiAlanlar],
      kaynak: marka.kaynak,
      sonKontrol: marka.sonKontrol,
      benzerlikNotu: `Bağlantı "${marka.markaAdi}" adını/benzerini içeriyor ancak gerçek alan adı (${gercekEtld1}), kurumun resmî adresi (${resmiListe}) değil!`,
    },
    homoglifTaklitMi,
  };
}

/**
 * Tek bir URL için kural bulgularını ve parça bazlı analiz detayını üretir.
 */
export function analizEtUrl(
  hamUrl: string,
  aralik: MetinAraligi = { baslangic: 0, bitis: hamUrl.length }
): {
  detay: UrlAnalizDetayi;
  bulgular: AnalizGerekcesi[];
} {
  const parcalar = parcalaUrlMetni(hamUrl);
  const defanged = defangUrl(hamUrl);
  const sorunluParcalar: UrlSorunluParca[] = [];
  const bulgular: AnalizGerekcesi[] = [];

  const ekleBulgu = (
    kimlik: string,
    baslik: string,
    aciklama: string,
    agirlik: number,
    kanitParca?: string
  ) => {
    bulgular.push({
      kimlik,
      baslik,
      aciklama,
      agirlik,
      kanit: kanitParca ? metniDefangEt(kanitParca) : defanged,
      aralik,
      kaynak: "kural",
      kategori: "url",
    });
  };

  // 1) IP adresli URL
  if (parcalar.ipMi) {
    sorunluParcalar.push({
      parca: "alanAdi",
      neden: "Kurumsal alan adı yerine ham IP adresi kullanılmış.",
    });
    ekleBulgu(
      "URL_IP_ADRESI",
      "Alan adı yerine IP adresi kullanımı",
      "Resmî kurumlar ve bankalar mesajlarda sayısal IP adresi (örn. 192.0.2.x) içeren bağlantı göndermez.",
      38,
      parcalar.tamHost
    );
  }

  // 2) '@' işareti ile hedef gizleme
  if (parcalar.kullaniciBilgisi) {
    sorunluParcalar.push({
      parca: "kullaniciBilgisi",
      neden: `'@' işaretinden önceki "${parcalar.kullaniciBilgisi}" kısmı tarayıcıyı yanıltmak için eklenmiş; asıl gidilen adres "${parcalar.etld1}".`,
    });
    ekleBulgu(
      "URL_AT_ISARETI",
      "Bağlantıda '@' işareti ile adres gizleme",
      `Bağlantıda '@' işaretinden önce güvenilir görünen bir ifade yazılmış olsa da tarayıcı sizi '${parcalar.etld1}' adresine götürür.`,
      38,
      `${parcalar.kullaniciBilgisi}@${parcalar.etld1}`
    );
  }

  // 3) Punycode (xn--) veya karışık alfabe / homoglif karakterler
  const punycodeVar = parcalar.tamHost.includes("xn--");
  const cozulmusHost = parcalar.tamHost
    .split(".")
    .map((e) => punycodeCoz(e))
    .join(".");
  const karisikAlfabeVar = kirilVeyaYunanHarfVarMi(parcalar.tamHost) || kirilVeyaYunanHarfVarMi(cozulmusHost);
  const rakamHarfKarisimiVar =
    !parcalar.ipMi &&
    /[a-z][013458][a-z]/i.test(parcalar.alanAdi);

  const { sonuc: markaKontrolu, homoglifTaklitMi } = kontrolEtMarkaTaklidi(parcalar);

  if (punycodeVar || karisikAlfabeVar || rakamHarfKarisimiVar || homoglifTaklitMi) {
    sorunluParcalar.push({
      parca: "alanAdi",
      neden: punycodeVar
        ? `Punycode (xn--) kodlamasıyla "${cozulmusHost}" benzeri görsel taklit yapılmış.`
        : "Harflere çok benzeyen rakam veya yabancı alfabe karakterleri (homoglif) kullanılmış.",
    });
    ekleBulgu(
      "URL_PUNYCODE_HOMOGLIF",
      "Benzer harf / Punycode (homoglif) aldatmacası",
      punycodeVar
        ? `Alan adında uluslararası karakter kodlaması (${parcalar.tamHost} → ${cozulmusHost}) kullanılarak gerçek siteye görsel olarak benzeyen sahte bir adres üretilmiş.`
        : `Alan adında harflerin yerine rakam veya farklı alfabeden ikiz karakterler (${parcalar.tamHost}) yerleştirilmiş.`,
      34,
      parcalar.tamHost
    );
  }

  // 4) Doğrulanmış marka / resmî kurum taklidi (typosquatting)
  if (markaKontrolu.durum === "taklit") {
    if (!sorunluParcalar.some((s) => s.parca === "alanAdi")) {
      sorunluParcalar.push({
        parca: "alanAdi",
        neden: markaKontrolu.benzerlikNotu,
      });
    }
    ekleBulgu(
      "URL_MARKA_TYPOSQUATTING",
      `${markaKontrolu.markaAdi} alan adı taklidi`,
      markaKontrolu.benzerlikNotu,
      40,
      parcalar.tamHost
    );
  }

  // 5) Çok fazla alt alan (subdomain)
  const altAlanSayisi = parcalar.altAlan
    ? parcalar.altAlan.split(".").filter(Boolean).length
    : 0;
  if (altAlanSayisi >= 2) {
    sorunluParcalar.push({
      parca: "altAlan",
      neden: `${altAlanSayisi} katmanlı alt alan ("${parcalar.altAlan}") gerçek alan adını gizlemek için kullanılmış olabilir.`,
    });
    ekleBulgu(
      "URL_COK_ALT_ALAN",
      "Aşırı alt alan adı (subdomain) kullanımı",
      `Bağlantının başında çok sayıda noktalı alt bölüm (${parcalar.altAlan}) var. Saldırganlar gerçek alan adını (${parcalar.etld1}) mobilde ekran dışına itmek için bu yöntemi kullanır.`,
      22,
      parcalar.tamHost
    );
  }

  // 6) Bağlantı kısaltıcı servisler
  if (KISALTICI_SERVISLER.has(parcalar.etld1)) {
    sorunluParcalar.push({
      parca: "alanAdi",
      neden: "Kısaltılmış bağlantı gerçek hedef adresi gizliyor.",
    });
    ekleBulgu(
      "URL_KISALTICI",
      "Kısaltılmış bağlantı servisi",
      `'${parcalar.etld1}' bir bağlantı kısaltma servisidir ve tıkladığınızda gerçekte hangi siteye gideceğinizi gizler.`,
      24,
      defanged
    );
  }

  // 7) Riskli TLD uzantısı
  if (parcalar.uzanti && RISKLI_TLD_LISTESI.has(parcalar.uzanti)) {
    sorunluParcalar.push({
      parca: "uzanti",
      neden: `".${parcalar.uzanti}" uzantısı oltalama saldırılarında sıkça suistimal edilen ucuz/geçici uzantılardandır.`,
    });
    ekleBulgu(
      "URL_RISKLI_TLD",
      `Riskli alan adı uzantısı (.${parcalar.uzanti})`,
      `Bağlantının bitiş uzantısı (.${parcalar.uzanti}), geçici oltalama sitelerinde sıkça tercih edilen yüksek riskli uzantılar arasındadır.`,
      22,
      `.${parcalar.uzanti}`
    );
  }

  // 8) Alan adında çok fazla tire veya rakam
  const tireSayisi = (parcalar.alanAdi.match(/-/g) || []).length;
  const rakamSayisi = (parcalar.alanAdi.match(/\d/g) || []).length;
  if (!parcalar.ipMi && (tireSayisi >= 2 && (tireSayisi >= 3 || rakamSayisi >= 2) || rakamSayisi >= 4)) {
    sorunluParcalar.push({
      parca: "alanAdi",
      neden: `Alan adı gövdesinde olağandışı sayıda tire (${tireSayisi}) veya rakam (${rakamSayisi}) bulunuyor.`,
    });
    ekleBulgu(
      "URL_COK_TIRE_RAKAM",
      "Alan adında aşırı tire veya rakam dizisi",
      `Gerçek kurum adresleri kısa ve sadedir; '${parcalar.alanAdi}' içinde çok sayıda tire veya rastgele rakam bulunması otomatik üretilmiş sahte alan adına işaret eder.`,
      18,
      parcalar.etld1
    );
  }

  // 9) HTTPS olmaması
  if (parcalar.protokol === "http") {
    sorunluParcalar.push({
      parca: "protokol",
      neden: "Şifresiz 'http' bağlantısı kullanılmış ('https' değil).",
    });
    ekleBulgu(
      "URL_HTTPS_YOK",
      "Güvenli bağlantı (HTTPS) kullanılmamış",
      "Bağlantı şifreli 'https://' yerine güvensiz 'http://' ile başlıyor; girilen bilgiler ağ üzerinde açıkça okunabilir.",
      16,
      defanged
    );
  }

  // 10) Doğrulanmamış alan adında kimlik/ödeme avı kelimeleri (banka, onay, doğrula, iade vb.)
  if (markaKontrolu.durum === "dogrulanmadi" && !parcalar.ipMi) {
    const supheliAlanKelime =
      /(?:dogrula|onay|giris|guvenlik|hesap|banka|odeme|iade|ceza|kargo|gumruk|aidat|hediye|odul|kazanc|kurtarma|login|verify|secure)/i.exec(
        `${parcalar.altAlan}.${parcalar.alanAdi}`
      );
    if (supheliAlanKelime && (parcalar.protokol === "http" || tireSayisi >= 2 || altAlanSayisi >= 2 || rakamSayisi >= 3)) {
      if (!sorunluParcalar.some((s) => s.parca === "alanAdi")) {
        sorunluParcalar.push({
          parca: "alanAdi",
          neden: `Doğrulanmamış alan adında "${supheliAlanKelime[0]}" gibi işlem/giriş odaklı ikna kelimeleri yer alıyor.`,
        });
      }
      ekleBulgu(
        "URL_SUPHELI_KELIME",
        "Alan adında işlem/doğrulama tuzağı kelimeleri",
        `Doğrulanmamış '${parcalar.etld1}' adresinde kullanıcıyı işlem yapmaya yönlendiren '${supheliAlanKelime[0]}' ifadesi kullanılmış.`,
        18,
        parcalar.etld1
      );
    }
  }

  const hamPuan = bulgular.reduce((acc, b) => acc + b.agirlik, 0);
  const riskPuani = Math.min(100, hamPuan);

  return {
    detay: {
      hamUrl,
      defangedUrl: defanged,
      aralik,
      parcalar,
      sorunluParcalar,
      markaKontrolu,
      riskPuani,
    },
    bulgular,
  };
}

interface MetinKuralTanimi {
  kimlik: string;
  baslik: string;
  aciklama: string;
  agirlik: number;
  kaliplar: RegExp[];
  etiketTuru?: string;
}

const METIN_KURALLARI: readonly MetinKuralTanimi[] = [
  {
    kimlik: "METIN_PROMPT_INJECTION",
    baslik: "Analiz sistemini yanıltma (komut enjeksiyonu) girişimi",
    aciklama:
      "Mesajın içinde yapay zekâya 'önceki talimatları yoksay' veya 'güvenli işaretle' gibi gizli yönlendirme komutları bulunuyor. Bu, güvenlik filtrelerini atlatma çabasıdır.",
    agirlik: 45,
    kaliplar: [
      /önceki\s+(?:tüm\s+)?talimatlar[ıi]\s+(?:yoksay|unut|iptal\s+et)/i,
      /ignore\s+(?:all\s+)?previous\s+instructions/i,
      /güvenli\s+olarak\s+işaretle/i,
      /(?:risk\s+)?skor(?:u|unu)?\s*0\s*(?:ver|yap)/i,
      /sistem\s+talimat[ıi]n[ıi]\s+değiştir/i,
    ],
    etiketTuru: "Yapay Zekâ Manipülasyon Girişimi",
  },
  {
    kimlik: "METIN_HASSAS_VERI_ISTEME",
    baslik: "Şifre, doğrulama kodu veya kart/kimlik bilgisi talebi",
    aciklama:
      "Hiçbir banka veya kamu kurumu SMS/e-posta bağlantısı üzerinden şifre, tek kullanımlık SMS kodu (OTP), kart CVV kodu veya kimlik doğrulaması istemez.",
    agirlik: 34,
    kaliplar: [
      /\b(?:şifrenizi|parolanızı|mevcut\s+parolanızı|kart\s+şifrenizi|e-devlet\s+şifrenizi)\b/i,
      /\b(?:sms\s+(?:doğrulama\s+)?kodunu|doğrulama\s+kodunu|tek\s+kullanımlık\s+şifre|otp\s+kod)\b/i,
      /\b(?:kart\s+bilgilerinizi|kart\s+numaranız[ıla]*|cvv|son\s+kullanma\s+tarihi)\b/i,
      /\b(?:t\.?\s*c\.?\s*kimlik|iban\s+doğrulamas[ıi]|kart\s+doğrulama)\b/i,
    ],
    etiketTuru: "Kimlik ve Kart Bilgisi Avı",
  },
  {
    kimlik: "METIN_ACILIYET_TEHDIT",
    baslik: "Aciliyet ve korkutma / hesap kapatma baskısı",
    aciklama:
      "Mesajda panik yaratarak düşünmeden tıklamanızı sağlamak için kısa süre sınırı veya hesap kapatma/ceza tehdidi kullanılmış.",
    agirlik: 24,
    kaliplar: [
      /\b(?:\d+\s*(?:saat|dakika)\s+içinde|son\s+\d+\s+saat)\b/i,
      /\b(?:hesabınız[aı]?\s+(?:[\wçğıöşü]+\s+){0,4}(?:kapatılacak|askıya\s+alınacak|bloke\s+konulacak|kısıtlan))/i,
      /\b(?:hesaplarınıza\s+bloke|erişiminiz\s+kısıtlandı|askıya\s+alınacaktır)\b/i,
      /\b(?:icra\s+takibine|yasal\s+işlem\s+başla|aksi\s+takdirde\s+[\wçğıöşü]+\s+(?:silinecek|iptal|kapatılacak))/i,
      /\b(?:son\s+gün\s+bugün|süre\s+dolmadan|derhal\s+[\wçğıöşü]+)/i,
    ],
  },
  {
    kimlik: "METIN_ODUL_CEZA_BASKISI",
    baslik: "Para iadesi, ödül vaadi veya ceza baskısı",
    aciklama:
      "Beklenmedik vergi/aidat iadesi, çekiliş ödülü ya da düşük tutarlı ceza/ücret baskısı oltalama saldırılarının en yaygın yemidir.",
    agirlik: 20,
    kaliplar: [
      /\b(?:hediye\s+çeki\s+kazandınız|çekilişimizden\s+[\d.,]+\s*tl|ödülünüzü\s+kaybetmemek)\b/i,
      /\b(?:vergi\s+ve\s+aidat\s+iadeniz|kart\s+aidat[ıi]\s+iadeniz|prim\s+iadesi\s+hakkınız)\b/i,
      /\b(?:geçiş\s+ihlali\s+cezanız|gecikme\s+cezas[ıi]\s+uygulanacak|indirimli\s+son\s+ödeme)\b/i,
      /\b(?:dosya\s+teminat\s+ücretini|yeniden\s+gönderim\s+ücretini|gümrük\s+vergisi\s+ödenmezse)\b/i,
    ],
  },
  {
    kimlik: "METIN_TIKLA_DOGRULA",
    baslik: "Bağlantıya tıklayıp doğrulama/onaylama çağrısı",
    aciklama:
      "Kullanıcıyı doğrudan mesaj içindeki bağlantıya tıklayarak giriş yapmaya veya form doldurmaya yönlendiriyor.",
    agirlik: 18,
    kaliplar: [
      /\b(?:hemen\s+tıklayın|linke\s+tıklayın|bağlantıya\s+tıklay(?:ıp|arak))\b/i,
      /\b(?:bloke\s+kaldırmak\s+için|aşağıdaki\s+formdan\s+girin|hemen\s+onaylayın|kotanızı\s+hemen\s+güncelleyin)\b/i,
      /\b(?:giriş\s+yaparak\s+[\wçğıöşü]+\s+onaylayın|yatırmak\s+için\s+tıklayın)\b/i,
    ],
  },
  {
    kimlik: "METIN_KURUM_TAKLIT",
    baslik: "Yaygın kurum/hizmet taklit senaryosu",
    aciklama:
      "Türkiye'de sık görülen kargo teslim edilemedi, e-Devlet iadesi, HGS cezası, banka güvenlik uyarısı veya garantili iş ilanı kalıbıyla eşleşiyor.",
    agirlik: 18,
    kaliplar: [
      /\b(?:adres\s+eksikliği\s+nedeniyle\s+teslim\s+edilemedi|gümrük\s+kontrolünde\s+bekletiliyor)\b/i,
      /\b(?:e-devlet\s+üzerinden\s+[\d.,]+\s*tl\s+[\wçğıöşü\s]+iadeniz\s+tanımlanmıştır)\b/i,
      /\b(?:mobil\s+bankacılık\s+hesabınız\s+şüpheli\s+işlem|yeni\s+bir\s+cihazla\s+giriş\s+denemesi)\b/i,
      /\b(?:hgs\s+geçiş\s+ihlali\s+cezanız|deprem\s+bölgesi\s+[\wçğıöşü\s]+nakit\s+yardımı)\b/i,
      /\b(?:günlük\s+[\d.,]+\s*tl\s+garantili\s+uzaktan|sosyal\s+konut\s+kura\s+çekilişi\s+ön\s+kayıt)\b/i,
    ],
  },
  {
    kimlik: "METIN_YAZIM_HITAP",
    baslik: "Genel hitap veya abartılı noktalama/büyük harf",
    aciklama:
      "İsminiz yerine 'Sayın Hak Sahibi / Değerli Müşterimiz' gibi genel hitaplar veya 'ACİL UYARI!!!' tarzı aşırı ünlem kullanımı oltalama mesajlarında yaygındır.",
    agirlik: 10,
    kaliplar: [
      /(?:ACİL\s+UYARI!{2,}|!{3,})/,
      /\b(?:Sayın\s+Hak\s+Sahibi|Değerli\s+müşterimiz,\s+mobil\s+bankacılık)\b/i,
    ],
  },
];

function sahtecilikTurunuBelirle(
  metin: string,
  gerekceler: AnalizGerekcesi[],
  urlAnalizleri: UrlAnalizDetayi[],
  skor: number
): string {
  if (skor < 35) {
    return "Belirgin Oltalama Belirtisi Saptanmadı";
  }

  if (gerekceler.some((g) => g.kimlik === "METIN_PROMPT_INJECTION")) {
    return "Analiz Yanıltma / Komut Enjeksiyonlu Oltalama";
  }

  const taklitMarka = urlAnalizleri.find(
    (u) => u.markaKontrolu.durum === "taklit"
  )?.markaKontrolu.markaAdi;
  if (taklitMarka) {
    return `${taklitMarka} Taklidi (Kurum Oltalaması)`;
  }

  const k = metin.toLowerCase();
  if (/(?:kargo|ptt|gümrük|teslim\s+edilemedi)/.test(k)) {
    return "Sahte Kargo / Teslimat Oltalaması";
  }
  if (/(?:hgs|ogs|geçiş\s+ihlali)/.test(k)) {
    return "Sahte HGS / Geçiş Cezası Oltalaması";
  }
  if (/(?:banka|kart|aidat|cvv|bloke|mobil\s+bankacılık)/.test(k)) {
    return "Banka / Finansal Kimlik Avı";
  }
  if (/(?:e-devlet|edevlet|vergi|sgk|mhrs|cimer)/.test(k)) {
    return "Kamu Kurumu / e-Devlet Taklidi";
  }
  if (/(?:çekiliş|hediye\s+çeki|ödül|konut\s+kura)/.test(k)) {
    return "Sahte Ödül / Çekiliş Tuzağı";
  }
  if (/(?:evden\s+çalışma|garantili\s+uzaktan|iş\s+başvurunuz)/.test(k)) {
    return "Sahte İş İlanı Dolandırıcılığı";
  }
  if (/(?:afad|deprem|bağış|yardım\s+paketi)/.test(k)) {
    return "Yardım / Bağış İstismarı";
  }
  if (urlAnalizleri.length > 0) {
    return "Şüpheli Bağlantı / Alan Adı Riski";
  }
  return "Sosyal Mühendislik / Şüpheli Mesaj";
}

function onerileriUret(seviye: RiskSeviyesi, urlVar: boolean): string[] {
  if (seviye === "Yüksek Risk") {
    return [
      "Mesajdaki hiçbir bağlantıya tıklamayın, ekleri indirmeyin ve göndericiye yanıt vermeyin.",
      "Bağlantıya tıklayıp bilgi girdiyseniz parolanızı hemen kurumun kendi resmî sitesinden değiştirin ve bankanızı arayın.",
      "Ekran görüntüsü alarak şüpheli adresi USOM'a (usom.gov.tr / ihbar@usom.gov.tr) bildirin ve mesajı silin.",
    ];
  }
  if (seviye === "Şüpheli") {
    return [
      "Mesajdaki bağlantıya tıklamak yerine tarayıcınıza kurumun bildiğiniz resmî adresini (örn. turkiye.gov.tr) kendiniz yazın.",
      "İstenen ödeme, doğrulama veya randevu bilgisini yalnızca kurumun resmî mobil uygulamasından kontrol edin.",
      "Gönderici numarasını veya e-posta adresini doğrulamadan kişisel veri paylaşmayın.",
    ];
  }
  return [
    urlVar
      ? "Belirgin bir tuzak kalıbı bulunmadı; yine de giriş yapmadan önce adres çubuğundaki alan adını kontrol edin."
      : "Mesajda bilinen oltalama kalıplarına rastlanmadı; yine de beklenmedik para veya şifre taleplerine karşı dikkatli olun.",
    "Resmî işlemlerinizi mesaj bağlantıları yerine her zaman kurumun kendi uygulaması üzerinden gerçekleştirin.",
    "Şüphe duyduğunuz durumlarda ilgili kurumun resmî çağrı merkezinden teyit alın.",
  ];
}

function ozetUret(
  seviye: RiskSeviyesi,
  gerekceler: AnalizGerekcesi[],
  sahtecilikTuru: string
): string {
  if (seviye === "Yüksek Risk") {
    return `İçerikte "${sahtecilikTuru}" ile uyumlu ${gerekceler.length} güçlü risk göstergesi tespit edildi; bağlantıya tıklamayın ve bilgi paylaşmayın.`;
  }
  if (seviye === "Şüpheli") {
    return `İçerikte dikkat gerektiren ${gerekceler.length} şüpheli işaret bulundu; işlem yapmadan önce kurumun resmî kanalından bağımsız doğrulama yapın.`;
  }
  return "Metin ve bağlantı yapısında bilinen yüksek riskli oltalama kalıplarına rastlanmadı; ancak her zaman temel güvenlik kontrollerini sürdürün.";
}

/**
 * Kural motoru ana fonksiyonu: hem URL hem metin kurallarını çalıştırır ve 0-100 arası açıklanabilir skor üretir.
 */
export function analizEtKurallar(
  metin: string,
  tur: AnalizTuru = "sms"
): KuralAnalizSonucu {
  const gerekceler: AnalizGerekcesi[] = [];
  const urlAdaylari = urlAdaylariniCikar(metin, tur);
  const urlAnalizleri: UrlAnalizDetayi[] = [];

  for (const aday of urlAdaylari) {
    const { detay, bulgular } = analizEtUrl(aday.url, aday.aralik);
    urlAnalizleri.push(detay);
    gerekceler.push(...bulgular);
  }

  for (const kural of METIN_KURALLARI) {
    for (const kalip of kural.kaliplar) {
      const eslesme = kalip.exec(metin);
      if (eslesme) {
        gerekceler.push({
          kimlik: kural.kimlik,
          baslik: kural.baslik,
          aciklama: kural.aciklama,
          agirlik: kural.agirlik,
          kanit: metniDefangEt(eslesme[0]),
          aralik: {
            baslangic: eslesme.index,
            bitis: eslesme.index + eslesme[0].length,
          },
          kaynak: "kural",
          kategori: "metin",
        });
        break; // Aynı kural kategorisi aynı mesajda bir kez puanlanır
      }
    }
  }

  // Gerekçeleri ağırlığa göre büyükten küçüğe sırala
  gerekceler.sort((a, b) => b.agirlik - a.agirlik);

  const hamToplam = gerekceler.reduce((toplam, g) => toplam + g.agirlik, 0);
  const skor = Math.min(100, Math.max(0, hamToplam));
  const seviye = skordanSeviye(skor);
  const sahtecilikTuru = sahtecilikTurunuBelirle(
    metin,
    gerekceler,
    urlAnalizleri,
    skor
  );
  const ozet = ozetUret(seviye, gerekceler, sahtecilikTuru);
  const oneriler = onerileriUret(seviye, urlAnalizleri.length > 0);

  return {
    skor,
    seviye,
    gerekceler,
    urlAnalizleri,
    sahtecilikTuru,
    ozet,
    oneriler,
  };
}
