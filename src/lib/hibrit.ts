import {
  type AnalizGerekcesi,
  type AnalizTuru,
  type KuralAnalizSonucu,
  type MetinAraligi,
  type RiskSeviyesi,
  type UrlAnalizDetayi,
  metniDefangEt,
  skordanSeviye,
} from "@/lib/kurallar";
import type { MaskeTuru } from "@/lib/maskele";

export interface LlmGerekce {
  baslik: string;
  aciklama: string;
  kanit: string;
}

export interface LlmAnalizCiktisi {
  riskSeviyesi: RiskSeviyesi;
  skor: number;
  gerekceler: LlmGerekce[];
  sahtecilikTuru: string;
  ozet: string;
  oneriler: string[];
  okunanMetin?: string;
}

export interface EkDosyaBilgisi {
  dosyaAdi: string;
  kategori: "gorsel" | "belge" | "metin_dosyasi";
}

export type CalismaModu = "hibrit" | "yerel";

export interface HibritAnalizSonucu {
  girdiMetni: string;
  tur: AnalizTuru;
  skor: number;
  seviye: RiskSeviyesi;
  kuralSkoru: number;
  llmSkoru: number | null;
  calismaModu: CalismaModu;
  motorEtiketi: "Hibrit Motor (Kural + Yapay Zekâ)" | "Yerel Motor";
  celiskiUyarisi: boolean;
  celiskiAciklamasi: string | null;
  sahtecilikTuru: string;
  ozet: string;
  gerekceler: AnalizGerekcesi[];
  oneriler: string[];
  urlAnalizleri: UrlAnalizDetayi[];
  maskeleme: {
    toplamMaskelenen: number;
    turler: MaskeTuru[];
    ozetNotu: string | null;
  };
  ekBilgisi?: EkDosyaBilgisi | null;
  analizZamani: string;
}

function metindeKanitAraligiBul(
  metin: string,
  kanit: string
): MetinAraligi | null {
  const temizKanit = kanit.trim();
  if (temizKanit.length < 3) return null;

  const kucukMetin = metin.toLowerCase();
  const adaylar = [
    temizKanit.toLowerCase(),
    temizKanit.toLowerCase().replace(/^hxxps:\/\//, "https://").replace(/^hxxp:\/\//, "http://"),
  ];

  for (const aday of adaylar) {
    const idx = kucukMetin.indexOf(aday);
    if (idx !== -1) {
      return {
        baslangic: idx,
        bitis: idx + aday.length,
      };
    }
  }

  return null;
}

/**
 * Kural motoru çıktısı ile varsa LLM çıktısını birleştirir.
 * İki motor arasındaki fark > 30 puan ise "Motorlar farklı görüşte" uyarısı üretir ve ihtiyatlı (yüksek) skoru baz alır.
 * LLM kapalı veya hatalı ise uygulama "Yerel Motor" modunda tam işlevsel sonuç üretir.
 */
export function birlestirAnalizSonuclari(param: {
  girdiMetni: string;
  tur: AnalizTuru;
  kuralSonucu: KuralAnalizSonucu;
  llmSonucu: LlmAnalizCiktisi | null;
  maskeleme: {
    toplamMaskelenen: number;
    turler: MaskeTuru[];
    ozetNotu: string | null;
  };
  ekBilgisi?: EkDosyaBilgisi | null;
}): HibritAnalizSonucu {
  const { girdiMetni, tur, kuralSonucu, llmSonucu, maskeleme, ekBilgisi = null } = param;
  const analizZamani = new Date().toISOString();

  if (!llmSonucu) {
    return {
      girdiMetni,
      tur,
      skor: kuralSonucu.skor,
      seviye: kuralSonucu.seviye,
      kuralSkoru: kuralSonucu.skor,
      llmSkoru: null,
      calismaModu: "yerel",
      motorEtiketi: "Yerel Motor",
      celiskiUyarisi: false,
      celiskiAciklamasi: null,
      sahtecilikTuru: kuralSonucu.sahtecilikTuru,
      ozet: kuralSonucu.ozet,
      gerekceler: kuralSonucu.gerekceler,
      oneriler: kuralSonucu.oneriler,
      urlAnalizleri: kuralSonucu.urlAnalizleri,
      maskeleme,
      ekBilgisi,
      analizZamani,
    };
  }

  const llmSkoru = Math.min(100, Math.max(0, Math.round(llmSonucu.skor)));
  const fark = Math.abs(kuralSonucu.skor - llmSkoru);
  const celiskiUyarisi = fark > 30;

  // Çelişki varsa (>30 puan) ihtiyatlı olan (daha yüksek risk bildiren) skoru baz al; yoksa dengeli ortalamasını al
  const nihaiSkor = celiskiUyarisi
    ? Math.max(kuralSonucu.skor, llmSkoru)
    : Math.min(100, Math.max(0, Math.round((kuralSonucu.skor + llmSkoru) / 2)));

  const nihaiSeviye = skordanSeviye(nihaiSkor);

  const celiskiAciklamasi = celiskiUyarisi
    ? `Motorlar farklı görüşte: Kural motoru ${kuralSonucu.skor}/100, Yapay zekâ ${llmSkoru}/100 puan verdi (fark: ${fark} puan). Güvenliğiniz için daha ihtiyatlı olan ${nihaiSkor}/100 puan baz alındı.`
    : null;

  const llmGerekceleri: AnalizGerekcesi[] = llmSonucu.gerekceler.map(
    (g, idx) => ({
      kimlik: `LLM_GEREKCE_${idx + 1}`,
      baslik: g.baslik,
      aciklama: g.aciklama,
      agirlik: Math.max(12, Math.round(llmSkoru / Math.max(1, llmSonucu.gerekceler.length))),
      kanit: metniDefangEt(g.kanit),
      aralik: metindeKanitAraligiBul(girdiMetni, g.kanit),
      kaynak: "llm",
      kategori: "genel",
    })
  );

  // Kural gerekçeleri ve LLM gerekçelerini birleştir
  const tumGerekceler = [...kuralSonucu.gerekceler, ...llmGerekceleri].sort(
    (a, b) => b.agirlik - a.agirlik
  );

  const oneriler =
    llmSonucu.oneriler.length >= 3
      ? llmSonucu.oneriler.slice(0, 4)
      : kuralSonucu.oneriler;

  const sahtecilikTuru =
    nihaiSkor >= 35 &&
    kuralSonucu.skor >= llmSkoru &&
    kuralSonucu.sahtecilikTuru !== "Belirgin Oltalama Belirtisi Saptanmadı"
      ? kuralSonucu.sahtecilikTuru
      : llmSonucu.sahtecilikTuru || kuralSonucu.sahtecilikTuru;

  const ozet =
    celiskiUyarisi && kuralSonucu.skor > llmSkoru
      ? kuralSonucu.ozet
      : metniDefangEt(llmSonucu.ozet || kuralSonucu.ozet);

  return {
    girdiMetni,
    tur,
    skor: nihaiSkor,
    seviye: nihaiSeviye,
    kuralSkoru: kuralSonucu.skor,
    llmSkoru,
    calismaModu: "hibrit",
    motorEtiketi: "Hibrit Motor (Kural + Yapay Zekâ)",
    celiskiUyarisi,
    celiskiAciklamasi,
    sahtecilikTuru,
    ozet,
    gerekceler: tumGerekceler,
    oneriler,
    urlAnalizleri: kuralSonucu.urlAnalizleri,
    maskeleme,
    ekBilgisi,
    analizZamani,
  };
}
