import { NextRequest, NextResponse } from "next/server";
import {
  MAKS_GIRDI_UZUNLUGU,
  type AnalizTuru,
  analizEtKurallar,
  dogrulaGirdi,
} from "@/lib/kurallar";
import { maskeleKisiselVeri } from "@/lib/maskele";
import { analizEtLlm } from "@/lib/llm";
import { birlestirAnalizSonuclari, type EkDosyaBilgisi } from "@/lib/hibrit";
import { hizSiniriKontrolEt } from "@/lib/rate-limit";
import {
  dogrulaIkiliDosya,
  dogrulaMetinDosyasi,
  type DogrulanmisIkiliDosya,
} from "@/lib/dosya";

function istemciIpAl(istek: NextRequest): string {
  const iletilen = istek.headers.get("x-forwarded-for");
  if (iletilen) {
    const ilkIp = iletilen.split(",")[0]?.trim();
    if (ilkIp) return ilkIp;
  }
  const gercekIp = istek.headers.get("x-real-ip")?.trim();
  if (gercekIp) return gercekIp;
  return "127.0.0.1";
}

const GUVENLI_BASLIKLAR = {
  "Cache-Control": "no-store, no-cache, must-revalidate",
};

const GECERLI_TURLER: readonly AnalizTuru[] = ["eposta", "sms", "baglanti"];

