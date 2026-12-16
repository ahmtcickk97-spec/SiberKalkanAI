import type { AnalizTuru } from "@/lib/kurallar";

export interface SimulasyonOrnegi {
  id: string;
  baslik: string;
  etiket: "SİMÜLASYON";
  tur: AnalizTuru;
  metin: string;
}

/**
 * Ana sayfadaki 3 hazır örnek buton.
 * Tüm alan adları yalnızca .example veya .test uzantılıdır; canlı site taklidi içermez.
 */
export const SIMULASYON_ORNEKLERI: readonly SimulasyonOrnegi[] = [
  {
    id: "sim-banka",
    baslik: "Sahte Banka SMS'i",
    etiket: "SİMÜLASYON",
    tur: "sms",
    metin:
      "Değerli müşterimiz, mobil bankacılık hesabınız şüpheli işlem nedeniyle 24 saat içinde kapatılacaktır. Bloke kaldırmak ve kart şifrenizi doğrulamak için hemen tıklayın: http://guvenlik-hesap-onay.example/dogrula",
  },
  {
    id: "sim-kargo",
    baslik: "Sahte Kargo Mesajı",
    etiket: "SİMÜLASYON",
    tur: "sms",
    metin:
      "PTT Kargo Bilgilendirme: Gönderiniz adres eksikliği nedeniyle teslim edilemedi. 19,90 TL yeniden gönderim ücretini kart numaranızla ödemek için linke tıklayın: http://ptt-kargo-teslimat-9942.test/odeme",
  },
  {
    id: "sim-edevlet",
    baslik: "Sahte e-Devlet E-postası",
    etiket: "SİMÜLASYON",
    tur: "eposta",
    metin:
      "Sayın Hak Sahibi, e-Devlet üzerinden 3.450 TL vergi ve aidat iadeniz tanımlanmıştır. Son gün bugün! Kart CVV bilginizi girerek iadenizi almak için tıklayın: http://turkiye-gov-iade-merkezi.example/basvuru",
  },
] as const;

export interface KlasorBilgisi {
  yol: string;
  sira: number;
  baslik: string;
  kisaAciklama: string;
  etiket: string;
}

export const KLASORLER: readonly KlasorBilgisi[] = [
  {
    yol: "/neden-supheli",
    sira: 1,
    baslik: "Neden Şüpheli?",
    kisaAciklama: "Metin üzerinde vurgulanan şüpheli ifadeler ve kural/yapay zekâ gerekçeleri.",
    etiket: "01 / GEREKÇELER",
  },
  {
    yol: "/baglanti-analizi",
    sira: 2,
    baslik: "Bağlantı Analizi",
    kisaAciklama: "Protokol, alt alan, alan adı ve uzantının parça parça güvenli incelemesi.",
    etiket: "02 / URL PARÇALAMA",
  },
  {
    yol: "/ne-yapmali",
    sira: 3,
    baslik: "Ne Yapmalı?",
    kisaAciklama: "Adım adım acil eylem planı, parola güvenliği ve resmî USOM ihbar kanalları.",
    etiket: "03 / EYLEM REHBERİ",
  },
  {
    yol: "/oltalama-turleri",
    sira: 4,
    baslik: "Oltalama Türleri",
    kisaAciklama: "Türkiye'de en sık görülen 8 dolandırıcılık senaryosu ve ayırt etme ipuçları.",
    etiket: "04 / TEHDİT KALIPLARI",
  },
  {
    yol: "/oltayi-fark-et",
    sira: 5,
    baslik: "Oltayı Fark Edin",
    kisaAciklama: "8 soruluk interaktif mini sınav ile gerçek ve sahte mesajları ayırt edin.",
    etiket: "05 / MİNİ SINAV",
  },
  {
    yol: "/nasil-calisir",
    sira: 6,
    baslik: "Nasıl Çalışır?",
    kisaAciklama: "Hibrit analiz mimarisi, veri maskeleme, sınırlılıklar ve test metrikleri.",
    etiket: "06 / ŞEFFAFLIK",
  },
] as const;

export interface OltalamaTuruKaydi {
  id: string;
  baslik: string;
  kategoriEtiketi: string;
  ozet: string;
  nasilAnlasilir: [string, string, string];
  ornekSimulasyon: string;
}

