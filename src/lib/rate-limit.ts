export const DAKIKADA_MAKS_ISTEK = 10;
export const PENCERE_SURESI_MS = 60_000;

const istekKayitlari = new Map<string, number[]>();
let sonTemizlikZamani = 0;

export interface HizSiniriSonucu {
  izinVerildi: boolean;
  kalanIstek: number;
  beklemeSaniyesi: number;
}

/**
 * IP başına dakikada en fazla 10 istek kabul eden kayan pencereli (sliding window) hız sınırlayıcı.
 * Yalnızca geçici zaman damgası tutar; mesaj içeriği kesinlikle saklanmaz.
 */
export function hizSiniriKontrolEt(
  ipAnahtari: string,
  simdi: number = Date.now()
): HizSiniriSonucu {
  // Bellek şişmesini önlemek için periyodik süresi dolmuş kayıt temizliği
  if (simdi - sonTemizlikZamani > PENCERE_SURESI_MS) {
    for (const [anahtar, zamanlar] of istekKayitlari.entries()) {
      const guncel = zamanlar.filter((z) => simdi - z < PENCERE_SURESI_MS);
      if (guncel.length === 0) {
        istekKayitlari.delete(anahtar);
      } else {
        istekKayitlari.set(anahtar, guncel);
      }
    }
    sonTemizlikZamani = simdi;
  }

  const mevcut = (istekKayitlari.get(ipAnahtari) ?? []).filter(
    (z) => simdi - z < PENCERE_SURESI_MS
  );

  if (mevcut.length >= DAKIKADA_MAKS_ISTEK) {
    const enEski = mevcut[0];
    const beklemeSaniyesi = Math.max(
      1,
      Math.ceil((PENCERE_SURESI_MS - (simdi - enEski)) / 1000)
    );
    istekKayitlari.set(ipAnahtari, mevcut);
    return {
      izinVerildi: false,
      kalanIstek: 0,
      beklemeSaniyesi,
    };
  }

  mevcut.push(simdi);
  istekKayitlari.set(ipAnahtari, mevcut);

  return {
    izinVerildi: true,
    kalanIstek: DAKIKADA_MAKS_ISTEK - mevcut.length,
    beklemeSaniyesi: 0,
  };
}

export function hizSiniriSifirla(): void {
  istekKayitlari.clear();
}