export async function POST(istek: NextRequest) {
  // 1) IP bazlı hız sınırı (dakikada en fazla 10 istek)
  const ip = istemciIpAl(istek);
  const hizDurumu = hizSiniriKontrolEt(ip);

  if (!hizDurumu.izinVerildi) {
    return NextResponse.json(
      {
        basarili: false,
        hata: `Çok fazla istek gönderdiniz. Güvenlik nedeniyle dakikada en fazla 10 analiz yapılabilir; lütfen ${hizDurumu.beklemeSaniyesi} saniye bekleyip tekrar deneyin.`,
      },
      {
        status: 429,
        headers: {
          ...GUVENLI_BASLIKLAR,
          "Retry-After": String(hizDurumu.beklemeSaniyesi),
        },
      }
    );
  }

  // 2) JSON gövde ayrıştırma
  let govde: unknown;
  try {
    govde = await istek.json();
  } catch {
    return NextResponse.json(
      {
        basarili: false,
        hata: "Gönderilen veri okunamadı veya dosya boyutu 3 MB sınırını aşıyor. Lütfen en fazla 3 MB boyutunda bir dosya yükleyin.",
      },
      { status: 400, headers: GUVENLI_BASLIKLAR }
    );
  }

  const veri = (govde && typeof govde === "object" ? govde : {}) as Record<
    string,
    unknown
  >;

  const secilenTur: AnalizTuru =
    typeof veri.tur === "string" &&
    (GECERLI_TURLER as readonly string[]).includes(veri.tur)
      ? (veri.tur as AnalizTuru)
      : "sms";

  // 3) İsteğe bağlı görsel / PDF veya metin dosyası ekini doğrula (uzantı + MIME + 3 MB sınırı)
  let ikiliDosya: DogrulanmisIkiliDosya | null = null;
  let ekBilgisi: EkDosyaBilgisi | null = null;
  let metinDosyasiMetni = "";

  if (veri.ekDosya !== undefined && veri.ekDosya !== null) {
    const dosyaSonucu = dogrulaIkiliDosya(veri.ekDosya);
    if (!dosyaSonucu.gecerli) {
      return NextResponse.json(
        {
          basarili: false,
          hata: dosyaSonucu.hataMesaji,
        },
        { status: 400, headers: GUVENLI_BASLIKLAR }
      );
    }
    ikiliDosya = dosyaSonucu.dosya;
    ekBilgisi = {
      dosyaAdi: ikiliDosya.ad,
      kategori: ikiliDosya.kategori,
    };
  } else if (
    veri.ekMetinDosyasi !== undefined &&
    veri.ekMetinDosyasi !== null
  ) {
    const metinDosyaSonucu = dogrulaMetinDosyasi(veri.ekMetinDosyasi);
    if (!metinDosyaSonucu.gecerli) {
      return NextResponse.json(
        {
          basarili: false,
          hata: metinDosyaSonucu.hataMesaji,
        },
        { status: 400, headers: GUVENLI_BASLIKLAR }
      );
    }
    metinDosyasiMetni = metinDosyaSonucu.ayiklananMetin;
    ekBilgisi = {
      dosyaAdi: metinDosyaSonucu.temizAd,
      kategori: "metin_dosyasi",
    };
  }

  // 4) Metin girdisi doğrulaması
  const hamMetin = typeof veri.metin === "string" ? veri.metin : "";
  if (hamMetin.length > MAKS_GIRDI_UZUNLUGU) {
    return NextResponse.json(
      {
        basarili: false,
        hata: `Girilen metin çok uzun (${hamMetin.length} karakter). Güvenlik nedeniyle en fazla ${MAKS_GIRDI_UZUNLUGU} karakter analiz edilebilir.`,
      },
      { status: 400, headers: GUVENLI_BASLIKLAR }
    );
  }

  const birlesikKullaniciMetni = [hamMetin.trim(), metinDosyasiMetni]
    .filter(Boolean)
    .join("\n\n")
    .slice(0, MAKS_GIRDI_UZUNLUGU);

  if (!ikiliDosya) {
    const dogrulama = dogrulaGirdi(birlesikKullaniciMetni, secilenTur);
    if (!dogrulama.gecerli) {
      return NextResponse.json(
        {
          basarili: false,
          hata: dogrulama.hataMesaji,
        },
        { status: 400, headers: GUVENLI_BASLIKLAR }
      );
    }
  }

  // 5) Kişisel veri maskeleme — yazılı metin LLM'e gitmeden önce maskelenir
  const onMaskeleme = maskeleKisiselVeri(birlesikKullaniciMetni);

  // 6) LLM analizi (görsel/PDF varsa hem görseli okur hem risk analizi yapar)
  const llmYaniti = await analizEtLlm(
    onMaskeleme.maskeliMetin,
    secilenTur,
    ikiliDosya
  );

  // Görsel veya PDF yüklendiğinde API anahtarı yoksa neden yapılamadığını açıkça belirt
  if (ikiliDosya && llmYaniti.durum === "kapali") {
    return NextResponse.json(
      {
        basarili: false,
        hata: "Görsel ve PDF analizi yapılamadı: Sunucuda yapay zekâ API anahtarı (GEMINI_API_KEY) tanımlı değil. Yerel kural motoru yalnızca düz metinleri inceleyebilir; görsel veya PDF içindeki yazıları okuyamadığı için bu dosyaların analizi yapay zekâ bağlantısı gerektirir. Lütfen görseldeki metni veya bağlantıyı kutuya yazarak Yerel Motor ile analiz edin.",
      },
      { status: 422, headers: GUVENLI_BASLIKLAR }
    );
  }

  if (
    ikiliDosya &&
    llmYaniti.durum !== "basarili" &&
    birlesikKullaniciMetni.length < 3
  ) {
    return NextResponse.json(
      {
        basarili: false,
        hata: "Yüklenen görsel veya PDF belgesi şu anda yapay zekâ servisi tarafından okunamadı. Lütfen daha net bir ekran görüntüsü yükleyin ya da mesaj metnini kutuya yapıştırarak analiz edin.",
      },
      { status: 422, headers: GUVENLI_BASLIKLAR }
    );
  }

  // 7) Görselden okunan metin varsa kullanıcı metniyle birleştirip Yerel Kural Motorunu da çalıştır
  const gorseldenOkunan =
    llmYaniti.durum === "basarili" && llmYaniti.veri.okunanMetin
      ? llmYaniti.veri.okunanMetin.trim()
      : "";

  const nihaiAnalizMetni =
    [birlesikKullaniciMetni, gorseldenOkunan]
      .filter(Boolean)
      .join("\n\n")
      .slice(0, MAKS_GIRDI_UZUNLUGU) ||
    (ekBilgisi ? `[Ek İncelendi: ${ekBilgisi.dosyaAdi}]` : "");

  const kuralSonucu = analizEtKurallar(nihaiAnalizMetni, secilenTur);

  const maskelemeBilgisi = {
    toplamMaskelenen: onMaskeleme.toplamMaskelenen,
    turler: onMaskeleme.turler,
    ozetNotu: onMaskeleme.ozetNotu,
  };

  const birlesikSonuc = birlestirAnalizSonuclari({
    girdiMetni: nihaiAnalizMetni,
    tur: secilenTur,
    kuralSonucu,
    llmSonucu: llmYaniti.durum === "basarili" ? llmYaniti.veri : null,
    maskeleme: maskelemeBilgisi,
    ekBilgisi,
  });

  return NextResponse.json(
    {
      basarili: true,
      sonuc: birlesikSonuc,
    },
    { status: 200, headers: GUVENLI_BASLIKLAR }
  );
}