export const OLTALAMA_TURLERI: readonly OltalamaTuruKaydi[] = [
  {
    id: "banka",
    baslik: "Sahte Banka ve Kart Güvenlik Uyarıları",
    kategoriEtiketi: "FİNANS",
    ozet: "Hesabınızda şüpheli işlem yapıldığı veya kart aidatı iadesi alacağınız söylenerek sahte giriş ekranına yönlendirir.",
    nasilAnlasilir: [
      "Bankalar SMS veya e-posta içindeki link üzerinden şifre, kart CVV kodu veya SMS onay kodu istemez.",
      "Mesajda '24 saat içinde hesabınız kapatılacak' gibi panik yaratan acil tehdit ifadeleri bulunur.",
      "Gönderilen bağlantı bankanın kendi uygulaması yerine tireli veya yabancı uzantılı bir adrese gider.",
    ],
    ornekSimulasyon:
      "[SİMÜLASYON] Hesabınız bloke edildi! Açmak için SMS şifrenizi girin: hxxp://mobil-banka-onay.example/giris",
  },
  {
    id: "kargo",
    baslik: "Kargo ve PTT Teslimat / Gümrük Tuzakları",
    kategoriEtiketi: "TESLİMAT",
    ozet: "Paketinizin adres hatası veya küçük bir gümrük/teslimat ücreti nedeniyle bekletildiği iddia edilerek kart bilgisi çalınır.",
    nasilAnlasilir: [
      "15-30 TL gibi önemsiz görünen bir ücret bahanesiyle tam kredi kartı ve CVV bilgisi talep edilir.",
      "Bağlantı ptt.gov.tr yerine 'ptt-kargo-odeme' gibi ekstra kelimeler içeren sahte alan adlarına yönlendirir.",
      "Takip numarası resmî kargo uygulamasında sorgulandığında böyle bir gönderi bulunmaz.",
    ],
    ornekSimulasyon:
      "[SİMÜLASYON] Paketiniz adres hatası nedeniyle döndü, 14,90 TL ödeme için: hxxp://ptt-teslimat-99.test/odeme",
  },
  {
    id: "edevlet-vergi",
    baslik: "e-Devlet, Vergi İadesi ve SGK Destek Mesajları",
    kategoriEtiketi: "KAMU TAKLİDİ",
    ozet: "Vergi iadesi, sosyal destek ödemesi veya prim iadesi çıktığı vaadiyle vatandaşların kimlik ve kart verilerini hedefler.",
    nasilAnlasilir: [
      "e-Devlet Kapısı'nın tek gerçek adresi turkiye.gov.tr'dir; 'edevlet-iade' gibi farklı uzantılar sahtedir.",
      "Kamu kurumları sosyal yardım veya vergi iadesi yatırmak için kredi kartı numarası ve CVV kodu istemez.",
      "İsminiz yerine 'Sayın Hak Sahibi' gibi genel hitaplar ve 'son gün bugün' baskısı kullanılır.",
    ],
    ornekSimulasyon:
      "[SİMÜLASYON] e-Devlet 3.200 TL destek ödemeniz hazır, kartınıza aktarmak için: hxxp://turkiye-gov-destek.example",
  },
  {
    id: "hgs-ogs",
    baslik: "HGS / OGS Geçiş İhlali ve Ceza Mesajları",
    kategoriEtiketi: "ULAŞIM",
    ozet: "Otoyol geçiş cezanızın icraya düşeceği korkusuyla hemen ödeme yapmanızı isteyen sahte ödeme sayfalarıdır.",
    nasilAnlasilir: [
      "Aracınız olmasa veya o tarihte yola çıkmasanız bile toplu SMS ile aynı icra tehdidi gönderilir.",
      "Gerçek HGS bakiyesi ve cezaları yalnızca turkiye.gov.tr, ptt.gov.tr veya kgm.gov.tr üzerinden sorgulanır.",
      "İndirimli ödeme süresinin birkaç saat içinde biteceği söylenerek kontrol etmeniz engellenmeye çalışılır.",
    ],
    ornekSimulasyon:
      "[SİMÜLASYON] HGS borcunuz icraya verilecektir! İndirimli ödemek için: hxxp://hgs-ceza-sorgu.test/odeme",
  },
  {
    id: "bagis-afet",
    baslik: "Bağış, Afet Yardımı ve Burs İstismarı",
    kategoriEtiketi: "DUYGU İSTİSMARI",
    ozet: "Afet dönemlerinde yardım toplama veya ihtiyaç sahiplerine destek paketi dağıtma bahanesiyle kurulan tuzaklardır.",
    nasilAnlasilir: [
      "AFAD (afad.gov.tr) veya bilinen resmî kurumların adını taklit eden yeni açılmış alan adları kullanılır.",
      "Yardım başvurusu adı altında internet bankacılığı şifresi veya ön kayıt ücreti talep edilir.",
      "Mesajlarda doğrulanamayan kişisel IBAN numaraları veya kısaltılmış bağlantılar paylaşılır.",
    ],
    ornekSimulasyon:
      "[SİMÜLASYON] Afet kışlık nakit desteği başvurunuzu onaylamak için kart doğrulayın: hxxp://afad-destek.test",
  },
  {
    id: "konut-odul",
    baslik: "Sosyal Konut Kurası, Hediye Çeki ve Çekilişler",
    kategoriEtiketi: "ÖDÜL YEMİ",
    ozet: "Katılmadığınız bir çekilişten ödül kazandığınız veya sosyal konut kurasında öncelik aldığınız iddia edilir.",
    nasilAnlasilir: [
      "Katılmadığınız bir çekilişten büyük tutarlı hediye çeki veya telefon kazanmanız gerçekçi değildir.",
      "Ödülü teslim almak için 'kargo/dosya masrafı' adı altında ön ödeme veya kart doğrulaması istenir.",
      "Sosyal konut başvuruları yalnızca resmî duyurularla ve e-Devlet (turkiye.gov.tr) üzerinden yürütülür.",
    ],
    ornekSimulasyon:
      "[SİMÜLASYON] Tebrikler! 10.000 TL alışveriş çeki kazandınız, hemen alın: hxxp://odul-merkezi88.example/al",
  },
  {
    id: "is-ilani",
    baslik: "Sahte İş İlanı ve Evden Yüksek Kazanç Teklifleri",
    kategoriEtiketi: "İŞ TUZAĞI",
    ozet: "Deneyim gerektirmeden günde birkaç saat çalışarak yüksek gelir vaat eden mesajlarla para veya kimlik hesabı toplanır.",
    nasilAnlasilir: [
      "Başvuru yapmadığınız halde 'iş başvurunuz onaylandı, günlük 2.500 TL kazanç' şeklinde mesaj gelir.",
      "İşe başlamak için ekipman, sigorta veya dosya teminatı adı altında sizden para göndermeniz istenir.",
      "Adınıza banka veya kripto hesabı açtırmak isterler; bu durum sizi yasa dışı işlemlerde sorumlu düşürebilir.",
    ],
    ornekSimulasyon:
      "[SİMÜLASYON] Uzaktan veri girişi başvurunuz kabul edildi! Kayıt ücreti için: hxxp://iskur-evden-is.test",
  },
  {
    id: "quishing",
    baslik: "QR Kod Oltalaması (Quishing)",
    kategoriEtiketi: "QR KOD",
    ozet: "E-postalara, park/şarj istasyonlarına veya afişlere yerleştirilen sahte QR kodlarla zararlı bağlantıya yönlendirme yöntemidir.",
    nasilAnlasilir: [
      "QR kod okutulduğunda telefon ekranında açılan önizleme adresi kurumun gerçek alan adıyla uyuşmaz.",
      "Fiziksel ortamdaki (otopark, menü, şarj cihazı) orijinal QR kodun üzerine sonradan yapıştırılmış etiket bulunur.",
      "QR kodla açılan sayfa sizden hemen e-posta şifresi, kart bilgisi veya uygulama indirme izni ister.",
    ],
    ornekSimulasyon:
      "[SİMÜLASYON] QR kod tarandı → Önizleme adresi: hxxp://otopark-hizli-odeme-72.example/kart-gir",
  },
] as const;

