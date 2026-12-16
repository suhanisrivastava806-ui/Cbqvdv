import React, { useMemo, useState } from 'react';
import { TempUnit, ThermalSample } from '../types/optimizer';
import { formatTemp } from '../hooks/useOptimizerStore';

interface ThermalChartProps {
  samples: ThermalSample[];
  tempUnit: TempUnit;
  thermalCeilingC: number;
  height?: number;
}

export const ThermalChart: React.FC<ThermalChartProps> = ({
  samples,
  tempUnit,
  thermalCeilingC,
  height = 220,
}) => {
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);

  const width = 680;
  const padLeft = 44;
  const padRight = 16;
  const padTop = 18;
  const padBottom = 28;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const minC = 26;
  const maxC = 50;

  const { socPath, socArea, batteryPath, xCoords, yScale } = useMemo(() => {
    const scaleY = (c: number) => {
      const clamped = Math.max(minC, Math.min(maxC, c));
      return padTop + plotH - ((clamped - minC) / (maxC - minC)) * plotH;
    };

    const coords = samples.map((_, idx) => {
      if (samples.length <= 1) return padLeft;
      return padLeft + (idx / (samples.length - 1)) * plotW;
    });

    const buildLine = (values: number[]) =>
      values
        .map((v, i) => `${i === 0 ? 'M' : 'L'} ${coords[i].toFixed(1)} ${scaleY(v).toFixed(1)}`)
        .join(' ');

    const socLine = buildLine(samples.map((s) => s.socTempC));
    const batLine = buildLine(samples.map((s) => s.batteryTempC));
    const area =
      samples.length > 0
        ? `${socLine} L ${coords[coords.length - 1].toFixed(1)} ${(padTop + plotH).toFixed(1)} L ${coords[0].toFixed(1)} ${(padTop + plotH).toFixed(1)} Z`
        : '';

    return {
      socPath: socLine,
      socArea: area,
      batteryPath: batLine,
      xCoords: coords,
      yScale: scaleY,
    };
  }, [samples, plotW, plotH]);

  const activeIndex = hoverIndex !== null ? hoverIndex : samples.length - 1;
  const activeSample = samples[activeIndex] ?? samples[samples.length - 1];

  const yTicks = [30, 36, 42, 48];
  const ceilingY = yScale(thermalCeilingC);

  return (
    <div className="w-full">
      {/* Interactive Legend / Hover Readout */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-3 text-xs">
        <div className="flex items-center gap-4 text-slate-600 dark:text-slate-300">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-0.5 bg-blue-600 dark:bg-blue-400 inline-block rounded-full" />
            <span>SoC Package</span>
            <strong className="font-mono tabular-nums text-slate-900 dark:text-white">
              {formatTemp(activeSample.socTempC, tempUnit)}
            </strong>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-0.5 bg-emerald-600 dark:bg-emerald-400 inline-block rounded-full" />
            <span>Battery Cell</span>
            <strong className="font-mono tabular-nums text-slate-900 dark:text-white">
              {formatTemp(activeSample.batteryTempC, tempUnit)}
            </strong>
          </span>
        </div>
        <div className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
          {activeSample.label} · {activeSample.powerDrawW.toFixed(2)} W
        </div>
      </div>

      {/* SVG Telemetry Plot */}
      <div className="relative w-full overflow-hidden">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto select-none"
          role="img"
          aria-label="Real-time device temperature telemetry chart"
          onMouseLeave={() => setHoverIndex(null)}
        >
          <defs>
            <linearGradient id="socFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#2563EB" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#2563EB" stopOpacity="0.01" />
            </linearGradient>
          </defs>

          {/* Y-Axis Gridlines */}
          {yTicks.map((tickC) => {
            const y = yScale(tickC);
            return (
              <g key={tickC}>
                <line
                  x1={padLeft}
                  y1={y}
                  x2={width - padRight}
                  y2={y}
                  className="stroke-slate-200 dark:stroke-slate-800"
                  strokeWidth="1"
                />
                <text
                  x={padLeft - 8}
                  y={y + 4}
                  textAnchor="end"
                  className="fill-slate-400 dark:fill-slate-500 text-[10px] font-mono tabular-nums"
                >
                  {tempUnit === 'F' ? `${Math.round((tickC * 9) / 5 + 32)}°` : `${tickC}°`}
                </text>
              </g>
            );
          })}

          {/* Profile Thermal Ceiling Line */}
          <line
            x1={padLeft}
            y1={ceilingY}
            x2={width - padRight}
            y2={ceilingY}
            className="stroke-amber-500/70"
            strokeWidth="1"
            strokeDasharray="4 4"
          />
          <text
            x={width - padRight}
            y={ceilingY - 5}
            textAnchor="end"
            className="fill-amber-600 dark:fill-amber-400 text-[10px] font-mono tabular-nums"
          >
            Ceiling {formatTemp(thermalCeilingC, tempUnit)}
          </text>

          {/* SoC Area & Lines */}
          {socArea && <path d={socArea} fill="url(#socFill)" />}
          {batteryPath && (
            <path
              d={batteryPath}
              fill="none"
              className="stroke-emerald-600 dark:stroke-emerald-400"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}
          {socPath && (
            <path
              d={socPath}
              fill="none"
              className="stroke-blue-600 dark:stroke-blue-400"
              strokeWidth="2.25"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}

          {/* Hover Crosshair & Points */}
          {activeSample && xCoords[activeIndex] !== undefined && (
            <g>
              <line
                x1={xCoords[activeIndex]}
                y1={padTop}
                x2={xCoords[activeIndex]}
                y2={padTop + plotH}
                className="stroke-slate-300 dark:stroke-slate-700"
                strokeWidth="1"
              />
              <circle
                cx={xCoords[activeIndex]}
                cy={yScale(activeSample.socTempC)}
                r="4"
                className="fill-blue-600 dark:fill-blue-400 stroke-white dark:stroke-[#121824]"
                strokeWidth="2"
              />
              <circle
                cx={xCoords[activeIndex]}
                cy={yScale(activeSample.batteryTempC)}
                r="3.5"
                className="fill-emerald-600 dark:fill-emerald-400 stroke-white dark:stroke-[#121824]"
                strokeWidth="2"
              />
            </g>
          )}

          {/* X-Axis Timestamp Labels */}
          {[0, Math.floor(samples.length / 2), samples.length - 1].map((idx) => {
            const s = samples[idx];
            if (!s || xCoords[idx] === undefined) return null;
            return (
              <text
                key={idx}
                x={xCoords[idx]}
                y={height - 6}
                textAnchor={idx === 0 ? 'start' : idx === samples.length - 1 ? 'end' : 'middle'}
                className="fill-slate-400 dark:fill-slate-500 text-[10px] font-mono tabular-nums"
              >
                {s.label}
              </text>
            );
          })}

          {/* Invisible Interactive Hit Columns */}
          {samples.map((_, idx) => {
            const colW = plotW / Math.max(1, samples.length);
            const x = xCoords[idx] - colW / 2;
            return (
              <rect
                key={idx}
                x={Math.max(padLeft, x)}
                y={padTop}
                width={colW}
                height={plotH}
                fill="transparent"
                onMouseEnter={() => setHoverIndex(idx)}
                onTouchStart={() => setHoverIndex(idx)}
              />
            );
          })}
        </svg>
      </div>
    </div>
  );
};
