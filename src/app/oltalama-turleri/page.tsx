import React from "react";
import { KlasorSablonu } from "@/components/KlasorSablonu";
import { OLTALAMA_TURLERI } from "@/data/icerik";

export default function OltalamaTurleriSayfasi() {
  return (
    <KlasorSablonu
      aktifYol="/oltalama-turleri"
      ustEtiket="KLASÖR 04 / TÜRKİYE'DE YAYGIN SALDIRI KALIPLARI"
      baslik="Oltalama Türleri"
      kisacaMaddeler={[
        "Saldırganlar korku, aciliyet veya para kazanma arzusu uyandırarak hızlı tıklama hedefler.",
        "Türkiye'de en sık banka, kargo, e-Devlet, HGS ve yardım mesajları taklit edilir.",
        "Resmî kurumlar mesaj linkiyle kart şifresi, CVV veya doğrulama kodu istemez.",
      ]}
      detayBolumleri={[
        {
          id: "psikolojik-tetikleyiciler",
          baslik: "Dolandırıcılar neden hep 'son 2 saat' veya 'icra takibi' diyor?",
          icerik: (
            <p>
              İnsan beyni ani kayıp veya ceza tehdidi altında analitik düşünmeyi bırakıp hızlı tepki
              vermeye yönelir. Saldırganlar alan adını kontrol etmenizi veya bir yakınınıza danışmanızı
              engellemek için yapay zaman baskısı kurar.
            </p>
          ),
        },
        {
          id: "gonderici-adi-hilesi",
          baslik: "Mesajın başlığında kurum adı yazması güvenli olduğunu gösterir mi?",
          icerik: (
            <p>
              Hayır. E-posta gönderici adı kolayca taklit edilebilir (spoofing) ve bazen sahte SMS
              başlıkları meşru mesaj dizisinin altına düşebilir. Güvenliği gönderici başlığı değil,
              tıklatılmak istenen adresin gerçek alan adı ve istenen bilginin niteliği belirler.
            </p>
          ),
        },
      ]}
    >
      <div className="grid gap-5 md:grid-cols-2">
        {OLTALAMA_TURLERI.map((tur, idx) => (
          <article
            key={tur.id}
            className="siber-kart flex flex-col justify-between rounded-2xl border border-slate-700/80 p-5"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="rounded bg-[#a78bfa]/15 px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#a78bfa]">
                  0{idx + 1} • {tur.kategoriEtiketi}
                </span>
              </div>

              <h2 className="mt-2.5 font-mono text-base font-bold text-slate-100 sm:text-lg">
                {tur.baslik}
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-300 sm:text-sm">
                {tur.ozet}
              </p>

              <div className="mt-4">
                <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-[#22d3ee]">
                  Nasıl Anlaşılır? (3 İşaret)
                </h3>
                <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-slate-200 sm:text-sm">
                  {tur.nasilAnlasilir.map((madde, mIdx) => (
                    <li key={mIdx} className="flex items-start gap-2">
                      <span className="mt-0.5 font-mono text-xs font-bold text-[#39ff88]">
                        {mIdx + 1}.
                      </span>
                      <span>{madde}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-4 rounded-xl border border-slate-800 bg-[#050913] p-3 font-mono text-[11px] leading-relaxed text-slate-400">
              {tur.ornekSimulasyon}
            </div>
          </article>
        ))}
      </div>
    </KlasorSablonu>
  );
}
