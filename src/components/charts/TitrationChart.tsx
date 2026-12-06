import React from 'react';
import { IndicatorSpec, TitrationPoint } from '../../chemistry/types';
import { usePhTheme } from '../../context/PhThemeContext';

interface TitrationChartProps {
  fullCurve: TitrationPoint[];
  dispensedVolumeMl: number;
  currentPoint: TitrationPoint;
  equivalenceVolumeMl: number;
  equivalencePh: number;
  indicator: IndicatorSpec;
  isChallengeHidden: boolean; // hides preview curve & equivalence marker until solved
}

export const TitrationChart: React.FC<TitrationChartProps> = ({
  fullCurve,
  dispensedVolumeMl,
  currentPoint,
  equivalenceVolumeMl,
  equivalencePh,
  indicator,
  isChallengeHidden,
}) => {
  const { accentColor, accentSoft } = usePhTheme();
  const width = 620;
  const height = 310;
  const padLeft = 46;
  const padRight = 22;
  const padTop = 20;
  const padBottom = 38;

  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const xScale = (vol: number) => padLeft + (Math.min(50, Math.max(0, vol)) / 50) * plotW;
  const yScale = (ph: number) => padTop + (1 - Math.min(14, Math.max(0, ph)) / 14) * plotH;

  // Build full reference SVG path
  const fullPathD = fullCurve
    .map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${xScale(pt.volumeMl).toFixed(1)} ${yScale(pt.pH).toFixed(1)}`)
    .join(' ');

  // Build live dispensed path up to current volume
  const livePoints = fullCurve.filter((pt) => pt.volumeMl <= dispensedVolumeMl + 1e-4);
  if (
    livePoints.length === 0 ||
    Math.abs(livePoints[livePoints.length - 1].volumeMl - dispensedVolumeMl) > 0.02
  ) {
    livePoints.push(currentPoint);
  }
  const livePathD = livePoints
    .map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${xScale(pt.volumeMl).toFixed(1)} ${yScale(pt.pH).toFixed(1)}`)
    .join(' ');

  // Indicator transition band
  const bandTopY = yScale(indicator.highPh);
  const bandBottomY = yScale(indicator.lowPh);
  const bandHeight = Math.max(4, bandBottomY - bandTopY);

  const showEquivalenceMarker =
    !isChallengeHidden && dispensedVolumeMl >= equivalenceVolumeMl - 0.05;

  const eqX = xScale(equivalenceVolumeMl);
  const eqY = yScale(equivalencePh);
  const curX = xScale(currentPoint.volumeMl);
  const curY = yScale(currentPoint.pH);

  const yTicks = [0, 2, 4, 6, 7, 8, 10, 12, 14];
  const xTicks = [0, 10, 20, 25, 30, 40, 50];

  return (
    <div className="w-full bg-white rounded-xl border border-[#E2DFD5] p-3 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-1.5 mb-1.5 px-1">
        <span className="text-xs font-semibold text-[#1C1917] leading-snug">
          กราฟการไทเทรต (pH เทียบกับปริมาตรไทแทรนต์)
        </span>
        <span
          className={`shrink-0 whitespace-nowrap text-[11px] font-mono font-semibold px-2 py-0.5 rounded border transition-colors duration-500 ${
            isChallengeHidden ? 'bg-[#ECEAE2] text-[#57534E] border-[#D6D2C4]' : ''
          }`}
          style={
            isChallengeHidden
              ? undefined
              : {
                  color: accentColor,
                  backgroundColor: accentSoft,
                  borderColor: accentColor,
                }
          }
        >
          V = {currentPoint.volumeMl.toFixed(1)} mL · pH ={' '}
          {isChallengeHidden ? '??.??' : currentPoint.pH.toFixed(2)}
        </span>
      </div>

      <div className="relative">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto overflow-visible select-none"
          role="img"
          aria-label="กราฟการไทเทรตกรด-เบส"
        >
        <defs>
          <linearGradient id={`indBand-${indicator.id}`} x1="0" y1="1" x2="0" y2="0">
            <stop offset="0%" stopColor={indicator.lowColorHex} stopOpacity="0.22" />
            <stop offset="100%" stopColor={indicator.highColorHex} stopOpacity="0.24" />
          </linearGradient>
        </defs>

        {/* Plot background */}
        <rect
          x={padLeft}
          y={padTop}
          width={plotW}
          height={plotH}
          fill="#F8F7F2"
          stroke="#D6D2C4"
          strokeWidth={1}
          rx={4}
        />

        {/* Indicator pH transition band */}
        <rect
          x={padLeft}
          y={bandTopY}
          width={plotW}
          height={bandHeight}
          fill={`url(#indBand-${indicator.id})`}
        />
        <line
          x1={padLeft}
          y1={bandTopY}
          x2={padLeft + plotW}
          y2={bandTopY}
          stroke={indicator.highColorHex}
          strokeWidth={1}
          strokeDasharray="3 3"
          opacity={0.7}
        />
        <line
          x1={padLeft}
          y1={bandBottomY}
          x2={padLeft + plotW}
          y2={bandBottomY}
          stroke={indicator.lowColorHex}
          strokeWidth={1}
          strokeDasharray="3 3"
          opacity={0.7}
        />
        <text
          x={padLeft + plotW - 6}
          y={bandTopY + Math.min(13, bandHeight / 2 + 4)}
          textAnchor="end"
          fontSize="10"
          fill="#334155"
          fontWeight="600"
        >
          ช่วงเปลี่ยนสี {indicator.thaiName} ({indicator.lowPh}–{indicator.highPh})
        </text>

        {/* Grid lines & Y-axis labels */}
        {yTicks.map((phVal) => {
          const y = yScale(phVal);
          const isNeutral = phVal === 7;
          return (
            <g key={`y-${phVal}`}>
              <line
                x1={padLeft}
                y1={y}
                x2={padLeft + plotW}
                y2={y}
                stroke={isNeutral ? '#10B981' : '#E2E8F0'}
                strokeWidth={isNeutral ? 1.2 : 0.8}
                strokeDasharray={isNeutral ? '4 3' : undefined}
              />
              <text
                x={padLeft - 8}
                y={y + 3.5}
                textAnchor="end"
                fontSize="10.5"
                fontFamily="JetBrains Mono, monospace"
                fill={isNeutral ? '#059669' : '#64748B'}
                fontWeight={isNeutral ? '700' : '500'}
              >
                {phVal}
              </text>
            </g>
          );
        })}

        {/* Grid lines & X-axis labels */}
        {xTicks.map((vVal) => {
          const x = xScale(vVal);
          return (
            <g key={`x-${vVal}`}>
              <line
                x1={x}
                y1={padTop}
                x2={x}
                y2={padTop + plotH}
                stroke="#E2E8F0"
                strokeWidth={0.8}
              />
              <text
                x={x}
                y={padTop + plotH + 15}
                textAnchor="middle"
                fontSize="10.5"
                fontFamily="JetBrains Mono, monospace"
                fill="#64748B"
              >
                {vVal}
              </text>
            </g>
          );
        })}

        {/* Axis Titles */}
        <text
          x={padLeft + plotW / 2}
          y={height - 5}
          textAnchor="middle"
          fontSize="11"
          fill="#334155"
          fontWeight="600"
        >
          ปริมาตรสารละลายมาตรฐานจากบิวเรตต์ (mL)
        </text>
        <text
          x={13}
          y={padTop + plotH / 2}
          textAnchor="middle"
          fontSize="11"
          fill="#334155"
          fontWeight="600"
          transform={`rotate(-90, 13, ${padTop + plotH / 2})`}
        >
          ค่า pH
        </text>

        {/* Ghost full theoretical curve (only in standard learning mode) */}
        {!isChallengeHidden && (
          <path
            d={fullPathD}
            fill="none"
            stroke="#CBD5E1"
            strokeWidth={1.8}
            strokeDasharray="4 4"
          />
        )}

        {/* Active plotted titration curve */}
        {!isChallengeHidden && (
          <path
            d={livePathD}
            fill="none"
            stroke={accentColor}
            strokeWidth={2.8}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {/* Equivalence Point Crosshair & Badge */}
        {showEquivalenceMarker && (
          <g>
            <line
              x1={eqX}
              y1={eqY}
              x2={eqX}
              y2={padTop + plotH}
              stroke="#EF4444"
              strokeWidth={1.2}
              strokeDasharray="3 3"
            />
            <circle cx={eqX} cy={eqY} r={5} fill="#EF4444" stroke="#FFFFFF" strokeWidth={1.8} />
            <rect
              x={Math.min(padLeft + plotW - 148, Math.max(padLeft + 4, eqX + 8))}
              y={Math.max(padTop + 4, eqY - 14)}
              width={142}
              height={22}
              rx={5}
              fill="#FEF2F2"
              stroke="#FCA5A5"
              strokeWidth={1}
            />
            <text
              x={Math.min(padLeft + plotW - 77, Math.max(padLeft + 75, eqX + 79))}
              y={Math.max(padTop + 18, eqY + 0.5)}
              textAnchor="middle"
              fontSize="10"
              fill="#B91C1C"
              fontWeight="700"
            >
              จุดสมมูล ({equivalenceVolumeMl.toFixed(1)} mL, pH {equivalencePh.toFixed(2)})
            </text>
          </g>
        )}

        {/* Current Live Point Dot */}
        {!isChallengeHidden && (
          <>
            <circle cx={curX} cy={curY} r={8} fill={accentColor} opacity={0.2} />
            <circle cx={curX} cy={curY} r={4.8} fill={accentColor} stroke="#FFFFFF" strokeWidth={2} />
          </>
        )}
      </svg>

        {isChallengeHidden && (
          <div
            className="absolute flex items-center justify-center pointer-events-none px-3"
            style={{
              left: `${(padLeft / width) * 100}%`,
              right: `${(padRight / width) * 100}%`,
              top: `${(padTop / height) * 100}%`,
              bottom: `${(padBottom / height) * 100}%`,
            }}
          >
            <div className="bg-white/95 backdrop-blur-sm border border-[#D6D2C4] rounded-xl px-3.5 py-2.5 shadow-sm text-center max-w-[92%]">
              <p className="text-[11px] sm:text-xs font-medium text-[#57534E] leading-relaxed">
                โหมดท้าทาย: ซ่อนกราฟ pH ชั่วคราว — สังเกตสีในขวดรูปชมพู่ 3 มิติเพื่อหาจุดยุติ
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
