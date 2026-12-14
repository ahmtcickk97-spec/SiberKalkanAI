import React from "react";

interface SinavGeriBildirimProps {
  dogruMu: boolean;
  children: React.ReactNode;
}

/**
 * Mini sınavda doğru/yanlış cevap seçildiğinde hafif transform+opacity geri bildirimi uygular.
 */
export function SinavGeriBildirim({
  dogruMu,
  children,
}: SinavGeriBildirimProps) {
  return (
    <div
      className={
        dogruMu ? "sinav-dogru-geri-bildirim" : "sinav-yanlis-geri-bildirim"
      }
    >
      {children}
    </div>
  );
}
