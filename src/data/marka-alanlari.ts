export interface MarkaKaydi {
  id: string;
  markaAdi: string;
  resmiAlanlar: string[];
  takmaAdlar: string[];
  kaynak: string;
  sonKontrol: string;
}

/**
 * Yalnızca doğruluğu kesin olarak teyit edilmiş resmî kamu/kurum alan adları yer alır.
 * Bu listede bulunmayan markalar ve ticari alan adları analizde açıkça "doğrulanmadı" rozeti alır.
 */
export const DOGRULANMIS_MARKALAR: readonly MarkaKaydi[] = [
  {
    id: "edevlet",
    markaAdi: "e-Devlet Kapısı",
    resmiAlanlar: ["turkiye.gov.tr"],
    takmaAdlar: ["edevlet", "e-devlet", "turkiyegov", "edevletkapisi"],
    kaynak: "T.C. Cumhurbaşkanlığı Dijital Dönüşüm Ofisi — Resmî e-Devlet Kapısı",
    sonKontrol: "2026-12-14",
  },
  {
    id: "usom",
    markaAdi: "USOM (Ulusal Siber Olaylara Müdahale Merkezi)",
    resmiAlanlar: ["usom.gov.tr"],
    takmaAdlar: ["usom"],
    kaynak: "BTK / USOM Resmî Web Portalı",
    sonKontrol: "2026-12-14",
  },
  {
    id: "btk",
    markaAdi: "BTK (Bilgi Teknolojileri ve İletişim Kurumu)",
    resmiAlanlar: ["btk.gov.tr"],
    takmaAdlar: ["btk"],
    kaynak: "Bilgi Teknolojileri ve İletişim Kurumu Resmî Sitesi",
    sonKontrol: "2026-12-14",
  },
  {
    id: "gib",
    markaAdi: "Gelir İdaresi Başkanlığı (GİB)",
    resmiAlanlar: ["gib.gov.tr"],
    takmaAdlar: ["gib", "geliridaresi", "dijitalgib", "interaktifvergi"],
    kaynak: "T.C. Hazine ve Maliye Bakanlığı Gelir İdaresi Başkanlığı",
    sonKontrol: "2026-12-14",
  },
  {
    id: "sgk",
    markaAdi: "Sosyal Güvenlik Kurumu (SGK)",
    resmiAlanlar: ["sgk.gov.tr"],
    takmaAdlar: ["sgk", "sosyalguvenlik"],
    kaynak: "T.C. Sosyal Güvenlik Kurumu Resmî Web Sitesi",
    sonKontrol: "2026-12-14",
  },
  {
    id: "ptt",
    markaAdi: "PTT",
    resmiAlanlar: ["ptt.gov.tr"],
    takmaAdlar: ["ptt", "pttkargo", "hgsmusteri"],
    kaynak: "PTT A.Ş. Resmî Kurumsal Portalı",
    sonKontrol: "2026-12-14",
  },
  {
    id: "kgm",
    markaAdi: "Karayolları Genel Müdürlüğü (KGM)",
    resmiAlanlar: ["kgm.gov.tr"],
    takmaAdlar: ["kgm", "karayollari"],
    kaynak: "T.C. Ulaştırma ve Altyapı Bakanlığı KGM Resmî Sitesi",
    sonKontrol: "2026-12-14",
  },
  {
    id: "mhrs",
    markaAdi: "MHRS (Merkezi Hekim Randevu Sistemi)",
    resmiAlanlar: ["mhrs.gov.tr"],
    takmaAdlar: ["mhrs"],
    kaynak: "T.C. Sağlık Bakanlığı MHRS Resmî Portalı",
    sonKontrol: "2026-12-14",
  },
  {
    id: "iskur",
    markaAdi: "İŞKUR (Türkiye İş Kurumu)",
    resmiAlanlar: ["iskur.gov.tr"],
    takmaAdlar: ["iskur"],
    kaynak: "Türkiye İş Kurumu Genel Müdürlüğü Resmî Sitesi",
    sonKontrol: "2026-12-14",
  },
  {
    id: "afad",
    markaAdi: "AFAD",
    resmiAlanlar: ["afad.gov.tr"],
    takmaAdlar: ["afad"],
    kaynak: "T.C. İçişleri Bakanlığı AFAD Resmî Web Sitesi",
    sonKontrol: "2026-12-14",
  },
  {
    id: "cimer",
    markaAdi: "CİMER",
    resmiAlanlar: ["cimer.gov.tr"],
    takmaAdlar: ["cimer"],
    kaynak: "T.C. Cumhurbaşkanlığı İletişim Başkanlığı CİMER Portalı",
    sonKontrol: "2026-12-14",
  },
  {
    id: "kvkk",
    markaAdi: "KVKK",
    resmiAlanlar: ["kvkk.gov.tr"],
    takmaAdlar: ["kvkk"],
    kaynak: "Kişisel Verileri Koruma Kurumu Resmî Web Sitesi",
    sonKontrol: "2026-12-14",
  },
] as const;
