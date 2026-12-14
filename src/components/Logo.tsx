import React from "react";

/**
 * public/logo.png eklendiğinde yalnızca aşağıdaki sabiti "/logo.png" olarak güncelleyin.
 * Varsayılan olarak sıfır kırık görsel isteğiyle satır içi SVG kalkan + "SiberKalkan AI" logosu gösterilir.
 */
export const OZEL_LOGO_YOLU: string | null = null;

interface LogoProps {
  boyut?: "kucuk" | "orta" | "buyuk";
  nabiz?: boolean;
}

export function Logo({ boyut = "orta", nabiz = true }: LogoProps) {
  const olcu =
    boyut === "buyuk"
      ? "h-10 w-10"
      : boyut === "kucuk"
      ? "h-7 w-7"
      : "h-8 w-8";

  const yaziSinifi =
    boyut === "buyuk"
      ? "text-xl sm:text-2xl"
      : boyut === "kucuk"
      ? "text-base"
      : "text-lg";

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      {OZEL_LOGO_YOLU ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={OZEL_LOGO_YOLU}
          alt="SiberKalkan AI Logo"
          className={`${olcu} object-contain ${nabiz ? "kalkan-nabiz" : ""}`}
        />
      ) : (
        <span
          className={`relative inline-flex items-center justify-center ${olcu} ${
            nabiz ? "kalkan-nabiz" : ""
          }`}
          aria-hidden="true"
        >
          <svg
            viewBox="0 0 40 40"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="h-full w-full drop-shadow-[0_0_10px_rgba(34,211,238,0.45)]"
          >
            <path
              d="M20 3L6 8.5V18.8C6 27.6 11.9 35.4 20 37.5C28.1 35.4 34 27.6 34 18.8V8.5L20 3Z"
              fill="rgba(7, 11, 20, 0.9)"
              stroke="#22d3ee"
              strokeWidth="2.2"
            />
            <path
              d="M20 7.2L10 11.2V18.6C10 25.2 14.2 31.1 20 33C25.8 31.1 30 25.2 30 18.6V11.2L20 7.2Z"
              stroke="#a78bfa"
              strokeOpacity="0.55"
              strokeWidth="1.2"
            />
            <path
              d="M15.2 20.2L18.5 23.5L25.5 16.2"
              stroke="#39ff88"
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      )}
      <span className={`font-mono font-bold tracking-tight text-slate-100 ${yaziSinifi}`}>
        SiberKalkan{" "}
        <span className="text-[#22d3ee] drop-shadow-[0_0_8px_rgba(34,211,238,0.4)]">
          AI
        </span>
      </span>
    </span>
  );
}