export interface SinavSorusu {
  id: number;
  senaryoBasligi: string;
  kanal: "SMS" | "E-posta" | "QR Önizleme";
  gonderen: string;
  mesaj: string;
  dogruCevap: "oltalama" | "gercek";
  aciklama: string;
  ipucu: string;
}

export const SINAV_SORULARI: readonly SinavSorusu[] = [
  {
    id: 1,
    senaryoBasligi: "Gece Gelen Banka Bloke Mesajı",
    kanal: "SMS",
    gonderen: "+90 5xx xxx xx xx [SİMÜLASYON]",
    mesaj:
      "Bankamızda şüpheli giriş tespit edildi. Hesabınız 1 saat içinde kapatılacaktır. İptal için şifrenizle giriş yapın: hxxp://guvenlik-bankam-iptal.example/onay",
    dogruCevap: "oltalama",
    aciklama:
      "Kişisel cep numarasından gelen, 1 saatlik süre baskısı kuran ve şifresiz (http) doğrulanmamış alan adına şifre isteyen klasik bir banka oltalamasıdır.",
    ipucu: "Aciliyet + şifre isteme + sahte alan adı",
  },
  {
    id: 2,
    senaryoBasligi: "Kütüphane Kitap İade Hatırlatması",
    kanal: "SMS",
    gonderen: "HALK KÜTÜPHANESİ [SİMÜLASYON]",
    mesaj:
      "İlçe Halk Kütüphanesi: Ödünç aldığınız 'Bilim Tarihi' kitabının iade tarihi 18 Aralık Cuma günüdür. Bağlantı veya ödeme talebi yoktur. İyi okumalar dileriz.",
    dogruCevap: "gercek",
    aciklama:
      "Mesajda hiçbir bağlantı, şifre/kart talebi veya panik yaratıcı tehdit bulunmuyor; yalnızca bilgilendirme yapılıyor.",
    ipucu: "Link yok, hassas veri talebi yok",
  },
  {
    id: 3,
    senaryoBasligi: "e-Devlet Vergi İadesi E-postası",
    kanal: "E-posta",
    gonderen: "bildirim@edevlet-odeme-merkezi.example",
    mesaj:
      "Sayın Hak Sahibi, 2.850 TL vergi iadeniz onaylandı. Tutarın yatması için kart numaranızı ve CVV kodunuzu girin: hxxp://turkiye-gov-iade.example/form",
    dogruCevap: "oltalama",
    aciklama:
      "e-Devlet Kapısı'nın tek gerçek adresi turkiye.gov.tr'dir ve hiçbir kamu kurumu ödeme yatırmak için kart CVV kodunuzu istemez.",
    ipucu: "turkiye.gov.tr taklidi ve CVV talebi",
  },
  {
    id: 4,
    senaryoBasligi: "Atölye Ders Notları Duyurusu",
    kanal: "E-posta",
    gonderen: "egitim@yazilim-atolyesi.example",
    mesaj:
      "Merhaba arkadaşlar, bu haftaki siber güvenlik ders sunumu öğrenci panosuna yüklendi. İncelemek isteyenler için: hxxps://dersler.yazilim-atolyesi.example/hafta-4",
    dogruCevap: "gercek",
    aciklama:
      "Gönderici alan adıyla bağlantı alan adı tutarlı (https), korkutma veya kişisel/finansal bilgi talebi yok.",
    ipucu: "Tutarlı HTTPS adresi, şifre/ödeme baskısı yok",
  },
  {
    id: 5,
    senaryoBasligi: "Alt Alan Adıyla Gizlenmiş Giriş Linki",
    kanal: "E-posta",
    gonderen: "destek@hesap-kontrol.test",
    mesaj:
      "E-posta kotanız doldu. Mesaj almaya devam etmek için mevcut parolanızı doğrulayın: hxxp://turkiye.gov.tr.oturum-dogrula.test/giris",
    dogruCevap: "oltalama",
    aciklama:
      "Bağlantının başında 'turkiye.gov.tr' yazsa da son kısımdaki gerçek alan adı 'oturum-dogrula.test'tir. Alt alan adı hilesiyle gerçek hedef gizlenmiştir.",
    ipucu: "eTLD+1 kontrolü: gerçek alan adı en sağdaki uzantıdan hemen öncedir",
  },
  {
    id: 6,
    senaryoBasligi: "Kargo Teslim Edildi Bilgilendirmesi",
    kanal: "SMS",
    gonderen: "KARGO BİLGİ [SİMÜLASYON]",
    mesaj:
      "Gönderiniz bugün saat 14.35'te resepsiyon görevlisine teslim edilmiştir. Bizi tercih ettiğiniz için teşekkür ederiz.",
    dogruCevap: "gercek",
    aciklama:
      "Yalnızca teslimat bilgisi veriyor; 'adres eksik, 15 TL ödeyin' gibi bir tuzak bağlantısı veya kart talebi içermiyor.",
    ipucu: "Ek ücret veya tıklama çağrısı yok",
  },
  {
    id: 7,
    senaryoBasligi: "Şarj İstasyonundaki Etiketli QR Kod",
    kanal: "QR Önizleme",
    gonderen: "Kamera QR Tarayıcı [SİMÜLASYON]",
    mesaj:
      "QR okutulduğunda açılmak istenen adres: hxxp://192.0.2.88/hizli-odeme-kart-gir (Sayfa doğrudan kredi kartı numarası ve SMS şifresi istiyor)",
    dogruCevap: "oltalama",
    aciklama:
      "Kurumsal alan adı yerine sayısal IP adresi ve şifresiz http kullanan bir QR kod bağlantısı (quishing) doğrudan kart bilgisi avlamaktadır.",
    ipucu: "IP adresli URL + şifresiz bağlantı + kart talebi",
  },
  {
    id: 8,
    senaryoBasligi: "Diş Kliniği Randevu Hatırlatması",
    kanal: "SMS",
    gonderen: "KLİNİK RANDEVU [SİMÜLASYON]",
    mesaj:
      "Randevu hatırlatması: Yarın saat 10.30'da Dr. Selin Kaya ile kontrol randevunuz bulunmaktadır. Değişiklik için kliniğimizi arayabilirsiniz.",
    dogruCevap: "gercek",
    aciklama:
      "Beklenen bir randevuyu hatırlatıyor, şüpheli linke tıklatmak yerine bilinen klinik telefonundan iletişime yönlendiriyor.",
    ipucu: "Şüpheli yönlendirme veya veri avı yok",
  },
] as const;
