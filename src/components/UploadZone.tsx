import React, { useState, useRef } from "react";
import { UploadCloud, HelpCircle, FileAudio, CheckCircle } from "lucide-react";
import { Call } from "../types";

interface UploadZoneProps {
  onUploadSuccess: (call: Call) => void;
}

export default function UploadZone({ onUploadSuccess }: UploadZoneProps) {
  const [isDragActive, setIsDragActive] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [loadingLog, setLoadingLog] = useState("");
  const [customPrompt, setCustomPrompt] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Suggested dialogue options to help users test out different call prompts
  const presets = [
    { label: "Задержка доставки мебели", prompt: "Клиент крайне недоволен задержкой сборки мебели. Тон раздраженный, оператор пытается снизить негатив и предлагает компенсацию." },
    { label: "Ипотечная консультация", prompt: "Клиент хочет купить студию 28кв.м в ЖК Солнечный. Интересует первый взнос, семейная ипотека и скидка от застройщика." },
    { label: "Жалоба на качество связи", prompt: "Абонент жалуется на обрывы интернета по вечерам. Оператор вежлив, проверяет линию связи, согласовывает вызов мастера на дом по гарантии." }
  ];

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setIsDragActive(true);
    } else if (e.type === "dragleave") {
      setIsDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const processFile = async (file: File) => {
    setLoading(true);
    setLoadingProgress(0);
    setLoadingLog("Загрузка аудиоматериала...");

    const progressInterval = setInterval(() => {
      setLoadingProgress((prev) => {
        if (prev >= 98) {
          clearInterval(progressInterval);
          return 98;
        }
        const next = prev + Math.floor(Math.random() * 8) + 2;
        
        if (next < 25) {
          setLoadingLog("Бинарная расшифровка и нормализация уровня звука...");
        } else if (next < 55) {
          setLoadingLog("Разделение аудиодорожек на каналы (Оператор / Клиент)...");
        } else if (next < 80) {
          setLoadingLog("Транскрибирование речи в текст с участием речевого модуля Gemini...");
        } else {
          setLoadingLog("Анализ следования скрипту, чек-листу и подсчет вежливости...");
        }

        return next;
      });
    }, 150);

    try {
      const response = await fetch("/api/analyze-call", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fileName: file.name,
          fileSize: (file.size / (1024 * 1024)).toFixed(1) + "MB",
          customPrompt: customPrompt
        })
      });

      if (!response.ok) {
        throw new Error("Не удалось обработать аудиофайл на сервере");
      }

      const analyzedCall: Call = await response.json();
      
      clearInterval(progressInterval);
      setLoadingProgress(100);
      setLoadingLog("Речевой ИИ-анализ успешно завершен!");
      
      setTimeout(() => {
        onUploadSuccess(analyzedCall);
        setLoading(false);
        setCustomPrompt("");
      }, 500);

    } catch (error) {
      console.error(error);
      clearInterval(progressInterval);
      setLoadingLog("Ошибка анализа звонка: " + (error instanceof Error ? error.message : String(error)));
      setTimeout(() => {
        setLoading(false);
      }, 3000);
    }
  };

  const triggerFileSelect = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 shadow-lg mt-6 select-none text-left">
      <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
        <UploadCloud className="w-4.5 h-4.5 text-white" />
        Загрузить аудиозапись звонка для анализа
      </h3>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-8 min-h-[220px] bg-zinc-950 border-2 border-dashed border-zinc-800 rounded-xl">
          <div className="relative flex items-center justify-center mb-4">
            <div className="w-12 h-12 rounded-full border-4 border-zinc-900 absolute" />
            <div className="w-12 h-12 rounded-full border-4 border-t-white border-r-zinc-650 animate-spin absolute" />
          </div>

          <div className="text-sm font-black text-white mb-1.5 font-mono">
            {loadingProgress}%
          </div>
          <div className="text-xs text-zinc-300 font-medium mb-3 text-center max-w-[320px]">
            {loadingLog}
          </div>

          {/* Progress bar */}
          <div className="w-64 h-1.5 bg-zinc-850 rounded-full overflow-hidden">
            <div 
              className="h-full bg-white transition-all duration-150 rounded-full"
              style={{ width: `${loadingProgress}%` }}
            />
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Main Drag-Drop Target */}
          <div
            onDragEnter={handleDrag}
            onDragOver={handleDrag}
            onDragLeave={handleDrag}
            onDrop={handleDrop}
            onClick={triggerFileSelect}
            className={`flex flex-col items-center justify-center py-8 px-6 rounded-xl border-2 border-dashed text-center cursor-pointer transition-all duration-150 ${
              isDragActive 
                ? "border-white bg-zinc-900/60" 
                : "border-zinc-805 hover:border-zinc-500 hover:bg-zinc-850/40"
            }`}
          >
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileInput}
              accept=".mp3,.wav,.m4a"
              className="hidden"
            />
            
            <div className="w-11 h-11 rounded-full bg-zinc-800 flex items-center justify-center text-white mb-3 transition-transform duration-150">
              <UploadCloud className="w-5.5 h-5.5" />
            </div>

            <p className="text-sm font-semibold text-white">
              Перетащите файл сюда или нажмите для выбора на компьютере
            </p>
            <p className="text-xs text-zinc-400 mt-1.5">
              Допустимые форматы: MP3, WAV, M4A (размер файла до 100 МБ)
            </p>

            <div className="flex flex-wrap justify-center gap-2.5 mt-4" onClick={(e) => e.stopPropagation()}>
              <button 
                type="button" 
                onClick={triggerFileSelect}
                className="px-4 py-2 text-xs font-bold text-black bg-white hover:bg-zinc-250 rounded-lg shadow-sm transition-all cursor-pointer border-none"
              >
                Выбрать файл
              </button>
              <button 
                type="button" 
                onClick={() => {
                  const demoFile = new File([""], "Тестовый_Запись_Переговоров.mp3", { type: "audio/mp3" });
                  processFile(demoFile);
                }}
                className="px-4 py-2 text-xs font-bold text-zinc-200 bg-zinc-800 hover:bg-zinc-750 rounded-lg shadow-sm transition-all cursor-pointer border border-zinc-700"
              >
                Вставить демо-запись
              </button>
            </div>
          </div>

          {/* Interactive Scenario Field */}
          <div className="border-t border-zinc-800 pt-4 mt-3">
            <div className="flex items-center justify-between mb-3">
              <label className="text-xs font-semibold text-zinc-200 flex items-center gap-1.5">
                Параметры диалога (Тема и контекст)
              </label>
              <div className="relative group/help">
                <HelpCircle className="w-3.5 h-3.5 text-zinc-500 cursor-help" />
                <div className="absolute right-0 bottom-6 w-56 p-2 bg-zinc-900 border border-zinc-800 rounded-md text-[10px] text-zinc-400 opacity-0 group-hover/help:opacity-100 pointer-events-none transition-opacity z-10 shadow-lg">
                  Задайте тему или контекст диалога. Gemini автоматически сформирует реалистичную речь под ваши требования.
                </div>
              </div>
            </div>

            <textarea
              placeholder="Укажите тему (например: Клиент недоволен качеством связи, требует возврат денег; или Оператор предлагает кредитную карту)..."
              value={customPrompt}
              onChange={(e) => setCustomPrompt(e.target.value)}
              className="w-full text-xs bg-zinc-950 text-zinc-200 border border-zinc-800 rounded-lg p-2.5 focus:border-white focus:outline-none min-h-[50px] resize-none placeholder-zinc-550 font-sans"
            />

            {/* Presets Grid */}
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {presets.map((preset, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setCustomPrompt(preset.prompt)}
                  className="text-[10px] bg-zinc-800/60 text-zinc-300 border border-zinc-700 hover:translate-y-[-1px] hover:text-white hover:border-zinc-500 rounded-full px-3 py-1 transition-all duration-150"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
