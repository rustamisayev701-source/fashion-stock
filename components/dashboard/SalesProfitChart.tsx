"use client";

import React, { useMemo, useState } from "react";
import type { ChartPoint } from "@/lib/mock/dashboard";
import type { Locale } from "@/lib/i18n/types";
import { useI18n } from "@/lib/i18n/context";

interface SalesProfitChartProps {
  data: ChartPoint[];
  locale: Locale;
}

type SeriesKey = "revenue" | "cost" | "netProfit";

function buildSmoothPath(points: { x: number; y: number }[]): string {
  if (points.length === 0) return "";
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;

  let path = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i];
    const p1 = points[i + 1];
    const midX = ((p0.x + p1.x) / 2).toFixed(1);
    path += ` C ${midX} ${p0.y.toFixed(1)}, ${midX} ${p1.y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
  }
  return path;
}

export function SalesProfitChart({ data, locale }: SalesProfitChartProps) {
  const { t } = useI18n();
  const [visibleSeries, setVisibleSeries] = useState<Record<SeriesKey, boolean>>({
    revenue: true,
    cost: true,
    netProfit: true,
  });

  // Default highlight near the 80% point (matches "24 ноя: 22.4 млн UZS" in screenshot)
  const defaultFocusIndex = Math.max(0, data.length - 3);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const activeIndex = hoveredIndex ?? defaultFocusIndex;

  const width = 660;
  const height = 240;
  const padLeft = 36;
  const padRight = 18;
  const padTop = 20;
  const padBottom = 30;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const maxY = useMemo(() => {
    const peak = Math.max(
      10,
      ...data.map((d) => Math.max(d.revenue, d.cost, d.netProfit))
    );
    return Math.ceil(peak / 10) * 10;
  }, [data]);

  const yTicks = useMemo(() => {
    const step = maxY / 4;
    return [0, step, step * 2, step * 3, maxY].map((v) => Math.round(v));
  }, [maxY]);

  const coords = useMemo(() => {
    const count = Math.max(1, data.length - 1);
    const toPoint = (idx: number, val: number) => ({
      x: padLeft + (idx / count) * plotW,
      y: padTop + plotH - (val / maxY) * plotH,
    });

    return {
      revenue: data.map((d, i) => toPoint(i, d.revenue)),
      cost: data.map((d, i) => toPoint(i, d.cost)),
      netProfit: data.map((d, i) => toPoint(i, d.netProfit)),
    };
  }, [data, maxY, plotW, plotH]);

  const activePoint = data[activeIndex] ?? data[0];
  const activeRevenuePt = coords.revenue[activeIndex] ?? { x: padLeft, y: padTop };
  const activeCostPt = coords.cost[activeIndex] ?? { x: padLeft, y: padTop };
  const activeProfitPt = coords.netProfit[activeIndex] ?? { x: padLeft, y: padTop };

  const toggleSeries = (key: SeriesKey) => {
    setVisibleSeries((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      // Ensure at least one series stays visible
      if (!next.revenue && !next.cost && !next.netProfit) return prev;
      return next;
    });
  };

  const bottomY = padTop + plotH;

  const revenueLine = buildSmoothPath(coords.revenue);
  const revenueArea =
    coords.revenue.length > 0
      ? `${revenueLine} L ${coords.revenue[coords.revenue.length - 1].x.toFixed(1)} ${bottomY} L ${coords.revenue[0].x.toFixed(1)} ${bottomY} Z`
      : "";

  const costLine = buildSmoothPath(coords.cost);
  const profitLine = buildSmoothPath(coords.netProfit);
  const profitArea =
    coords.netProfit.length > 0
      ? `${profitLine} L ${coords.netProfit[coords.netProfit.length - 1].x.toFixed(1)} ${bottomY} L ${coords.netProfit[0].x.toFixed(1)} ${bottomY} Z`
      : "";

  // Tooltip horizontal anchor clamped inside chart
  const tooltipPctX = Math.min(82, Math.max(18, (activeRevenuePt.x / width) * 100));

  return (
    <div className="flex h-full flex-col rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 shadow-2xs">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-[15px] font-semibold text-[var(--text-primary)]">
          {t.dashboard.chart.title}
        </h2>
        <span className="text-[11px] text-[var(--text-muted)]">
          {t.dashboard.chart.hoverHint}
        </span>
      </div>

      {/* Interactive SVG Container */}
      <div className="relative w-full flex-1">
        {/* Floating Tooltip matching the photo */}
        {activePoint && (
          <div
            style={{ left: `${tooltipPctX}%` }}
            className="pointer-events-none absolute top-1 z-10 -translate-x-1/2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)]/95 px-3 py-2 text-xs shadow-lg backdrop-blur-xs"
          >
            <div className="font-medium text-[var(--text-secondary)]">
              {locale === "ru" ? activePoint.labelRu : activePoint.labelUz}:
            </div>
            <div className="text-[13.5px] font-bold text-[var(--text-primary)]">
              {activePoint.revenue} {t.dashboard.chart.millionSuffix}
            </div>
            <div className="mt-0.5 flex items-center gap-2.5 text-[10.5px] text-[var(--text-muted)]">
              <span className="text-[var(--accent-green)]">
                +{activePoint.netProfit}
              </span>
              <span>/</span>
              <span>{activePoint.cost}</span>
            </div>
          </div>
        )}

        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="h-[235px] w-full overflow-visible select-none"
          onMouseLeave={() => setHoveredIndex(null)}
        >
          <defs>
            <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#b89652" stopOpacity="0.26" />
              <stop offset="100%" stopColor="#b89652" stopOpacity="0.02" />
            </linearGradient>
            <linearGradient id="profitGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#2c8a62" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#2c8a62" stopOpacity="0.01" />
            </linearGradient>
          </defs>

          {/* Horizontal Grid Lines + Y Labels */}
          {yTicks.map((tick) => {
            const y = padTop + plotH - (tick / maxY) * plotH;
            return (
              <g key={tick}>
                <line
                  x1={padLeft}
                  y1={y}
                  x2={width - padRight}
                  y2={y}
                  stroke="var(--border-subtle)"
                  strokeDasharray={tick === 0 ? undefined : "3 3"}
                  strokeWidth="1"
                />
                <text
                  x={padLeft - 8}
                  y={y + 3.5}
                  textAnchor="end"
                  className="fill-[var(--text-muted)] text-[10.5px]"
                >
                  {tick}
                </text>
              </g>
            );
          })}

          {/* Vertical Active Guide Line */}
          <line
            x1={activeRevenuePt.x}
            y1={padTop}
            x2={activeRevenuePt.x}
            y2={bottomY}
            stroke="var(--border-active)"
            strokeDasharray="3 3"
            strokeWidth="1.2"
          />

          {/* Series Areas & Paths */}
          {visibleSeries.revenue && (
            <>
              <path d={revenueArea} fill="url(#revGrad)" />
              <path
                d={revenueLine}
                fill="none"
                stroke="#b89652"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
            </>
          )}

          {visibleSeries.cost && (
            <path
              d={costLine}
              fill="none"
              stroke="#cbb994"
              strokeWidth="1.9"
              strokeLinecap="round"
            />
          )}

          {visibleSeries.netProfit && (
            <>
              <path d={profitArea} fill="url(#profitGrad)" />
              <path
                d={profitLine}
                fill="none"
                stroke="#2c8a62"
                strokeWidth="2.1"
                strokeLinecap="round"
              />
            </>
          )}

          {/* Active Marker Dots */}
          {visibleSeries.revenue && (
            <circle
              cx={activeRevenuePt.x}
              cy={activeRevenuePt.y}
              r="4.5"
              fill="#b89652"
              stroke="var(--bg-card)"
              strokeWidth="2"
            />
          )}
          {visibleSeries.cost && (
            <circle
              cx={activeCostPt.x}
              cy={activeCostPt.y}
              r="3.8"
              fill="#cbb994"
              stroke="var(--bg-card)"
              strokeWidth="1.8"
            />
          )}
          {visibleSeries.netProfit && (
            <circle
              cx={activeProfitPt.x}
              cy={activeProfitPt.y}
              r="4.2"
              fill="#2c8a62"
              stroke="var(--bg-card)"
              strokeWidth="2"
            />
          )}

          {/* X-Axis Labels */}
          {data.map((d, idx) => {
            const x = coords.revenue[idx]?.x ?? padLeft;
            return (
              <text
                key={`${d.labelRu}-${idx}`}
                x={x}
                y={height - 6}
                textAnchor="middle"
                className={`text-[10.5px] ${
                  idx === activeIndex
                    ? "fill-[var(--text-primary)] font-semibold"
                    : "fill-[var(--text-muted)]"
                }`}
              >
                {locale === "ru" ? d.labelRu : d.labelUz}
              </text>
            );
          })}

          {/* Invisible Hover Columns for Smooth Point Selection */}
          {data.map((_, idx) => {
            const colWidth = plotW / Math.max(1, data.length);
            const cx = coords.revenue[idx]?.x ?? padLeft;
            return (
              <rect
                key={idx}
                x={cx - colWidth / 2}
                y={padTop}
                width={colWidth}
                height={plotH + padBottom}
                fill="transparent"
                className="cursor-pointer"
                onMouseEnter={() => setHoveredIndex(idx)}
              />
            );
          })}
        </svg>
      </div>

      {/* Interactive Legend */}
      <div className="mt-2 flex flex-wrap items-center justify-center gap-5 pt-1 text-xs">
        <button
          type="button"
          onClick={() => toggleSeries("revenue")}
          className={`flex items-center gap-1.5 transition-opacity ${
            visibleSeries.revenue ? "opacity-100" : "opacity-40"
          }`}
        >
          <span className="h-2.5 w-2.5 rounded-full bg-[#b89652]" />
          <span className="font-medium text-[var(--text-secondary)]">
            {t.dashboard.chart.revenue}
          </span>
        </button>

        <button
          type="button"
          onClick={() => toggleSeries("cost")}
          className={`flex items-center gap-1.5 transition-opacity ${
            visibleSeries.cost ? "opacity-100" : "opacity-40"
          }`}
        >
          <span className="h-2.5 w-2.5 rounded-full bg-[#cbb994]" />
          <span className="font-medium text-[var(--text-secondary)]">
            {t.dashboard.chart.cost}
          </span>
        </button>

        <button
          type="button"
          onClick={() => toggleSeries("netProfit")}
          className={`flex items-center gap-1.5 transition-opacity ${
            visibleSeries.netProfit ? "opacity-100" : "opacity-40"
          }`}
        >
          <span className="h-2.5 w-2.5 rounded-full bg-[#2c8a62]" />
          <span className="font-medium text-[var(--text-secondary)]">
            {t.dashboard.chart.netProfit}
          </span>
        </button>
      </div>
    </div>
  );
}
