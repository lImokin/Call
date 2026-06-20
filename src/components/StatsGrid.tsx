import React from "react";
import { Phone, CheckCircle2, Clock, Star } from "lucide-react";

export default function StatsGrid({ totalCallsCount = 1482, processedCallsCount = 1356, processedMinutesCount = 2543, averageRating = 4.6 }) {
  // Sparkline data
  const purpleSpark = [20, 24, 18, 30, 22, 38, 45];
  const blueSpark = [40, 28, 35, 20, 38, 42, 50];
  const greenSpark = [15, 30, 25, 42, 30, 39, 48];

  const getSvgPath = (points: number[]) => {
    const width = 100;
    const height = 30;
    const maxVal = Math.max(...points);
    const minVal = Math.min(...points);
    const range = maxVal - minVal || 1;
    
    return points.map((p, index) => {
      const x = (index / (points.length - 1)) * width;
      const y = height - ((p - minVal) / range) * (height - 6) - 3;
      return `${index === 0 ? "M" : "L"} ${x} ${y}`;
    }).join(" ");
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
      {/* 1. Всего звонков */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 flex flex-col justify-between hover:border-zinc-700 transition-all duration-150 relative overflow-hidden group">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-lg bg-zinc-800 border border-zinc-700 flex items-center justify-center text-white">
              <Phone className="w-5 h-5" />
            </div>
            <span className="text-xs text-zinc-300 font-semibold font-sans">Всего звонков</span>
          </div>
        </div>
        <div className="flex items-end justify-between">
          <div className="flex flex-col">
            <span className="text-2xl font-bold text-white font-sans tracking-tight">
              {totalCallsCount.toLocaleString()}
            </span>
            <span className="text-[11px] text-zinc-400 mt-1 font-semibold flex items-center gap-1">
              +12 за неделю
            </span>
          </div>
          {/* Sparkline Container */}
          <div className="w-24 h-10 select-none">
            <svg viewBox="0 0 100 30" className="w-full h-full overflow-visible">
              <defs>
                <linearGradient id="grad-purple" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#ffffff" stopOpacity="0.15" />
                  <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path
                d={`${getSvgPath(purpleSpark)} L 100 30 L 0 30 Z`}
                fill="url(#grad-purple)"
              />
              <path
                d={getSvgPath(purpleSpark)}
                fill="none"
                stroke="#ffffff"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </div>
      </div>

      {/* 2. Обработано звонков */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 flex flex-col justify-between hover:border-zinc-700 transition-all duration-150 relative overflow-hidden group">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-lg bg-zinc-800 border border-zinc-700 flex items-center justify-center text-white">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <span className="text-xs text-zinc-300 font-semibold font-sans">Обработано звонков</span>
          </div>
        </div>
        <div className="flex items-end justify-between">
          <div className="flex flex-col">
            <span className="text-2xl font-bold text-white font-sans tracking-tight">
              {processedCallsCount.toLocaleString()}
            </span>
            <span className="text-[11px] text-zinc-400 mt-1 font-semibold">
              {( (processedCallsCount / totalCallsCount) * 100 ).toFixed(1)}% от всех
            </span>
          </div>
          {/* Sparkline */}
          <div className="w-24 h-10 select-none">
            <svg viewBox="0 0 100 30" className="w-full h-full overflow-visible">
              <defs>
                <linearGradient id="grad-blue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#d4d4d8" stopOpacity="0.15" />
                  <stop offset="100%" stopColor="#d4d4d8" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path
                d={`${getSvgPath(blueSpark)} L 100 30 L 0 30 Z`}
                fill="url(#grad-blue)"
              />
              <path
                d={getSvgPath(blueSpark)}
                fill="none"
                stroke="#d4d4d8"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </div>
      </div>

      {/* 3. Обработано минут */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 flex flex-col justify-between hover:border-zinc-700 transition-all duration-150 relative overflow-hidden group">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-lg bg-zinc-800 border border-zinc-700 flex items-center justify-center text-white">
              <Clock className="w-5 h-5" />
            </div>
            <span className="text-xs text-zinc-300 font-semibold font-sans">Обработано минут</span>
          </div>
        </div>
        <div className="flex items-end justify-between">
          <div className="flex flex-col">
            <span className="text-2xl font-bold text-white font-sans tracking-tight">
              {processedMinutesCount.toLocaleString()}
            </span>
            <span className="text-[11px] text-zinc-400 mt-1 font-semibold">
              +320 за неделю
            </span>
          </div>
          {/* Sparkline */}
          <div className="w-24 h-10 select-none">
            <svg viewBox="0 0 100 30" className="w-full h-full overflow-visible">
              <defs>
                <linearGradient id="grad-green" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#a1a1aa" stopOpacity="0.15" />
                  <stop offset="10%" stopColor="#a1a1aa" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path
                d={`${getSvgPath(greenSpark)} L 100 30 L 0 30 Z`}
                fill="url(#grad-green)"
              />
              <path
                d={getSvgPath(greenSpark)}
                fill="none"
                stroke="#a1a1aa"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </div>
      </div>

      {/* 4. Средняя оценка */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 flex flex-col justify-between hover:border-zinc-700 transition-all duration-150 relative overflow-hidden group">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-lg bg-zinc-800 border border-zinc-700 flex items-center justify-center text-white">
              <Star className="w-5 h-5 fill-white/10" />
            </div>
            <span className="text-xs text-zinc-300 font-semibold font-sans">Средняя оценка</span>
          </div>
        </div>
        <div className="flex items-end justify-between">
          <div className="flex flex-col">
            <span className="text-2xl font-bold text-white font-sans tracking-tight">
              {averageRating.toFixed(1)} <span className="text-sm text-zinc-500 font-normal">/ 5</span>
            </span>
            <span className="text-[11px] text-zinc-400 mt-1 font-semibold">
              На основе 320 оценок
            </span>
          </div>
          {/* Gold bars histogram visualization */}
          <div className="flex items-end gap-1 mb-1">
            {[4, 6, 8, 5, 9, 7, 10, 8, 6, 9].map((val, idx) => {
              const isFirstBars = idx < 8;
              return (
                <div
                  key={idx}
                  className={`w-1 rounded-sm transition-all duration-150 ${
                    isFirstBars ? "bg-white h-3.5" : "bg-zinc-700 h-2"
                  }`}
                  style={{ height: `${val * 2.5}px` }}
                />
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
