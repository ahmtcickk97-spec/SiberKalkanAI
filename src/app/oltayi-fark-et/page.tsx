"use client";

import React, { useState } from "react";
import { KlasorSablonu } from "@/components/KlasorSablonu";
import { SINAV_SORULARI } from "@/data/icerik";
import { SinavGeriBildirim } from "@/components/motion/SinavGeriBildirim";

export default function OltayiFarkEtSayfasi() {
  const [soruIndeksi, setSoruIndeksi] = useState(0);
  const [secilenCevap, setSecilenCevap] = useState<"oltalama" | "gercek" | null>(
    null
  );
  const [dogruSayisi, setDogruSayisi] = useState(0);
  const [tamamlandi, setTamamlandi] = useState(false);

  const toplamSoru = SINAV_SORULARI.length;
  const aktifSoru = SINAV_SORULARI[soruIndeksi];

  const cevapSec = (cevap: "oltalama" | "gercek") => {
    if (secilenCevap !== null) return;
    setSecilenCevap(cevap);
    if (cevap === aktifSoru.dogruCevap) {
      setDogruSayisi((onceki) => onceki + 1);
    }
  };

  const sonrakiSoruyaGec = () => {
    if (soruIndeksi + 1 >= toplamSoru) {
      setTamamlandi(true);
    } else {
      setSoruIndeksi((onceki) => onceki + 1);
      setSecilenCevap(null);
    }
  };

  const sinaviSifirla = () => {
    setSoruIndeksi(0);
    setSecilenCevap(null);
    setDogruSayisi(0);
    setTamamlandi(false);
  };

  const cevapDogruMu =
    secilenCevap !== null && secilenCevap === aktifSoru.dogruCevap;

  return (
    <KlasorSablonu
      aktifYol="/oltayi-fark-et"
      ustEtiket="KLASÖR 05 / İNTERAKTİF MİNİ SINAV"
      baslik="Oltayı Fark Edin"
      kisacaMaddeler={[
        "Sekiz kısa senaryoda mesajın güvenli mi yoksa oltalama mı olduğunu tahmin edin.",
        "Her sorudan sonra cevabın neden doğru veya yanlış olduğunu anında öğrenin.",
        "Tüm örnekler eğitim amaçlı simülasyondur ve yalnızca zararsız test uzantıları içerir.",
      ]}
      detayBolumleri={[
        {
          id: " kontrol-listesi",
          baslik: "Gerçek hayatta bir mesajı 5 saniyede nasıl kontrol ederim?",
          icerik: (
            <ol className="list-decimal space-y-1.5 pl-5">
              <li>Benden şifre, SMS kodu veya kart CVV numarası istiyor mu?</li>
              <li>Panik yaratmak için &quot;1 saat içinde kapatılacak&quot; gibi süre baskısı kuruyor mu?</li>
              <li>Bağlantıdaki ilk <code>/</code> işaretinden hemen önceki ana alan adı gerçekten kuruma mı ait?</li>
              <li>Beklemediğim bir ödül, vergi iadesi veya kargo ücreti mi öne sürülüyor?</li>
              <li>Bağlantıya tıklamak yerine kurumun kendi uygulamasına girip bakabilir miyim?</li>
            </ol>
          ),
        },
      ]}
    >
      {tamamlandi ? (
        <section className="siber-kart rounded-2xl border border-[#22d3ee]/45 p-6 text-center sm:p-8">
          <div className="font-mono text-xs font-bold uppercase tracking-widest text-[#a78bfa]">
            SINAV TAMAMLANDI
          </div>
          <div className="mt-3 font-mono text-4xl font-extrabold text-[#39ff88] sm:text-5xl">
            {dogruSayisi} / {toplamSoru}
          </div>
          <p className="mt-2 font-mono text-sm text-slate-300">
            Doğru Tespit Oranı: %{Math.round((dogruSayisi / toplamSoru) * 100)}
          </p>

          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-slate-200">
            {dogruSayisi >= 7
              ? "Harika! Alt alan adı hilelerini, aciliyet baskısını ve sahte ödeme taleplerini çok iyi ayırt ediyorsunuz."
              : dogruSayisi >= 5
              ? "İyi bir temeliniz var! Özellikle alt alan adı (subdomain) hilelerine ve QR kod önizleme adreslerine biraz daha dikkat ederek tam koruma sağlayabilirsiniz."
              : "Oltalama tuzakları ilk bakışta çok ikna edici görünebilir. Bağlantı Analizi ve Oltalama Türleri klasörlerini inceleyip sınavı tekrar çözmenizi öneririz."}
          </p>

          <button
            type="button"
            onClick={sinaviSifirla}
            className="mt-6 inline-flex items-center gap-2 rounded-xl border border-[#22d3ee]/70 bg-[#22d3ee] px-6 py-3 font-mono text-sm font-bold text-[#070b14] transition hover:bg-cyan-300"
          >
            <span>Sınavı Tekrar Çözün</span>
          </button>
        </section>
      ) : (
        <section className="siber-kart rounded-2xl border border-slate-700/80 p-5 sm:p-7">
          {/* İlerleme Çubuğu */}
          <div className="flex items-center justify-between font-mono text-xs text-slate-400">
            <span>
              SORU {soruIndeksi + 1} / {toplamSoru}
            </span>
            <span>Puan: {dogruSayisi}</span>
          </div>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full rounded-full bg-[#22d3ee] transition-transform duration-300 origin-left"
              style={{
                transform: `scaleX(${(soruIndeksi + 1) / toplamSoru})`,
              }}
            />
          </div>

          {/* Senaryo Kartı */}
          <div className="mt-6">
            <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
              <span className="rounded bg-[#22d3ee]/15 px-2.5 py-0.5 font-semibold text-[#22d3ee]">
                {aktifSoru.kanal}
              </span>
              <span className="rounded bg-[#a78bfa]/15 px-2.5 py-0.5 font-semibold text-[#a78bfa]">
                SİMÜLASYON
              </span>
              <span className="text-slate-400">Gönderen: {aktifSoru.gonderen}</span>
            </div>

            <h2 className="mt-3 font-mono text-lg font-bold text-slate-100">
              {aktifSoru.senaryoBasligi}
            </h2>

            <div className="mt-3 rounded-xl border border-slate-800 bg-[#050913] p-4 font-mono text-xs leading-relaxed text-slate-100 sm:text-sm">
              {aktifSoru.mesaj}
            </div>
          </div>

          {/* Seçenek Butonları */}
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              disabled={secilenCevap !== null}
              onClick={() => cevapSec("oltalama")}
              className={`rounded-xl border px-4 py-3.5 font-mono text-sm font-bold transition ${
                secilenCevap === null
                  ? "border-[#ff3b5c]/50 bg-[#ff3b5c]/10 text-[#ff3b5c] hover:bg-[#ff3b5c]/20"
                  : aktifSoru.dogruCevap === "oltalama"
                  ? "border-[#39ff88] bg-[#39ff88]/15 text-[#39ff88]"
                  : secilenCevap === "oltalama"
                  ? "border-[#ff3b5c] bg-[#ff3b5c]/20 text-[#ff3b5c]"
                  : "border-slate-800 bg-slate-900/40 text-slate-500"
              }`}
            >
              ⚠ Oltalama (Sahte / Tuzak)
            </button>

            <button
              type="button"
              disabled={secilenCevap !== null}
              onClick={() => cevapSec("gercek")}
              className={`rounded-xl border px-4 py-3.5 font-mono text-sm font-bold transition ${
                secilenCevap === null
                  ? "border-[#39ff88]/50 bg-[#39ff88]/10 text-[#39ff88] hover:bg-[#39ff88]/20"
                  : aktifSoru.dogruCevap === "gercek"
                  ? "border-[#39ff88] bg-[#39ff88]/15 text-[#39ff88]"
                  : secilenCevap === "gercek"
                  ? "border-[#ff3b5c] bg-[#ff3b5c]/20 text-[#ff3b5c]"
                  : "border-slate-800 bg-slate-900/40 text-slate-500"
              }`}
            >
              ✓ Güvenli (Meşru Mesaj)
            </button>
          </div>

          {/* Anında Geri Bildirim ve Neden Açıklaması */}
          {secilenCevap !== null && (
            <SinavGeriBildirim key={aktifSoru.id} dogruMu={cevapDogruMu}>
              <div
                role="status"
                className={`mt-5 rounded-xl border p-4 ${
                  cevapDogruMu
                    ? "border-[#39ff88]/55 bg-[#39ff88]/10 text-emerald-100"
                    : "border-[#ff3b5c]/55 bg-[#ff3b5c]/10 text-rose-100"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs font-bold">
                  <span>
                    {cevapDogruMu
                      ? "✓ DOĞRU TESPİT!"
                      : `✕ YANLIŞ — Doğru Cevap: ${
                          aktifSoru.dogruCevap === "oltalama"
                            ? "Oltalama (Sahte)"
                            : "Güvenli (Meşru)"
                        }`}
                  </span>
                  <span className="rounded bg-black/30 px-2 py-0.5 text-[#22d3ee]">
                    İpucu: {aktifSoru.ipucu}
                  </span>
                </div>

                <p className="mt-2 text-sm leading-relaxed">{aktifSoru.aciklama}</p>

                <div className="mt-4 flex justify-end">
                  <button
                    type="button"
                    onClick={sonrakiSoruyaGec}
                    className="rounded-lg border border-[#22d3ee]/70 bg-[#22d3ee] px-4 py-2 font-mono text-xs font-bold text-[#070b14] transition hover:bg-cyan-300"
                  >
                    {soruIndeksi + 1 >= toplamSoru
                      ? "Sonucu Görün →"
                      : "Sıradaki Soru →"}
                  </button>
                </div>
              </div>
            </SinavGeriBildirim>
          )}
        </section>
      )}
    </KlasorSablonu>
  );
}
