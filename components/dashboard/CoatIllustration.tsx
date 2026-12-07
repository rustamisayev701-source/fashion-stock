import React from "react";
import type { PopularModelItem } from "@/lib/mock/dashboard";

const PALETTE: Record<
  PopularModelItem["coatStyle"],
  { main: string; lapel: string; belt: string }
> = {
  "wool-black": { main: "#232325", lapel: "#38383d", belt: "#161618" },
  "trench-beige": { main: "#c5b49a", lapel: "#dfd2bd", belt: "#9f8c6f" },
  "cashmere-camel": { main: "#a7774c", lapel: "#c29268", belt: "#835933" },
  "raincoat-khaki": { main: "#72765d", lapel: "#8e9376", belt: "#565a44" },
};

export function CoatIllustration({
  styleType,
}: {
  styleType: PopularModelItem["coatStyle"];
}) {
  const colors = PALETTE[styleType];

  return (
    <div className="flex h-11 w-10 shrink-0 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/70 p-1">
      <svg viewBox="0 0 40 48" className="h-full w-full" aria-hidden="true">
        {/* Coat body */}
        <path
          d="M13 6L8 10L5 24L9 25L11 16V43H29V16L31 25L35 24L32 10L27 6L23 8H17L13 6Z"
          fill={colors.main}
        />
        {/* Lapels */}
        <path d="M17 8L20 19L14 15L15 8H17Z" fill={colors.lapel} />
        <path d="M23 8L20 19L26 15L25 8H23Z" fill={colors.lapel} />
        {/* Belt / waist */}
        <rect x="11" y="23" width="18" height="2.4" rx="1" fill={colors.belt} />
        {/* Center seam */}
        <line
          x1="20"
          y1="19"
          x2="20"
          y2="43"
          stroke={colors.belt}
          strokeWidth="0.9"
          strokeOpacity="0.55"
        />
      </svg>
    </div>
  );
}
