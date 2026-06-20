import React from "react";
import { X, Sparkles, Award, ClipboardCheck, Activity, HeartHandshake, Smile, ShieldAlert } from "lucide-react";
import { Call } from "../types";

interface DetailModalProps {
  call: Call | null;
  onClose: () => void;
}

export default function DetailModal({ call, onClose }: DetailModalProps) {
  if (!call) return null;

  return (
    <div className="fixed inset-0 bg-black/85 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto select-none">
      {/* Modal core container */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl w-full max-w-3xl shadow-2xl overflow-hidden relative max-h-[90vh] flex flex-col">
        
        {/* Header section */}
        <div className="p-5 border-b border-zinc-800 flex items-center justify-between bg-zinc-950">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center text-white">
              <Sparkles className="w-5 h-5 animate-pulse" />
            </div>
            <div className="text-left">
              <h3 className="text-base font-bold text-white font-sans">{call.name}</h3>
              <p className="text-xs text-zinc-400 mt-0.5">Личный отчет речевой ИИ-аналитики CallInsight • {call.date}</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer border-none"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content body Scrollable */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 text-left">
          {/* Section 1: KPI Key Cards (Grid of Metrics) */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            
            {/* 1. Politeness */}
            <div className="bg-zinc-950/60 border border-zinc-800 rounded-xl p-4 flex flex-col items-center justify-center text-center relative overflow-hidden">
              <Smile className="w-5 h-5 text-white mb-2" />
              <span className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider mb-1">Вежливость</span>
              <span className="text-2xl font-extrabold text-white font-mono">{call.metrics.politeness}%</span>
              <div className="w-full bg-zinc-800 h-1.5 rounded-full mt-2 overflow-hidden">
                <div className="bg-white h-full" style={{ width: `${call.metrics.politeness}%` }} />
              </div>
            </div>

            {/* 2. Script Match */}
            <div className="bg-zinc-950/60 border border-zinc-800 rounded-xl p-4 flex flex-col items-center justify-center text-center relative overflow-hidden">
              <ClipboardCheck className="w-5 h-5 text-zinc-300 mb-2" />
              <span className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider mb-1 font-sans">Compliance</span>
              <span className="text-2xl font-extrabold text-white font-mono">{call.metrics.script_match}%</span>
              <div className="w-full bg-zinc-800 h-1.5 rounded-full mt-2 overflow-hidden">
                <div className="bg-white h-full" style={{ width: `${call.metrics.script_match}%` }} />
              </div>
            </div>

            {/* 3. Silence Rate */}
            <div className="bg-zinc-950/60 border border-zinc-800 rounded-xl p-4 flex flex-col items-center justify-center text-center relative overflow-hidden">
              <Activity className="w-5 h-5 text-zinc-500 mb-2" />
              <span className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider mb-1">Паузы/Молчание</span>
              <span className="text-2xl font-extrabold text-white font-mono">{call.metrics.silence_rate}%</span>
              <div className="w-full bg-zinc-800 h-1.5 rounded-full mt-2 overflow-hidden">
                <div className="bg-zinc-650 h-full" style={{ width: `${call.metrics.silence_rate}%` }} />
              </div>
            </div>

            {/* 4. Speech Pacing */}
            <div className="bg-zinc-950/60 border border-zinc-800 rounded-xl p-4 flex flex-col items-center justify-center text-center relative overflow-hidden">
              <HeartHandshake className="w-5 h-5 text-white mb-2" />
              <span className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider mb-1">Темп речи</span>
              <span className="text-xs font-bold text-white truncate max-w-[130px] font-sans pt-1">{call.metrics.speech_pacing}</span>
              <span className="text-[9px] text-zinc-100 mt-2 bg-zinc-800 px-2 py-0.5 rounded-full font-semibold border border-zinc-700">Речевой ритм</span>
            </div>

          </div>

          {/* Section 2: AI Summarized Bullet report & Key topics */}
          <div className="bg-zinc-950/40 border border-zinc-800/80 rounded-xl p-5 space-y-4 text-left">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5 font-mono">
              <Award className="w-4.5 h-4.5 text-white" />
              Ключевой аналитический вывод
            </h4>
            <p className="text-xs text-zinc-300 leading-relaxed font-sans font-medium">
              <strong>Резюме диалога:</strong> {call.summary}
            </p>
            {call.key_topics && (
              <p className="text-xs text-zinc-350 leading-relaxed border-t border-zinc-805 pt-3 font-sans font-medium">
                <strong>Договоренности ИИ:</strong> {call.key_topics}
              </p>
            )}
          </div>

          {/* Section 3: Sentiment & Checklist split */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-left">
            {/* Tone of operator satisfaction */}
            <div className="bg-zinc-950/50 border border-zinc-800 rounded-xl p-4.5">
              <h5 className="text-xs font-bold text-white uppercase tracking-wider mb-3 flex items-center gap-1.5 font-mono">
                <Smile className="w-4 h-4 text-white" />
                Оценка лояльности (Sentiment)
              </h5>
              
              <div className="space-y-3.5">
                <div>
                  <div className="flex justify-between text-[11px] text-zinc-400 mb-1 font-semibold">
                    <span>Позитивный настрой</span>
                    <span className="text-white font-mono">82%</span>
                  </div>
                  <div className="w-full bg-zinc-900 h-1.5 rounded-full overflow-hidden">
                    <div className="bg-white h-full" style={{ width: "82%" }} />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-[11px] text-zinc-400 mb-1 font-semibold">
                    <span>Нейтрально/-сдержанный</span>
                    <span className="text-white font-mono">15%</span>
                  </div>
                  <div className="w-full bg-zinc-900 h-1.5 rounded-full overflow-hidden">
                    <div className="bg-zinc-500 h-full" style={{ width: "15%" }} />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-[11px] text-zinc-400 mb-1 font-semibold">
                    <span>Уровень возражений/негатива</span>
                    <span className="text-white font-mono">3%</span>
                  </div>
                  <div className="w-full bg-zinc-900 h-1.5 rounded-full overflow-hidden">
                    <div className="bg-zinc-800 h-full" style={{ width: "3%" }} />
                  </div>
                </div>
              </div>
            </div>

            {/* Checklist achievements */}
            <div className="bg-zinc-950/50 border border-zinc-800 rounded-xl p-4.5">
              <h5 className="text-xs font-bold text-white uppercase tracking-wider mb-3 flex items-center gap-1.5 font-mono">
                <ShieldAlert className="w-4 h-4 text-zinc-300" />
                Контроль стандартов продаж
              </h5>
              <div className="space-y-2 text-[11px] text-zinc-300 font-medium">
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center text-white text-[10px] font-bold">✓</div>
                  <span>Приветствие по корпоративному стандарту</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center text-white text-[10px] font-bold">✓</div>
                  <span>Полный аудит потребностей клиента</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center text-white text-[10px] font-bold">✓</div>
                  <span>Консультация с фокусом на пользу</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded-full bg-zinc-900 border border-zinc-850 flex items-center justify-center text-zinc-500 text-[10px] font-bold">✗</div>
                  <span>Отработка альтернатив/апсейл продаж</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-zinc-800 bg-zinc-950 text-right flex items-center justify-between">
          <span className="text-[10px] text-zinc-550 font-mono">ID отчета: {call.id}</span>
          <button 
            onClick={onClose}
            className="px-5 py-2.5 bg-white hover:bg-zinc-200 text-black text-xs font-bold rounded-lg transition-colors cursor-pointer border-none shadow-none"
          >
            Закрыть
          </button>
        </div>
      </div>
    </div>
  );
}
