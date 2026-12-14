import { NextRequest, NextResponse } from "next/server";
import { analizEtKurallar, dogrulaGirdi } from "@/lib/kurallar";
import { maskeleKisiselVeri } from "@/lib/maskele";
import { analizEtLlm } from "@/lib/llm";
import { birlestirAnalizSonuclari } from "@/lib/hibrit";
import { hizSiniriKontrolEt } from "@/lib/rate-limit";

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
        hata: "Geçersiz istek biçimi gönderildi. Lütfen sayfayı yenileyip tekrar deneyin.",
      },
      { status: 400, headers: GUVENLI_BASLIKLAR }
    );
  }

  const veri = (govde && typeof govde === "object" ? govde : {}) as Record<
    string,
    unknown
  >;

  // 3) Boşluk ve maksimum 2000 karakter girdi doğrulaması
  const dogrulama = dogrulaGirdi(veri.metin, veri.tur);
  if (!dogrulama.gecerli) {
    return NextResponse.json(
      {
        basarili: false,
        hata: dogrulama.hataMesaji,
      },
      { status: 400, headers: GUVENLI_BASLIKLAR }
    );
  }

  const { temizMetin, tur } = dogrulama;

  // 4) Yerel Kural Motoru analizi (yalnızca saf metin, dış bağlantılara ASLA istek atılmaz)
  const kuralSonucu = analizEtKurallar(temizMetin, tur);

  // 5) Kişisel veri maskeleme (TC, IBAN, Luhn Kart, Telefon, E-posta) — LLM'e ham veri ASLA gönderilmez
  const maskeleme = maskeleKisiselVeri(temizMetin);

  // 6) LLM analizi (GEMINI_API_KEY yoksa veya şema doğrulaması başarısızsa otomatik olarak Yerel Motor'a düşer)
  const llmYaniti = await analizEtLlm(maskeleme.maskeliMetin, tur);

  // 7) Hibrit birleştirme ve çelişki kontrolü (girilen mesaj sunucuda saklanmaz ve loglanmaz)
  const birlesikSonuc = birlestirAnalizSonuclari({
    girdiMetni: temizMetin,
    tur,
    kuralSonucu,
    llmSonucu: llmYaniti.durum === "basarili" ? llmYaniti.veri : null,
    maskeleme: {
      toplamMaskelenen: maskeleme.toplamMaskelenen,
      turler: maskeleme.turler,
      ozetNotu: maskeleme.ozetNotu,
    },
  });

  return NextResponse.json(
    {
      basarili: true,
      sonuc: birlesikSonuc,
    },
    { status: 200, headers: GUVENLI_BASLIKLAR }
  );
}
