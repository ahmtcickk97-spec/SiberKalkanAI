import { describe, expect, it } from "vitest";
import { dogrulaIkiliDosya, metinDosyasiniAyikla } from "@/lib/dosya";

// 1x1 şeffaf PNG
const PNG_B64 =
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==";

describe("Ek dosya doğrulama ve metin ayıklama", () => {
  it("geçerli PNG dosyasını kabul eder", () => {
    const s = dogrulaIkiliDosya({
      ad: "ekran.png",
      mimeType: "image/png",
      base64Veri: PNG_B64,
    });
    expect(s.gecerli).toBe(true);
    if (s.gecerli) expect(s.dosya.kategori).toBe("gorsel");
  });

  it("uzantısı PNG ama içeriği farklı olan dosyayı reddeder", () => {
    const sahte = Buffer.from("MZ-calistirilabilir-sahte-icerik").toString("base64");
    const s = dogrulaIkiliDosya({
      ad: "x.png",
      mimeType: "image/png",
      base64Veri: sahte,
    });
    expect(s.gecerli).toBe(false);
  });

  it("desteklenmeyen MIME türünü reddeder", () => {
    const s = dogrulaIkiliDosya({
      ad: "a.exe",
      mimeType: "application/x-msdownload",
      base64Veri: PNG_B64,
    });
    expect(s.gecerli).toBe(false);
  });

  it("3 MB üzerindeki dosyayı reddeder", () => {
    const buyuk = "A".repeat(4_200_000);
    const s = dogrulaIkiliDosya({
      ad: "b.png",
      mimeType: "image/png",
      base64Veri: buyuk,
    });
    expect(s.gecerli).toBe(false);
  });

  it("PDF imzasını doğrular", () => {
    const pdf = Buffer.from("%PDF-1.4 test icerik").toString("base64");
    const s = dogrulaIkiliDosya({
      ad: "r.pdf",
      mimeType: "application/pdf",
      base64Veri: pdf,
    });
    expect(s.gecerli).toBe(true);
    if (s.gecerli) expect(s.dosya.kategori).toBe("belge");
  });

  it("HTML içindeki gizli bağlantı hedefini görünür metne ekler ve script'i atar", () => {
    const sonuc = metinDosyasiniAyikla(
      '<p>Merhaba <a href="http://sahte.example/giris">Tıklayın</a></p><script>alert(1)</script>',
      "mesaj.html"
    );
    expect(sonuc).toContain("http://sahte.example/giris");
    expect(sonuc).not.toContain("alert(1)");
  });

  it(".eml dosyasından önemli başlıkları korur", () => {
    const eml =
      "From: destek@sahte.example\nSubject: Hesabiniz\nX-Gereksiz: 1\n\nGovde =3D metin";
    const sonuc = metinDosyasiniAyikla(eml, "a.eml");
    expect(sonuc).toContain("Subject: Hesabiniz");
    expect(sonuc).not.toContain("X-Gereksiz");
  });
});
