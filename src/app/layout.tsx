import type { Metadata } from "next";
import "./globals.css";
import { AnalizSaglayici } from "@/components/AnalizSaglayici";
import { Navbar } from "@/components/Navbar";
import { Footer, YasalUyariBandi } from "@/components/Footer";
import { SiberArkaPlan } from "@/components/motion/SiberArkaPlan";

export const metadata: Metadata = {
  title: "SiberKalkan AI — Tıklamadan Önce Analiz Edin",
  description:
    "LLM ve kural motoru destekli, gizlilik öncelikli oltalama (phishing) tespiti ve açıklanabilir siber risk analizi aracı.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr">
      <body className="flex min-h-screen flex-col antialiased selection:bg-[#22d3ee]/30 selection:text-cyan-100">
        <AnalizSaglayici>
          <SiberArkaPlan />
          <Navbar />
          <YasalUyariBandi />
          <main className="flex-1">{children}</main>
          <Footer />
        </AnalizSaglayici>
      </body>
    </html>
  );
}
