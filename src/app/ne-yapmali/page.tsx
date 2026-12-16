import React from "react";
import { KlasorSablonu } from "@/components/KlasorSablonu";

const EYLEM_ADIMLARI = [
  {
    numara: "01",
    baslik: "Henüz Tıklamadıysanız: Durun ve Etkileşime Girmeyin",
    renk: "text-[#39ff88] border-[#39ff88]/40 bg-[#39ff88]/10",
    maddeler: [
      "Mesajdaki bağlantıya tıklamayın, kısaltılmış adresleri açmayın ve ekli dosyaları indirmeyin.",
      "Göndericiye 'İptal' veya 'Dur' yazarak bile yanıt vermeyin; yanıt vermek numaranızın aktif olduğunu doğrular.",
      "İddia edilen borç, kargo veya iade durumunu tarayıcınıza kurumun resmî adresini kendiniz yazarak kontrol edin.",
    ],
  },
  {
    numara: "02",
    baslik: "Tıklayıp Şifre Girdiyseniz: Hemen Parolanızı Yenileyin",
    renk: "text-[#ff9f1c] border-[#ff9f1c]/40 bg-[#ff9f1c]/10",
    maddeler: [
      "Farklı ve temiz bir sekmeden gerçek siteye girerek parolanızı hemen değiştirin.",
      "Aynı parolayı kullandığınız e-posta ve sosyal medya hesaplarınızın parolalarını da benzersiz hale getirin.",
      "Hesap ayarlarından İki Aşamalı Doğrulamayı (2FA) açın ve 'Açık Oturumlar / Tanınmayan Cihazlar' listesini sonlandırın.",
    ],
  },
  {
    numara: "03",
    baslik: "Kart veya Banka Bilgisi Verdiyseniz: Bankanızı Hemen Arayın",
    renk: "text-[#ff3b5c] border-[#ff3b5c]/45 bg-[#ff3b5c]/10",
    maddeler: [
      "Vakit kaybetmeden banka kartınızın arkasında yazan resmî müşteri hizmetleri numarasını arayın.",
      "Kartınızı internet alışverişine kapatın veya güvenlik blokesi koydurup yeni kart talep edin.",
      "Hesap hareketlerinizi kontrol ederek bilginiz dışındaki işlemlere harcama itirazı başlatın.",
    ],
  },
  {
    numara: "04",
    baslik: "Kanıt Saklayın: Ekran Görüntüsü Alın",
    renk: "text-[#22d3ee] border-[#22d3ee]/40 bg-[#22d3ee]/10",
    maddeler: [
      "Mesajı silmeden önce gönderici numarası/e-posta adresi, tarih-saat ve sahte bağlantı görünecek şekilde ekran görüntüsü alın.",
      "Maddi kayıp yaşadıysanız ekran görüntüleri ve banka dekontlarıyla en yakın kolluk birimine veya savcılığa başvurun.",
    ],
  },
] as const;

