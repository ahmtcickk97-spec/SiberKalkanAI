"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import type { HibritAnalizSonucu } from "@/lib/hibrit";

const SESSION_ANAHTARI = "siberkalkan_aktif_analiz_v1";

interface AnalizBaglamiDegeri {
  sonuc: HibritAnalizSonucu | null;
  yuklendi: boolean;
  sonucuKaydet: (yeniSonuc: HibritAnalizSonucu) => void;
  sonucuTemizle: () => void;
}

const AnalizContext = createContext<AnalizBaglamiDegeri | undefined>(undefined);

/**
 * Analiz sonucunu yalnızca kullanıcının kendi sekmesinde (sessionStorage + bellek) tutar.
 * Sunucuda hiçbir mesaj veya sonuç saklanmaz; sekme kapandığında otomatik silinir.
 */
export function AnalizSaglayici({ children }: { children: React.ReactNode }) {
  const [sonuc, setSonuc] = useState<HibritAnalizSonucu | null>(null);
  const [yuklendi, setYuklendi] = useState(false);

  useEffect(() => {
    try {
      const kayitli = window.sessionStorage.getItem(SESSION_ANAHTARI);
      if (kayitli) {
        const cozulmus = JSON.parse(kayitli) as HibritAnalizSonucu;
        if (cozulmus && typeof cozulmus.skor === "number" && typeof cozulmus.girdiMetni === "string") {
          setSonuc(cozulmus);
        }
      }
    } catch {
      // sessionStorage erişimi kapalıysa yalnızca bellekte devam et
    } finally {
      setYuklendi(true);
    }
  }, []);

  const sonucuKaydet = (yeniSonuc: HibritAnalizSonucu) => {
    setSonuc(yeniSonuc);
    try {
      window.sessionStorage.setItem(SESSION_ANAHTARI, JSON.stringify(yeniSonuc));
    } catch {
      // Yoksay
    }
  };

  const sonucuTemizle = () => {
    setSonuc(null);
    try {
      window.sessionStorage.removeItem(SESSION_ANAHTARI);
    } catch {
      // Yoksay
    }
  };

  return (
    <AnalizContext.Provider value={{ sonuc, yuklendi, sonucuKaydet, sonucuTemizle }}>
      {children}
    </AnalizContext.Provider>
  );
}

export function useAnaliz() {
  const baglam = useContext(AnalizContext);
  if (!baglam) {
    throw new Error("useAnaliz yalnızca AnalizSaglayici içinde kullanılabilir.");
  }
  return baglam;
}
