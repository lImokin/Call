import React, { useState } from "react";
import { TrendingUp, ChevronDown } from "lucide-react";

export default function StatsCharts() {
  const [activeTab, setActiveTab] = useState("7days");
  const [hoveredPointIdx, setHoveredPointIdx] = useState<number | null>(null);
  const [hoveredSegmentIdx, setHoveredSegmentIdx] = useState<number | null>(null);

  // Line chart data points (calls per day)
  const daysData = [
    { label: "Пн", count: 12 },
    { label: "Вт", count: 18 },
    { label: "Ср", count: 15 },
    { label: "Чт", count: 28 },
    { label: "Пт", count: 22 },
    { label: "Сб", count: 10 },
    { label: "Вс", count: 19 }
  ];

  // Donut chart segments
  const statuses = [
    { label: "Проанализировано", percentage: 68, count: 84, color: "#ffffff" },
    { label: "Обрабатывается", percentage: 20, count: 25, color: "#a1a1aa" },
    { label: "Ошибка", percentage: 5, count: 6, color: "#3f3f46" },
    { label: "В очереди", percentage: 7, count: 9, color: "#71717a" }
  ];

  // Render variables for Line-chart SVG
  const width = 360;
  const height = 140;
  const paddingX = 30;
  const paddingY = 20;

  const maxVal = Math.max(...daysData.map(d => d.count)) + 5;
  const minVal = 0;
  const range = maxVal - minVal;

  const points = daysData.map((d, idx) => {
    const x = paddingX + (idx / (daysData.length - 1)) * (width - 2 * paddingX);
    const y = height - paddingY - ((d.count - minVal) / range) * (height - 2 * paddingY);
    return { x, y, label: d.label, count: d.count };
  });

  // Curved line generator
  const curvedLinePath = () => {
    let path = `M ${points[0].x} ${points[0].y}`;
    for (let i = 0; i < points.length - 1; i++) {
      const p0 = points[i];
      const p1 = points[i + 1];
      const cpX1 = p0.x + (p1.x - p0.x) / 2;
      const cpY1 = p0.y;
      const cpX2 = p0.x + (p1.x - p0.x) / 2;
      const cpY2 = p1.y;
      path += ` C ${cpX1} ${cpY1}, ${cpX2} ${cpY2}, ${p1.x} ${p1.y}`;
    }
    return path;
  };

  // Sparkline filled path generator
  const filledAreaPath = () => {
    const linePath = curvedLinePath();
    return `${linePath} L ${points[points.length - 1].x} ${height - paddingY} L ${points[0].x} ${height - paddingY} Z`;
  };

  // Donut render metrics
  const donutRadius = 40;
  const donutStrokeWidth = 14;
  const donutCircumference = 2 * Math.PI * donutRadius;
  
  let accumulatedPercentage = 0;

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 shadow-lg mt-6 select-none flex flex-col h-[320px] justify-between text-left">
      {/* Header section with Dropdown toggle */}
      <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
        <h3 className="text-sm font-bold text-white tracking-wide">Динамика обработки и архив</h3>
        <div className="relative">
          <button className="text-xs text-zinc-400 bg-zinc-950 border border-zinc-800 hover:text-white rounded-lg px-3 py-1.5 flex items-center gap-1.5 cursor-pointer">
            Последние 7 дней
            <ChevronDown className="w-3.5 h-3.5 text-zinc-500" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 flex-1 items-center mt-3">
        {/* Left section: Curved line chart */}
        <div className="lg:col-span-7 flex flex-col justify-between h-full">
          {/* Statistics summary */}
          <div className="flex items-baseline gap-2 mb-1">
            <div className="text-xs text-zinc-400 font-sans font-semibold">Новые звонки в системе:</div>
            <div className="text-xl font-bold text-white font-sans">124 шт</div>
            <div className="text-xs font-bold text-zinc-300 flex items-center gap-0.5 bg-zinc-850 px-1.5 py-0.5 rounded">
              <TrendingUp className="w-3 h-3" />
              +18.2%
            </div>
          </div>

          {/* SVG line-graph block */}
          <div className="relative flex-1 flex items-center">
            <svg 
              viewBox={`0 0 ${width} ${height}`} 
              className="w-full h-full overflow-visible"
              onMouseLeave={() => setHoveredPointIdx(null)}
            >
              <defs>
                <linearGradient id="chart-fill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#ffffff" stopOpacity="0.15" />
                  <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
                </linearGradient>
              </defs>

              {/* Gridlines */}
              {[0, 0.5, 1].map((ratio, idx) => {
                const y = paddingY + ratio * (height - 2 * paddingY);
                return (
                  <line 
                    key={idx}
                    x1={paddingX}
                    y1={y}
                    x2={width - paddingX}
                    y2={y}
                    stroke="#27272a"
                    strokeWidth="1"
                    strokeDasharray="4 4"
                  />
                );
              })}

              {/* Shaded Area underneath */}
              <path 
                d={filledAreaPath()} 
                fill="url(#chart-fill)" 
              />

              {/* Pure curved line */}
              <path 
                d={curvedLinePath()} 
                fill="none" 
                stroke="#ffffff" 
                strokeWidth="2.5"
                strokeLinecap="round"
              />

              {/* Dots / Interactions */}
              {points.map((p, idx) => (
                <g key={idx}>
                  <circle 
                    cx={p.x} 
                    cy={p.y} 
                    r="4.5" 
                    fill="#09090b" 
                    stroke="#ffffff" 
                    strokeWidth="2" 
                    className="cursor-pointer transition-all duration-150"
                    onMouseEnter={() => setHoveredPointIdx(idx)}
                  />
                  {/* Invisible larger hover zone */}
                  <circle 
                    cx={p.x} 
                    cy={p.y} 
                    r="12" 
                    fill="transparent" 
                    className="cursor-pointer"
                    onMouseEnter={() => setHoveredPointIdx(idx)}
                  />
                  
                  {/* X Axis indicators */}
                  <text 
                    x={p.x} 
                    y={height - 2} 
                    textAnchor="middle" 
                    fill="#a1a1aa" 
                    className="text-[10px] font-mono font-bold"
                  >
                    {p.label}
                  </text>
                </g>
              ))}

              {/* Hover tooltip item overlay inside SVG */}
              {hoveredPointIdx !== null && (
                <g>
                  {/* Tooltip background card */}
                  <rect 
                    x={points[hoveredPointIdx].x - 30} 
                    y={points[hoveredPointIdx].y - 32} 
                    width="60" 
                    height="20" 
                    rx="4" 
                    fill="#18181b" 
                    stroke="#3f3f46" 
                    strokeWidth="1"
                  />
                  <text 
                    x={points[hoveredPointIdx].x} 
                    y={points[hoveredPointIdx].y - 18} 
                    textAnchor="middle" 
                    fill="#ffffff" 
                    className="text-[10px] font-bold font-mono"
                  >
                    {points[hoveredPointIdx].count} зв.
                  </text>
                </g>
              )}
            </svg>
          </div>
        </div>

        {/* Right section: Donut charts of statuses */}
        <div className="lg:col-span-5 flex items-center justify-between h-full bg-zinc-950/40 p-3.5 rounded-xl border border-zinc-800">
          {/* Donut graphic */}
          <div className="relative w-24 h-24 flex items-center justify-center">
            <svg 
              viewBox="0 0 100 100" 
              className="w-full h-full transform -rotate-90 select-none overflow-visible"
              onMouseLeave={() => setHoveredSegmentIdx(null)}
            >
              {statuses.map((status, idx) => {
                const strokeDashoffset = donutCircumference - (status.percentage / 100) * donutCircumference;
                const strokeRotation = (accumulatedPercentage / 100) * donutCircumference;
                
                accumulatedPercentage += status.percentage;

                const isHovered = hoveredSegmentIdx === idx;

                return (
                  <circle
                    key={idx}
                    cx="50"
                    cy="50"
                    r={donutRadius}
                    fill="transparent"
                    stroke={status.color}
                    strokeWidth={isHovered ? donutStrokeWidth + 2 : donutStrokeWidth}
                    strokeDasharray={donutCircumference}
                    strokeDashoffset={strokeDashoffset}
                    style={{
                      strokeDashoffset,
                      transform: `rotate(${(strokeRotation / donutCircumference) * 360}deg)`,
                      transformOrigin: "50% 50%",
                      transition: "all 0.15s ease"
                    }}
                    className="cursor-pointer"
                    onMouseEnter={() => setHoveredSegmentIdx(idx)}
                  />
                );
              })}
            </svg>

            {/* Micro display in Center gap */}
            <div className="absolute flex flex-col items-center text-center">
              <span className="text-[9px] text-zinc-500 font-bold uppercase tracking-wider">Всего</span>
              <span className="text-base font-bold text-white font-mono">124</span>
            </div>
          </div>

          {/* Simple Legend lists */}
          <div className="flex flex-col space-y-1 flex-1 pl-4">
            <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-1">
              Статусы
            </span>
            {statuses.map((item, idx) => {
              const isHovered = hoveredSegmentIdx === idx;
              return (
                <div 
                  key={idx} 
                  className={`flex items-center justify-between text-xs py-0.5 px-1 rounded transition-colors duration-150 ${
                    isHovered ? "bg-zinc-800 text-white" : "text-zinc-300"
                  }`}
                  onMouseEnter={() => setHoveredSegmentIdx(idx)}
                  onMouseLeave={() => setHoveredSegmentIdx(null)}
                >
                  <div className="flex items-center gap-1.5 truncate max-w-[100px]">
                    <div 
                      className="w-2.5 h-2.5 rounded-full flex-shrink-0" 
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="truncate text-[11px] font-semibold">{item.label}</span>
                  </div>
                  <span className="font-mono text-[11px] font-bold text-zinc-400 ml-1">
                    {item.percentage}%
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
