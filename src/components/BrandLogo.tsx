import React from "react";

interface BrandLogoProps {
  variant?: "light" | "dark";
  size?: "sm" | "md" | "lg";
  showTagline?: boolean;
}

export function BrandLogo({
  variant = "dark",
  size = "md",
  showTagline = true,
}: BrandLogoProps) {
  const isLight = variant === "light";
  const boxSize =
    size === "sm"
      ? "w-8 h-8 sm:w-9 sm:h-9"
      : size === "lg"
      ? "w-12 h-12"
      : "w-8 h-8 sm:w-10 sm:h-10";
  const titleSize =
    size === "sm"
      ? "text-base sm:text-lg whitespace-nowrap"
      : size === "lg"
      ? "text-2xl sm:text-3xl whitespace-nowrap"
      : "text-[17px] sm:text-xl lg:text-2xl whitespace-nowrap";

  return (
    <div className="inline-flex items-center gap-2 sm:gap-2.5 group select-none">
      <div
        className={`${boxSize} rounded-2xl flex items-center justify-center relative shrink-0 transition-transform duration-300 group-hover:scale-105 group-hover:-rotate-3 shadow-sm ${
          isLight
            ? "bg-[#FAF7F2] text-[#1C2320]"
            : "bg-[#1C2320] text-[#FAF7F2]"
        }`}
      >
        <svg
          viewBox="0 0 40 40"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-7 h-7"
          aria-hidden="true"
        >
          <path
            d="M20 26C13.5 24 10 18.5 11.5 12C15.5 13 18.5 16.5 20 21.5"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M20 26C26.5 24 30 18.5 28.5 12C24.5 13 21.5 16.5 20 21.5"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M20 22C17.2 17 17.5 11.5 20 7.5C22.5 11.5 22.8 17 20 22Z"
            fill="#C86446"
            fillOpacity="0.24"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinejoin="round"
          />
          <path
            d="M20 22V33"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
          />
          <path
            d="M15 28.5C17 29.8 23 29.8 25 28.5"
            stroke="#C86446"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <circle cx="20" cy="14" r="2.3" fill="#C86446" />
        </svg>
        <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-[#C86446] ring-2 ring-[#FAF7F2]" />
      </div>

      <div className="leading-tight">
        <span
          className={`font-serif ${titleSize} font-semibold tracking-tight block ${
            isLight ? "text-[#FAF7F2]" : "text-[#1C2320]"
          }`}
        >
          The Daily Bouquet
        </span>
        {showTagline && (
          <span
            className={`text-[10px] uppercase tracking-[0.22em] font-semibold hidden sm:block ${
              isLight ? "text-[#FAF7F2]/70" : "text-[#6D7E6E]"
            }`}
          >
            Modern Floral Atelier
          </span>
        )}
      </div>
    </div>
  );
}
