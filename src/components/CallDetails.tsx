import React, { useState, useEffect } from "react";
import { 
  Play, 
  Pause, 
  Volume2, 
  VolumeX, 
  Sparkles, 
  Copy, 
  CheckSquare, 
  Square,
  ChevronDown,
  ChevronUp,
  MessageSquare,
  Clock,
  ExternalLink
} from "lucide-react";
import { Call } from "../types";

interface CallDetailsProps {
  call: Call | null;
  onViewDetailedMetrics: (call: Call) => void;
}

export default function CallDetails({ call, onViewDetailedMetrics }: CallDetailsProps) {
  const [activeTab, setActiveTab] = useState<"transcript" | "summary">("transcript");
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [showFullTranscript, setShowFullTranscript] = useState(false);
  const [checkedActions, setCheckedActions] = useState<Record<string, boolean>>({});
  const [copied, setCopied] = useState(false);

  // Parse total duration in seconds
  const parseDuration = (dur: string): number => {
    const parts = dur.split(":");
    if (parts.length === 2) {
      return parseInt(parts[0], 10) * 60 + parseInt(parts[1], 10);
    }
    return 300; // default 5 mins
  };

  const totalSeconds = call ? parseDuration(call.duration) : 323;

  // Audio timer ticker simulation
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isPlaying && call) {
      timer = setInterval(() => {
        setCurrentTime((prev) => {
          if (prev >= totalSeconds) {
            setIsPlaying(false);
            return 0;
          }
          return prev + playbackSpeed;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [isPlaying, totalSeconds, playbackSpeed, call]);

  // Reset audio states when another call is chosen
  useEffect(() => {
    setIsPlaying(false);
    setCurrentTime(0);
    setShowFullTranscript(false);
    setCheckedActions({});
  }, [call]);

  if (!call) {
    return (
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 shadow-md flex flex-col items-center justify-center text-center h-full select-none min-h-[400px]">
        <div className="w-16 h-16 rounded-full bg-zinc-950 border border-zinc-800 flex items-center justify-center text-zinc-500 mb-4">
          <MessageSquare className="w-8 h-8 text-white" />
        </div>
        <h3 className="text-sm font-bold text-white mb-1">Звонок не выбран</h3>
        <p className="text-xs text-zinc-400 max-w-[220px]">
          Выберите звонок из списка слева, чтобы детально прослушать запись и просмотреть ИИ-аналитику
        </p>
      </div>
    );
  }

  // Format time in MM:SS
  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m < 10 ? "0" : ""}${m}:${s < 10 ? "0" : ""}${s}`;
  };

  const handleCopySummary = () => {
    if (call?.summary) {
      navigator.clipboard.writeText(call.summary);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const toggleActionItem = (itemText: string) => {
    setCheckedActions((prev) => ({
      ...prev,
      [itemText]: !prev[itemText]
    }));
  };

  // Generate mock audio waves columns
  const waveBarsCount = 38;
  const generateWaveHeight = (index: number) => {
    const h = 8 + Math.sin(index * 0.4) * 12 + Math.cos(index * 0.8) * 6;
    return Math.max(4, Math.min(28, h));
  };

  // Safe slice for transcript lines depending on showFullTranscript
  const visibleTranscript = showFullTranscript 
    ? call.transcript 
    : call.transcript.slice(0, 4);

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 shadow-lg flex flex-col h-full select-none justify-between text-left">
      {/* 1. Header display label */}
      <div className="pb-3 border-b border-zinc-800 flex items-center justify-between">
        <h3 className="text-sm font-bold text-white tracking-wide">Анализ аудиозаписи</h3>
        <button 
          onClick={handleCopySummary}
          className="text-zinc-400 hover:text-white p-1.5 rounded hover:bg-zinc-805 transition-colors"
          title="Скопировать ИИ-сводку"
        >
          <Copy className="w-4 h-4" />
        </button>
      </div>

      {/* 2. Compact Audio Player Box */}
      <div className="bg-zinc-950/60 border border-zinc-800 rounded-xl p-4 my-4 relative overflow-hidden">
        <div className="flex items-start gap-3.5">
          {/* Blue Sphere Play Toggle button */}
          <button 
            onClick={() => setIsPlaying(!isPlaying)}
            className="w-11 h-11 rounded-full bg-white hover:bg-zinc-200 text-black flex items-center justify-center transition-all active:scale-95 cursor-pointer border-none"
          >
            {isPlaying ? (
              <Pause className="w-4.5 h-4.5 fill-current text-black" />
            ) : (
              <Play className="w-4.5 h-4.5 fill-current ml-0.5 text-black" />
            )}
          </button>

          {/* Name & Time Meta Details */}
          <div className="flex-1 min-w-0">
            <h4 className="text-sm font-bold text-white truncate">{call.name}</h4>
            <p className="text-[11px] text-zinc-400 font-mono mt-0.5">{call.date} • {call.duration}</p>
          </div>
        </div>

        {/* Speech wave representation and progress line */}
        <div className="mt-4">
          <div className="flex items-end justify-between gap-[2px] h-9">
            {Array.from({ length: waveBarsCount }).map((_, idx) => {
              const barHeight = generateWaveHeight(idx);
              const isPlayed = (idx / waveBarsCount) * totalSeconds <= currentTime;
              return (
                <div 
                  key={idx}
                  className={`w-[4px] rounded-full transition-colors duration-150 ${
                    isPlayed 
                      ? isPlaying 
                        ? "bg-white h-[var(--h)] animate-pulse" 
                        : "bg-white h-[var(--h)]" 
                      : "bg-zinc-800 h-[var(--h)]"
                  }`}
                  style={{ 
                    // @ts-ignore
                    "--h": `${barHeight}px`,
                    height: `${barHeight}px`
                  }}
                />
              );
            })}
          </div>

          {/* Player seek control slider bar line */}
          <div className="relative mt-2">
            <div className="h-1 bg-zinc-800 rounded-full overflow-hidden">
              <div 
                className="h-full bg-white rounded-full transition-all duration-350"
                style={{ width: `${(currentTime / totalSeconds) * 100}%` }}
              />
            </div>
            {/* Draggable head simulator */}
            <div 
              className="absolute w-3 h-3 rounded-full bg-white border border-zinc-400 -top-[4px] -ml-[6px] shadow-sm pointer-events-none"
              style={{ left: `${(currentTime / totalSeconds) * 100}%` }}
            />
          </div>

          {/* Volume icon, current duration indicator and speed triggers */}
          <div className="flex items-center justify-between text-xs text-zinc-400 font-mono mt-2 pt-1 border-t border-zinc-800/60">
            {/* Time code */}
            <span>{formatTime(currentTime)} <span className="opacity-45">/</span> {call.duration}</span>
            
            {/* Fast control deck */}
            <div className="flex items-center gap-3">
              {/* Playback speed trigger */}
              <select
                value={playbackSpeed}
                onChange={(e) => setPlaybackSpeed(Number(e.target.value))}
                className="bg-zinc-900 border border-zinc-800 text-zinc-300 rounded px-1.5 py-0.5 text-[10px] focus:outline-none focus:border-zinc-500 cursor-pointer"
              >
                <option value={1}>1x</option>
                <option value={1.25}>1.25x</option>
                <option value={1.5}>1.5x</option>
                <option value={2}>2x</option>
              </select>

              {/* Speaker volume */}
              <button 
                onClick={() => setIsMuted(!isMuted)} 
                className="text-zinc-450 hover:text-white transition-colors cursor-pointer bg-transparent border-none p-0"
              >
                {isMuted ? <VolumeX className="w-4 h-4 text-zinc-500" /> : <Volume2 className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 3. TABS TRIGGER BOX ("Транскрипт" / "AI-сводка") */}
      <div className="flex border border-zinc-805 p-0.5 bg-zinc-950 rounded-lg mb-4">
        <button
          onClick={() => setActiveTab("transcript")}
          className={`flex-1 py-1.5 text-xs font-semibold rounded-md transition-all cursor-pointer border-none ${
            activeTab === "transcript" 
              ? "bg-zinc-800 text-white shadow-sm font-bold" 
              : "text-zinc-400 hover:text-white"
          }`}
        >
          Транскрипт
        </button>
        <button
          onClick={() => setActiveTab("summary")}
          className={`flex-1 py-1.5 text-xs font-semibold rounded-md transition-all flex items-center justify-center gap-1.5 cursor-pointer border-none ${
            activeTab === "summary" 
              ? "bg-zinc-800 text-white shadow-sm font-bold" 
              : "text-zinc-400 hover:text-white"
          }`}
        >
          <Sparkles className="w-3.5 h-3.5 text-white" />
          AI-сводка
        </button>
      </div>

      {/* 4. TABS CONTENT */}
      <div className="flex-1 overflow-y-auto max-h-[340px] pr-1.5">
        {activeTab === "transcript" ? (
          /* TRANSCRIPT TAB */
          <div className="space-y-4">
            {call.transcript && call.transcript.length > 0 ? (
              <>
                <div className="space-y-2.5">
                  {visibleTranscript.map((line, idx) => {
                    const isOperator = line.speaker === "Оператор";
                    return (
                      <div 
                        key={idx}
                        className={`p-3 rounded-lg border text-left text-xs leading-relaxed transition-all ${
                          isOperator 
                            ? "bg-zinc-900 border-zinc-805 text-white" 
                            : "bg-zinc-950 border-zinc-900 text-zinc-300"
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span className={`font-bold font-sans ${isOperator ? "text-white" : "text-zinc-400"}`}>
                            {line.speaker}
                          </span>
                          <span className="text-[10px] text-zinc-500 font-mono font-semibold">{line.time}</span>
                        </div>
                        <p className="text-zinc-305 font-sans">{line.text}</p>
                      </div>
                    );
                  })}
                </div>

                {/* Show more/less button */}
                {call.transcript.length > 4 && (
                  <button
                    onClick={() => setShowFullTranscript(!showFullTranscript)}
                    className="w-full mt-2 py-2 border border-zinc-800 text-white rounded-lg text-xs font-semibold hover:bg-zinc-800 hover:text-white flex items-center justify-center gap-1 transition-all cursor-pointer bg-transparent"
                  >
                    <span>{showFullTranscript ? "Показать меньше" : "Показать полный текст"}</span>
                    {showFullTranscript ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </button>
                )}
              </>
            ) : (
              <div className="text-center py-6 text-xs text-zinc-500">
                Транскрипт этого звонка пуст или находится в обработке...
              </div>
            )}
          </div>
        ) : (
          /* AI SUMMARY TAB */
          <div className="space-y-4 text-left">
            {/* Key AI summary block */}
            <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-4 relative">
              <div className="absolute top-3 right-3">
                <Sparkles className="w-4 h-4 text-white" />
              </div>
              <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-2 font-mono flex items-center gap-1.5">
                Основное резюме ИИ
              </h4>
              <p className="text-xs text-zinc-200 leading-relaxed font-sans font-medium">
                {call.summary}
              </p>
            </div>

            {/* Sentiment info & Tags */}
            <div className="space-y-3 bg-zinc-950/40 border border-zinc-800/80 rounded-xl p-4 text-xs">
              <div>
                <span className="font-bold text-zinc-400">Тональность звонка:</span>
                <span className={`ml-2 font-extrabold px-2.5 py-0.5 rounded-full text-[10px] border ${
                  call.sentiment === "Позитивный" 
                    ? "text-white bg-zinc-800 border-zinc-700" 
                    : call.sentiment === "Нейтральный"
                      ? "text-zinc-300 bg-zinc-850 border-zinc-800"
                      : "text-zinc-400 bg-zinc-900 border-zinc-800 border-dashed"
                }`}>
                  {call.sentiment}
                </span>
              </div>

              <div>
                <h5 className="font-bold text-zinc-400 mb-1.5">Ключевые теги:</h5>
                <div className="flex flex-wrap gap-1.5">
                  {call.tags.map((tag, idx) => (
                    <span 
                      key={idx} 
                      className="bg-zinc-800 border border-zinc-700 text-zinc-305 text-[10px] px-2.5 py-0.5 rounded-full font-semibold"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>

              {call.key_topics && (
                <div className="border-t border-zinc-800 pt-2.5 mt-2.5">
                  <span className="font-bold text-zinc-400 block mb-1">Ключевые темы / договоренности:</span>
                  <p className="text-zinc-300 leading-relaxed text-[11px] font-sans font-medium">
                    {call.key_topics}
                  </p>
                </div>
              )}
            </div>

            {/* Action Items checklist block */}
            {call.action_items && call.action_items.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-widest flex items-center gap-1.5">
                  <CheckSquare className="w-4 h-4 text-white" />
                  Задачи по итогам звонка (Action Items)
                </h4>
                <div className="space-y-1.5 bg-zinc-950 rounded-xl border border-zinc-800 p-3">
                  {call.action_items.map((action, idx) => {
                    const isChecked = checkedActions[action] || false;
                    return (
                      <div 
                        key={idx}
                        onClick={() => toggleActionItem(action)}
                        className={`flex items-start gap-2.5 p-2 rounded-lg cursor-pointer hover:bg-zinc-800 transition-colors text-[11px] leading-snug ${
                          isChecked ? "opacity-55 text-zinc-550" : "text-zinc-200 font-medium"
                        }`}
                      >
                        {isChecked ? (
                          <CheckSquare className="w-4 h-4 text-white flex-shrink-0 mt-0.5" />
                        ) : (
                          <Square className="w-4 h-4 text-zinc-550 flex-shrink-0 mt-0.5" />
                        )}
                        <span className={isChecked ? "line-through font-sans" : "font-sans"}>
                          {action}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* 5. Bottom premium actions ("Подробнее" & Copy Summary) */}
      <div className="mt-4 pt-3.5 border-t border-zinc-800 flex items-center gap-3">
        {call.status === "Проанализирован" && (
          <button
            onClick={() => onViewDetailedMetrics(call)}
            className="flex-1 py-2.5 bg-white hover:bg-zinc-200 text-black text-xs font-bold rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer select-none border-none"
          >
            <span>Показатели аналитики</span>
            <ExternalLink className="w-3.5 h-3.5 text-black" />
          </button>
        )}
        
        <button
          onClick={handleCopySummary}
          className="px-3.5 py-2.5 border border-zinc-800 hover:border-zinc-600 text-zinc-400 hover:text-white rounded-lg text-xs font-semibold flex items-center justify-center gap-1 transition-all cursor-pointer bg-transparent"
        >
          {copied ? "Скопировано!" : <Copy className="w-4 h-4" />}
        </button>
      </div>
    </div>
  );
}
