# SiberKalkanAI

**LLM destekli oltalama (phishing) tespiti ve açıklanabilir siber risk analizi aracı.**  
Teknik bilgisi olmayan günlük kullanıcıların şüpheli SMS, e-posta veya bağlantıları **tıklamadan önce** güvenle analiz edebilmesi için geliştirilmiştir.

> **Uyarı:** Sonuçlar yardımcı niteliktedir, kesin güvenlik garantisi vermez. Şüpheli durumda bilgi işlem birimine veya bankanıza danışın. Oltalama içeriği üretmek için tasarlanmamıştır; yalnızca analiz eder.

---

## Özellikler

- **Hibrit Analiz Motoru:**
  - **Yerel Kural Motoru (`src/lib/kurallar.ts`):** Saf TypeScript ile yazılmış, ağ isteği yapmayan deterministik motor. eTLD+1 alan adı ayrıştırması (`.gov.tr`, `.com.tr`, `tldts`), Punycode (`xn--`) ve homoglif tespiti, `@` işareti hilesi, bağlantı kısaltıcılar, riskli TLD uzantıları, aşırı tire/rakam/alt alan kontrolleri ve Türkçe sosyal mühendislik kalıplarını puanlar.
  - **Korumalı LLM ve Görsel/Belge Analizi (`src/lib/llm.ts`, `src/lib/dosya.ts`):** `@google/genai` (varsayılan `GEMINI_MODEL=gemini-3.5-flash-lite`) üzerinden katı JSON şeması (`responseSchema`) ve `<mesaj>...</mesaj>` güvenilmez veri sınırlarıyla çalışır. Ekran görüntüsü/fotoğraf (`PNG`, `JPG`, `WEBP`, `GIF`), `PDF` ve `.eml`/`.txt`/`.html` dosyaları uzantı + MIME + maksimum **3 MB** boyut kontrolüyle incelenir.
  - **Yerel Motor Yedekliliği:** `GEMINI_API_KEY` tanımlanmamışsa düz metin ve `.eml`/`.txt`/`.html` analizleri kesintisiz olarak **Yerel Motor** modunda çalışır; görsel/PDF yüklemelerinde ise neden yapay zekâ anahtarı gerektiği açıkça bildirilir.
  - **Çelişki Kontrolü:** Kural motoru ile yapay zekâ puanları arasında 30 puandan fazla fark oluşursa **"Motorlar farklı görüşte"** uyarısı gösterilir ve ihtiyatlı (yüksek riskli) puan esas alınır.
- **Gizlilik ve Güvenlik:**
  - Yazılı metinlerde LLM çağrısından önce kişisel veriler otomatik maskelenir: T.C. Kimlik No → `[TC]`, IBAN → `[IBAN]`, Luhn doğrulamalı kart no → `[KART]`, Telefon → `[TEL]`, E-posta → `[EPOSTA]`.
  - Görsel/PDF yüklemelerinde pikseller üzerindeki veriler otomatik maskelenemediği için arayüzde kişisel bilgilerin kapatılarak yüklenmesi yönünde açık uyarı gösterilir.
  - Girilen mesajlar ve yüklenen dosyalar sunucuda **saklanmaz ve loglanmaz**.
  - Kullanıcının verdiği bağlantılara sunucudan **asla istek atılmaz** (SSRF koruması) ve tüm bağlantılar arayüzde tıklanamaz `hxxp://` (defanged) biçiminde gösterilir.
  - `/api/analiz` rotasında IP başına dakikada en fazla **10 istek** hız sınırı, maksimum **2000 karakter** girdi doğrulaması ve `CSP`, `X-Content-Type-Options`, `Referrer-Policy` güvenlik başlıkları bulunur.

---

## Teknoloji Yığını

- **Framework:** Next.js 15 (App Router), React 19, TypeScript
- **Stil & Tema:** Tailwind CSS v4, WCAG AA kontrastlı siber tema (`prefers-reduced-motion` ve `@media print` destekli)
- **Yapay Zekâ:** `@google/genai`
- **Alan Adı Ayrıştırma:** `tldts` + Türkiye uzantıları (`.gov.tr`, `.com.tr` vb.)
- **Test & Değerlendirme:** Vitest, `tsx`

---

## Kurulum ve Çalıştırma

### 1. Bağımlılıkları Yükleyin

```bash
npm install
```

### 2. Ortam Değişkenlerini Ayarlayın (İsteğe Bağlı)

`.env.example` dosyasını `.env.local` adıyla kopyalayın:

```bash
cp .env.example .env.local
```

`.env.local` içeriği:

```env
GEMINI_API_KEY=buraya_kendi_gemini_api_anahtarinizi_yazin
GEMINI_MODEL=gemini-3.5-flash-lite
```

> **Not:** `GEMINI_API_KEY` boş bırakılırsa uygulama herhangi bir hata vermeden **Yerel Motor** modunda çalışır. `.env.local` dosyası `.gitignore` içerisindedir ve yalnızca sunucu tarafında okunur.

### 3. Geliştirme Sunucusunu Başlatın

```bash
npm run dev
```

Tarayıcınızda `http://localhost:3000` adresini açın.

---

## Test, Değerlendirme ve Doğrulama Komutları

```bash
# Birim testlerini çalıştır (Vitest)
npm test

# 40 sentetik mesaj üzerinde kural motoru değerlendirme tablosunu yazdır
npm run degerlendir

# TypeScript tip kontrolü
npm run typecheck

# ESLint kod kontrolü
npm run lint

# Üretim (production) derlemesi
npm run build
```

---

## Logo Değişimi (`public/logo.png`)

Uygulama varsayılan olarak satır içi SVG kalkan simgesi + **SiberKalkan AI** logosu kullanır. `public/logo.png` eklendiğinde `src/components/Logo.tsx` dosyasındaki tek satırlık sabiti güncellemeniz yeterlidir:

```ts
export const OZEL_LOGO_YOLU: string | null = "/logo.png";
```

---

## Vercel Üzerinde Dağıtım (Deployment)

1. Projeyi bir GitHub / GitLab / Bitbucket deposuna yükleyin (`.env.local` dosyasının yüklenmediğinden emin olun).
2. [Vercel](https://vercel.com) panelinde **Add New → Project** adımıyla depoyu seçin.
3. **Framework Preset** olarak **Next.js** otomatik seçilecektir.
4. **Environment Variables** bölümüne aşağıdaki değişkenleri ekleyin (yalnızca sunucu ortamında kalır, `NEXT_PUBLIC_` öneki **kullanmayın**):
   - `GEMINI_API_KEY`: Google AI Studio API anahtarınız *(boş bırakılırsa Yerel Motor çalışır)*
   - `GEMINI_MODEL`: `gemini-3.5-flash-lite`
5. **Deploy** butonuna tıklayın.

---

**Hazırlayan:** Ahmet Çiçek — Zeytinburnu Gençlik Merkezi 3. Dönem Yapay Zeka Atölyesi
