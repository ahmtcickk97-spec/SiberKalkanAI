import { describe, expect, it } from "vitest";
import {
  dogrulaIkiliDosya,
  dogrulaMetinDosyasi,
  metinDosyasiniAyikla,
  uzantiVeMimeDogrula,
} from "@/lib/dosya";

// 1x1 şeffaf PNG
const PNG_B64 =
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==";

describe("Ek dosya doğrulama (uzantı + MIME + 3 MB) ve metin ayıklama", () => {
  it("uzantısı ve MIME türü eşleşen geçerli PNG dosyasını kabul eder", () => {
    const s = dogrulaIkiliDosya({
      ad: "ekran.png",
      mimeType: "image/png",
      base64Veri: PNG_B64,
    });
    expect(s.gecerli).toBe(true);
    if (s.gecerli) expect(s.dosya.kategori).toBe("gorsel");
  });

  it("uzantısı ile MIME türü çelişen dosyaları reddeder (.pdf uzantılı image/png vb.)", () => {
    const celiskili1 = dogrulaIkiliDosya({
      ad: "belge.pdf",
      mimeType: "image/png",
      base64Veri: PNG_B64,
    });
    expect(celiskili1.gecerli).toBe(false);

    const celiskili2 = uzantiVeMimeDogrula("mesaj.txt", "image/jpeg");
    expect(celiskili2.gecerli).toBe(false);
  });

  it("uzantısı PNG ama sihirli bayt içeriği farklı olan dosyayı reddeder", () => {
    const sahte = Buffer.from("MZ-calistirilabilir-sahte-icerik").toString("base64");
    const s = dogrulaIkiliDosya({
      ad: "x.png",
      mimeType: "image/png",
      base64Veri: sahte,
    });
    expect(s.gecerli).toBe(false);
  });

  it("desteklenmeyen uzantı ve MIME türünü reddeder", () => {
    const s = dogrulaIkiliDosya({
      ad: "a.exe",
      mimeType: "application/x-msdownload",
      base64Veri: PNG_B64,
    });
    expect(s.gecerli).toBe(false);
  });

  it("3 MB üzerindeki görsel ve metin dosyalarını net Türkçe hatayla reddeder", () => {
    const buyuk = "A".repeat(4_200_000);
    const ikiliSonuc = dogrulaIkiliDosya({
      ad: "buyuk.png",
      mimeType: "image/png",
      base64Veri: buyuk,
    });
    expect(ikiliSonuc.gecerli).toBe(false);
    if (!ikiliSonuc.gecerli) {
      expect(ikiliSonuc.hataMesaji).toContain("3 MB");
    }

    const metinSonuc = dogrulaMetinDosyasi({
      ad: "buyuk.txt",
      mimeType: "text/plain",
      icerik: "merhaba",
      boyutBayt: 3 * 1024 * 1024 + 10,
    });
    expect(metinSonuc.gecerli).toBe(false);
    if (!metinSonuc.gecerli) {
      expect(metinSonuc.hataMesaji).toContain("3 MB");
    }
  });

  it("PDF uzantısını, MIME türünü ve imzasını doğrular", () => {
    const pdf = Buffer.from("%PDF-1.4 test icerik").toString("base64");
    const s = dogrulaIkiliDosya({
      ad: "rapor.pdf",
      mimeType: "application/pdf",
      base64Veri: pdf,
    });
    expect(s.gecerli).toBe(true);
    if (s.gecerli) expect(s.dosya.kategori).toBe("belge");
  });

  it("HTML içindeki gizli bağlantı hedefini görünür metne ekler ve script etiketini atar", () => {
    const sonuc = metinDosyasiniAyikla(
      '<p>Merhaba <a href="http://sahte.example/giris">Tıklayın</a></p><script>alert(1)</script>',
      "mesaj.html"
    );
    expect(sonuc).toContain("http://sahte.example/giris");
    expect(sonuc).not.toContain("alert(1)");
  });

  it(".eml dosyasını uzantı+MIME ile doğrular ve önemli başlıkları korur", () => {
    const eml =
      "From: destek@sahte.example\nSubject: Hesabiniz\nX-Gereksiz: 1\n\nGovde =3D metin";
    const dogrulama = dogrulaMetinDosyasi({
      ad: "ornek.eml",
      mimeType: "message/rfc822",
      icerik: eml,
    });
    expect(dogrulama.gecerli).toBe(true);
    if (dogrulama.gecerli) {
      expect(dogrulama.ayiklananMetin).toContain("Subject: Hesabiniz");
      expect(dogrulama.ayiklananMetin).not.toContain("X-Gereksiz");
    }
  });
});