export default function NeYapmaliSayfasi() {
  return (
    <KlasorSablonu
      aktifYol="/ne-yapmali"
      ustEtiket="KLASÖR 03 / ACİL MÜDAHALE VE RESMÎ İHBAR"
      baslik="Ne Yapmalı?"
      kisacaMaddeler={[
        "Şüpheli bağlantıya tıklamayın, ekleri indirmeyin ve mesaj göndericisine asla yanıt vermeyin.",
        "Şifre veya kart bilgisi girdiyseniz parolanızı değiştirip hemen bankanızın çağrı merkezini arayın.",
        "Ekran görüntüsü alarak zararlı adresleri USOM ihbar sayfasına veya e-postasına bildirin.",
      ]}
      detayBolumleri={[
        {
          id: "kurumsal-bildirim",
          baslik: "İş yeri veya okul e-postama geldiyse ne yapmalıyım?",
          icerik: (
            <p>
              Mesajı çalışma arkadaşlarınıza iletmeyin; kurumunuzun <strong>Bilgi İşlem / Siber Güvenlik (SOME)</strong>{" "}
              birimine haber verin. Kurumsal parolanızı girdiyseniz vakit kaybetmeden bilgi işlem ekibinden
              oturum sıfırlama desteği isteyin.
            </p>
          ),
        },
        {
          id: "zararli-uygulama",
          baslik: "Telefonuma bir dosya (.apk vb.) indirdiysem nasıl temizlerim?",
          icerik: (
            <p>
              Cihazınızı hemen uçak moduna alarak internet bağlantısını kesin. Son yüklenen tanımadığınız
              uygulamayı kaldırın, güvenilir güvenlik taraması yapın; erişilebilirlik izni verdiyseniz
              bankanıza başka bir telefondan ulaşarak hesaplarınızı geçici korumaya alın.
            </p>
          ),
        },
      ]}
    >
      {/* Adım Adım Müdahale Kartları */}
      <div className="grid gap-4">
        {EYLEM_ADIMLARI.map((adim) => (
          <section
            key={adim.numara}
            className="siber-kart rounded-2xl border border-slate-700/80 p-5 sm:p-6"
          >
            <div className="flex items-center gap-3">
              <span
                className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border font-mono text-xs font-bold ${adim.renk}`}
              >
                {adim.numara}
              </span>
              <h2 className="font-mono text-base font-bold text-slate-100 sm:text-lg">
                {adim.baslik}
              </h2>
            </div>
            <ul className="mt-3 space-y-2 text-sm leading-relaxed text-slate-300">
              {adim.maddeler.map((m, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="mt-1 font-mono text-xs text-[#22d3ee]">•</span>
                  <span>{m}</span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      {/* Resmî İhbar Kanalları: USOM ve e-Devlet Doğrulama Kutusu */}
      <section className="siber-kart rounded-2xl border border-[#22d3ee]/45 p-6 shadow-[0_0_25px_rgba(34,211,238,0.1)]">
        <h2 className="font-mono text-lg font-bold text-[#22d3ee]">
          Resmî İhbar ve Doğrulama Kanalları (USOM & e-Devlet)
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-300">
          Tespit ettiğiniz oltalama bağlantılarını Ulusal Siber Olaylara Müdahale Merkezi&apos;ne (USOM)
          bildirerek başkalarının zarar görmesini engelleyebilirsiniz:
        </p>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <a
            href="https://www.usom.gov.tr/ihbar"
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-xl border border-cyan-400/35 bg-cyan-950/35 p-4 transition hover:border-[#22d3ee]"
          >
            <div className="font-mono text-xs text-[#22d3ee]">USOM RESMÎ İHBAR FORMU</div>
            <div className="mt-1 font-mono text-sm font-bold text-slate-100">
              usom.gov.tr/ihbar ↗
            </div>
            <div className="mt-1 text-xs text-slate-400">
              Şüpheli alan adlarını doğrudan USOM&apos;a bildirin.
            </div>
          </a>

          <a
            href="https://www.usom.gov.tr/adres"
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-xl border border-cyan-400/35 bg-cyan-950/35 p-4 transition hover:border-[#22d3ee]"
          >
            <div className="font-mono text-xs text-[#ff9f1c]">ZARARLI BAĞLANTILAR LİSTESİ</div>
            <div className="mt-1 font-mono text-sm font-bold text-slate-100">
              usom.gov.tr/adres ↗
            </div>
            <div className="mt-1 text-xs text-slate-400">
              USOM tarafından engellenen güncel zararlı adres listesi.
            </div>
          </a>

          <div className="rounded-xl border border-slate-700/80 bg-[#070d1b] p-4">
            <div className="font-mono text-xs text-[#a78bfa]">USOM E-POSTA İHBAR HATTI</div>
            <a
              href="mailto:ihbar@usom.gov.tr"
              className="mt-1 block font-mono text-sm font-bold text-slate-100 hover:text-[#22d3ee]"
            >
              ihbar@usom.gov.tr
            </a>
            <div className="mt-1 text-xs text-slate-400">
              USOM ana portalı:{" "}
              <a
                href="https://www.usom.gov.tr"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#22d3ee] underline"
              >
                usom.gov.tr
              </a>
            </div>
          </div>

          <div className="rounded-xl border border-[#39ff88]/45 bg-[#39ff88]/10 p-4">
            <div className="font-mono text-xs font-bold text-[#39ff88]">
              RESMÎ E-DEVLET ADRESİ UNUTMAYIN
            </div>
            <div className="mt-1 font-mono text-sm font-bold text-slate-100">
              turkiye.gov.tr
            </div>
            <div className="mt-1 text-xs text-slate-300">
              e-Devlet Kapısı&apos;nın tek gerçek adresi{" "}
              <a
                href="https://www.turkiye.gov.tr"
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono font-semibold text-[#39ff88] underline"
              >
                turkiye.gov.tr
              </a>
              &apos;dir; tireli veya farklı uzantılı adreslere itibar etmeyin.
            </div>
          </div>
        </div>
      </section>
    </KlasorSablonu>
  );
}
