import React from "react";

interface SkylineLogoProps {
  className?: string;
  color?: string;
}

export function SkylineLogo({ className = "h-9 w-9", color = "currentColor" }: SkylineLogoProps) {
  return (
    <svg
      viewBox="0 0 400 400"
      fill={color}
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Top Pinnacle Chevron 1 */}
      <path d="M 235 90 L 285 175 L 235 152 L 195 182 Z" />

      {/* Chevron 2 */}
      <path d="M 155 212 L 235 125 L 298 215 L 235 188 Z" />

      {/* Chevron 3 */}
      <path d="M 110 252 L 235 162 L 312 255 L 235 225 Z" />

      {/* Chevron 4 */}
      <path d="M 60 295 L 235 200 L 325 292 L 235 260 Z" />

      {/* Wave Swoosh Base */}
      <path d="M 40 310 C 90 255, 200 285, 310 295 C 335 295, 360 275, 370 240 C 355 290, 310 325, 240 315 C 150 305, 80 345, 40 310 Z" />
      <path d="M 210 280 C 265 280, 320 270, 350 240 C 325 280, 270 290, 210 280 Z" />
    </svg>
  );
}

export function SkylineLogoBadge({
  iconClassName = "h-8 w-8 text-secondary",
  textClassName = "font-display text-xl font-bold tracking-tight text-primary",
  subtitle = "",
}: {
  iconClassName?: string;
  textClassName?: string;
  subtitle?: string;
}) {
  return (
    <div className="flex items-center gap-2.5 group">
      <div className="p-1.5 rounded-xl bg-primary/5 group-hover:bg-primary/10 transition-colors flex items-center justify-center shrink-0">
        <SkylineLogo className={iconClassName} />
      </div>
      <div className="flex flex-col">
        <span className={textClassName}>
          Skyline<span className="text-secondary font-serif italic ml-0.5">Suites</span>
        </span>
        {subtitle && (
          <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 -mt-1">
            {subtitle}
          </span>
        )}
      </div>
    </div>
  );
}
