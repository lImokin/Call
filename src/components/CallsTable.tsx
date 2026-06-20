import React, { useState } from "react";
import { Play, Star, Trash2, MoreVertical, FileAudio, Eye } from "lucide-react";
import { Call } from "../types";

interface CallsTableProps {
  calls: Call[];
  selectedCallId: string;
  onSelectCall: (call: Call) => void;
  onDeleteCall: (id: string) => void;
  onViewDetailedMetrics: (call: Call) => void;
}

export default function CallsTable({ 
  calls, 
  selectedCallId, 
  onSelectCall, 
  onDeleteCall,
  onViewDetailedMetrics
}: CallsTableProps) {
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);

  const getStatusStyle = (status: string) => {
    switch (status) {
      case "Проанализирован":
        return "text-white bg-zinc-800 border-zinc-700";
      case "Обрабатывается":
        return "text-zinc-300 bg-zinc-800/60 border-zinc-850 animate-pulse";
      case "Ошибка":
        return "text-zinc-500 bg-zinc-900/60 border-zinc-800/50 line-through";
      default:
        return "text-zinc-400 bg-zinc-800/20 border-zinc-800/40";
    }
  };

  const toggleMenu = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    setActiveMenuId(activeMenuId === id ? null : id);
  };

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden shadow-lg flex flex-col h-full text-left">
      {/* Header section */}
      <div className="p-5 flex items-center justify-between border-b border-zinc-800 bg-zinc-950/40">
        <h3 className="text-sm font-bold text-white tracking-wide">Архив звонков и аудиоанализ</h3>
        <button className="text-xs font-bold text-white px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-750 border border-zinc-700 transition-all font-sans">
          Все звонки
        </button>
      </div>

      {/* Table container with overflow-x scroll */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse select-none">
          <thead>
            <tr className="border-b border-zinc-800/60 text-[11px] font-bold text-zinc-400 tracking-wider">
              <th className="py-4 px-5">Название</th>
              <th className="py-4 px-4">Дата</th>
              <th className="py-4 px-4">Длительность</th>
              <th className="py-4 px-4">Статус</th>
              <th className="py-4 px-4 text-center">Оценка</th>
              <th className="py-4 px-4"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800/40">
            {calls.map((call) => {
              const isSelected = call.id === selectedCallId;
              return (
                <tr
                  key={call.id}
                  onClick={() => onSelectCall(call)}
                  className={`cursor-pointer transition-all duration-150 group relative ${
                    isSelected 
                      ? "bg-zinc-800 text-white" 
                      : "hover:bg-zinc-800/40 text-zinc-300"
                  }`}
                >
                  {/* Call Name / Play button */}
                  <td className="py-3 px-5 font-medium max-w-[280px] relative">
                    {/* Left Active border indicator */}
                    {isSelected && (
                      <div className="absolute left-0 top-0 bottom-0 w-1 bg-white" />
                    )}
                    <div className="flex items-center gap-3">
                      {/* Play Action Badge */}
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectCall(call);
                        }}
                        className={`w-7 h-7 rounded-full flex items-center justify-center transition-all ${
                          isSelected 
                            ? "bg-white text-black shadow-sm font-bold" 
                            : "bg-zinc-800 text-zinc-400 group-hover:bg-white group-hover:text-black font-bold"
                        }`}
                      >
                        <Play className="w-3 h-3 fill-current ml-0.5" />
                      </button>
                      <div className="flex items-center gap-2 overflow-hidden">
                        <FileAudio className={`w-4 h-4 flex-shrink-0 ${isSelected ? "text-white" : "text-zinc-500"}`} />
                        <span className="truncate text-sm font-semibold font-sans">
                          {call.name}
                        </span>
                      </div>
                    </div>
                  </td>

                  {/* Call Date */}
                  <td className="py-3 px-4 text-xs font-mono text-zinc-400">
                    {call.date}
                  </td>

                  {/* Duration */}
                  <td className="py-3 px-4 text-xs font-mono font-bold text-zinc-400">
                    {call.duration}
                  </td>

                  {/* Status */}
                  <td className="py-3 px-4">
                    <span className={`text-[10px] font-bold px-2 py-1 rounded-full border ${getStatusStyle(call.status)}`}>
                      {call.status}
                    </span>
                  </td>

                  {/* Rating Stars */}
                  <td className="py-3 px-4 text-center">
                    {call.rating ? (
                      <div className="inline-flex items-center gap-1 font-mono text-xs font-bold text-white">
                        <span>{call.rating.toFixed(1)}</span>
                        <Star className="w-3.5 h-3.5 fill-white text-white" />
                      </div>
                    ) : (
                      <span className="text-zinc-650 font-mono text-xs">—</span>
                    )}
                  </td>

                  {/* Action Dropper */}
                  <td className="py-3 px-4 text-right relative">
                    <div className="flex items-center justify-end gap-1">
                      {/* View details eye button */}
                      {call.status === "Проанализирован" && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onViewDetailedMetrics(call);
                          }}
                          title="Посмотреть подробную речевую аналитику"
                          className="p-1 rounded text-zinc-400 hover:text-white hover:bg-zinc-700 transition-colors"
                        >
                          <Eye className="w-4.5 h-4.5" />
                        </button>
                      )}

                      <button
                        onClick={(e) => toggleMenu(e, call.id)}
                        className="p-1 rounded text-zinc-400 hover:text-white hover:bg-zinc-700 transition-colors"
                      >
                        <MoreVertical className="w-4.5 h-4.5" />
                      </button>
                    </div>

                    {/* Popover actions panel */}
                    {activeMenuId === call.id && (
                      <>
                        <div 
                          className="fixed inset-0 z-10" 
                          onClick={(e) => {
                            e.stopPropagation();
                            setActiveMenuId(null);
                          }}
                        />
                        <div className="absolute right-4 mt-2 w-36 bg-zinc-900 border border-zinc-800 rounded-lg shadow-xl py-1 z-20 text-left text-xs text-zinc-200">
                          <button
                            onClick={() => {
                              onSelectCall(call);
                              setActiveMenuId(null);
                            }}
                            className="w-full px-4 py-2 hover:bg-zinc-800 hover:text-white flex items-center gap-2 transition-colors font-semibold"
                          >
                            <Play className="w-3.5 h-3.5 text-zinc-300" />
                            Прослушать
                          </button>
                          {call.status === "Проанализирован" && (
                            <button
                              onClick={() => {
                                onViewDetailedMetrics(call);
                                setActiveMenuId(null);
                              }}
                              className="w-full px-4 py-2 hover:bg-zinc-800 hover:text-white flex items-center gap-2 transition-colors font-semibold"
                            >
                              <Eye className="w-3.5 h-3.5 text-zinc-300" />
                              Метрики ИИ
                            </button>
                          )}
                          <button
                            onClick={() => {
                              onDeleteCall(call.id);
                              setActiveMenuId(null);
                            }}
                            className="w-full px-4 py-2 hover:bg-zinc-950 hover:text-white text-zinc-400 flex items-center gap-2 transition-colors border-t border-zinc-800 font-semibold"
                          >
                            <Trash2 className="w-3.5 h-3.5 text-zinc-500" />
                            Удалить
                          </button>
                        </div>
                      </>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
