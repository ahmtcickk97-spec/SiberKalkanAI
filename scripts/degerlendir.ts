import { degerlendirOrnekVeriSeti } from "../src/lib/degerlendirme";

function yuzdeYaz(oran: number): string {
  return `%${(oran * 100).toFixed(2)}`;
}

function ana() {
  const rapor = degerlendirOrnekVeriSeti();
  const { karisiklikMatrisi: km } = rapor;

  console.log("\n==============================================================");
  console.log("  SiberKalkanAI — Kural Motoru Örnek Veri Seti Değerlendirmesi");
  console.log("==============================================================");
  console.log(
    `Veri Seti : src/data/ornek-mesajlar.json (${rapor.toplamOrnek} sentetik Türkçe mesaj)`
  );
  console.log(
    `Dağılım   : ${rapor.oltalamaSayisi} Oltalama | ${rapor.mesruSayisi} Meşru`
  );
  console.log(
    `Karar Eşiği: Skor >= ${rapor.esikSkor} -> Oltalama (Şüpheli / Yüksek Risk)\n`
  );

  console.log("1) KARIŞIKLIK MATRİSİ (Confusion Matrix)");
  console.table([
    {
      "Gerçek Sınıf": `Oltalama (${rapor.oltalamaSayisi})`,
      "Tahmin: Oltalama": `GD (TP) = ${km.gercekPozitif}`,
      "Tahmin: Meşru": `YN (FN) = ${km.yanlisNegatif}`,
    },
    {
      "Gerçek Sınıf": `Meşru (${rapor.mesruSayisi})`,
      "Tahmin: Oltalama": `YP (FP) = ${km.yanlisPozitif}`,
      "Tahmin: Meşru": `GY (TN) = ${km.gercekNegatif}`,
    },
  ]);

  console.log("\n2) PERFORMANS METRİKLERİ (Yalnızca Kural Motoru)");
  console.table([
    {
      Metrik: "Doğruluk (Accuracy)",
      Formül: "(TP + TN) / Toplam",
      Sonuç: yuzdeYaz(rapor.dogruluk),
    },
    {
      Metrik: "Kesinlik (Precision)",
      Formül: "TP / (TP + FP)",
      Sonuç: yuzdeYaz(rapor.kesinlik),
    },
    {
      Metrik: "Duyarlılık (Recall)",
      Formül: "TP / (TP + FN)",
      Sonuç: yuzdeYaz(rapor.duyarlilik),
    },
    {
      Metrik: "F1 Skoru",
      Formül: "2 * (P * R) / (P + R)",
      Sonuç: yuzdeYaz(rapor.f1Skoru),
    },
  ]);

  const hatalilar = rapor.satirlar.filter((s) => !s.dogruMu);
  if (hatalilar.length > 0) {
    console.log("\n3) SINIRDA KALAN / YANLIŞ SINIFLANAN ÖRNEKLER");
    console.table(
      hatalilar.map((h) => ({
        ID: h.id,
        Kategori: h.kategori,
        Gerçek: h.gercekEtiket,
        Tahmin: h.tahminEtiket,
        Skor: h.skor,
      }))
    );
  }

  console.log(
    "\n[NOT] Bu sonuçlar 40 mesajlık sentetik örnek veri seti üzerindeki kural motoru performansıdır;"
  );
  console.log(
    "      gerçek dünya başarısı değildir. Sonuçlar yardımcı niteliktedir.\n"
  );
}

ana();
