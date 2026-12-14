import ornekMesajlar from "@/data/ornek-mesajlar.json";
import { analizEtKurallar, type AnalizTuru } from "@/lib/kurallar";

export interface OrnekMesajKaydi {
  id: string;
  etiket: "oltalama" | "mesru";
  tur: AnalizTuru;
  kategori: string;
  metin: string;
}

export interface DegerlendirmeDetaySatiri {
  id: string;
  gercekEtiket: "oltalama" | "mesru";
  tahminEtiket: "oltalama" | "mesru";
  skor: number;
  dogruMu: boolean;
  kategori: string;
}

export interface DegerlendirmeRaporu {
  toplamOrnek: number;
  oltalamaSayisi: number;
  mesruSayisi: number;
  esikSkor: number;
  karisiklikMatrisi: {
    gercekPozitif: number; // TP: Oltalama -> Oltalama
    yanlisPozitif: number; // FP: Meşru -> Oltalama
    gercekNegatif: number; // TN: Meşru -> Meşru
    yanlisNegatif: number; // FN: Oltalama -> Meşru
  };
  dogruluk: number; // Accuracy (0-1)
  kesinlik: number; // Precision (0-1)
  duyarlilik: number; // Recall (0-1)
  f1Skoru: number; // F1 (0-1)
  satirlar: DegerlendirmeDetaySatiri[];
}

/**
 * 40 sentetik Türkçe mesaj üzerinde yalnızca kural motorunu çalıştırarak
 * doğruluk, kesinlik, duyarlılık ve karışıklık matrisi hesaplar.
 */
export function degerlendirOrnekVeriSeti(esikSkor = 35): DegerlendirmeRaporu {
  const veriSeti = ornekMesajlar as OrnekMesajKaydi[];

  let gercekPozitif = 0;
  let yanlisPozitif = 0;
  let gercekNegatif = 0;
  let yanlisNegatif = 0;

  const satirlar: DegerlendirmeDetaySatiri[] = [];

  for (const kayit of veriSeti) {
    const sonuc = analizEtKurallar(kayit.metin, kayit.tur);
    const tahminEtiket: "oltalama" | "mesru" =
      sonuc.skor >= esikSkor ? "oltalama" : "mesru";
    const dogruMu = tahminEtiket === kayit.etiket;

    if (kayit.etiket === "oltalama" && tahminEtiket === "oltalama") {
      gercekPozitif += 1;
    } else if (kayit.etiket === "mesru" && tahminEtiket === "oltalama") {
      yanlisPozitif += 1;
    } else if (kayit.etiket === "mesru" && tahminEtiket === "mesru") {
      gercekNegatif += 1;
    } else {
      yanlisNegatif += 1;
    }

    satirlar.push({
      id: kayit.id,
      gercekEtiket: kayit.etiket,
      tahminEtiket,
      skor: sonuc.skor,
      dogruMu,
      kategori: kayit.kategori,
    });
  }

  const toplamOrnek = veriSeti.length;
  const oltalamaSayisi = veriSeti.filter((v) => v.etiket === "oltalama").length;
  const mesruSayisi = veriSeti.filter((v) => v.etiket === "mesru").length;

  const dogruluk =
    toplamOrnek > 0 ? (gercekPozitif + gercekNegatif) / toplamOrnek : 0;
  const kesinlik =
    gercekPozitif + yanlisPozitif > 0
      ? gercekPozitif / (gercekPozitif + yanlisPozitif)
      : 0;
  const duyarlilik =
    gercekPozitif + yanlisNegatif > 0
      ? gercekPozitif / (gercekPozitif + yanlisNegatif)
      : 0;
  const f1Skoru =
    kesinlik + duyarlilik > 0
      ? (2 * kesinlik * duyarlilik) / (kesinlik + duyarlilik)
      : 0;

  return {
    toplamOrnek,
    oltalamaSayisi,
    mesruSayisi,
    esikSkor,
    karisiklikMatrisi: {
      gercekPozitif,
      yanlisPozitif,
      gercekNegatif,
      yanlisNegatif,
    },
    dogruluk,
    kesinlik,
    duyarlilik,
    f1Skoru,
    satirlar,
  };
}
