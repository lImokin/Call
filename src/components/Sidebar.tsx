import React, { useState } from "react";
import { 
  LayoutDashboard, 
  Phone, 
  UploadCloud, 
  Search, 
  Users, 
  BarChart3, 
  Settings, 
  ChevronDown, 
  ChevronUp, 
  Volume2,
  X
} from "lucide-react";
import { motion } from "motion/react";

interface SidebarProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  onNavigateToUpload: () => void;
  onToggle: () => void;
}

export default function Sidebar({ currentTab, setCurrentTab, onNavigateToUpload, onToggle }: SidebarProps) {
  const [profileOpen, setProfileOpen] = useState(false);

  const mainNav = [
    { id: "dashboard", label: "Дашборд", icon: LayoutDashboard },
    { id: "calls", label: "Звонки", icon: Phone },
    { id: "upload", label: "Загрузить звонок", icon: UploadCloud },
    { id: "search", label: "Поиск по звонкам", icon: Search },
  ];

  const adminNav = [
    { id: "users", label: "Пользователи", icon: Users },
    { id: "stats", label: "Статистика", icon: BarChart3 },
    { id: "settings", label: "Настройки", icon: Settings },
  ];

  const handleNavClick = (id: string) => {
    if (id === "upload") {
      onNavigateToUpload();
    } else {
      setCurrentTab(id);
    }
  };

  return (
    <div className="w-64 bg-zinc-900 border-r border-zinc-800 flex flex-col h-screen text-zinc-300 select-none flex-shrink-0">
      {/* Brand Logo */}
      <div className="p-6 flex items-center justify-between border-b border-zinc-800">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-white flex items-center justify-center text-black shadow-sm font-bold">
            <Volume2 className="w-5 h-5 text-black" />
          </div>
          <div className="flex flex-col">
            <span className="text-white font-bold text-lg tracking-wide font-sans">
              CallInsight
            </span>
            <span className="text-[10px] text-zinc-400 font-mono tracking-wider font-semibold">СИСТЕМА АНАЛИТИКИ</span>
          </div>
        </div>
        
        {/* Toggle hide button */}
        <button 
          onClick={onToggle}
          className="p-1.5 rounded-lg text-zinc-500 hover:text-white hover:bg-zinc-800 transition-colors cursor-pointer"
          title="Скрыть панель"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Navigation Groups */}
      <div className="flex-1 overflow-y-auto px-4 py-6 space-y-7">
        {/* Main Navigation */}
        <div className="space-y-1">
          {mainNav.map((item) => {
            const Icon = item.icon;
            const isActive = currentTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id)}
                className={`w-full flex items-center gap-3.5 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 text-left relative group ${
                  isActive 
                    ? "text-white bg-zinc-800 border border-zinc-700/80 shadow-sm" 
                    : "hover:text-white hover:bg-zinc-800/50"
                }`}
              >
                {isActive && (
                  <motion.div 
                    layoutId="activeIndicator"
                    className="absolute left-1.5 w-1 h-5 bg-white rounded-full"
                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                  />
                )}
                <Icon className={`w-4.5 h-4.5 transition-colors ${isActive ? "text-white" : "text-zinc-400 group-hover:text-zinc-205"}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Administration Section */}
        <div className="space-y-2">
          <h3 className="text-[10px] font-bold tracking-wider text-zinc-400 uppercase px-3.5">
            Администрирование
          </h3>
          <div className="space-y-1">
            {adminNav.map((item) => {
              const Icon = item.icon;
              const isActive = currentTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleNavClick(item.id)}
                  className={`w-full flex items-center gap-3.5 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 text-left relative group ${
                    isActive 
                      ? "text-white bg-zinc-800 border border-zinc-700/80" 
                      : "hover:text-white hover:bg-zinc-800/50"
                  }`}
                >
                  <Icon className={`w-4.5 h-4.5 transition-colors ${isActive ? "text-white" : "text-zinc-400 group-hover:text-[#ffffff]"}`} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* User Info card (Bottom) */}
      <div className="p-4 border-t border-zinc-800 bg-zinc-950/40">
        <div 
          onClick={() => setProfileOpen(!profileOpen)}
          className="flex items-center justify-between p-2 rounded-lg cursor-pointer hover:bg-zinc-800/60 transition-colors"
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center text-white text-sm font-bold">
              ИП
            </div>
            <div className="flex flex-col text-left">
              <span className="text-sm font-semibold text-white truncate max-w-[120px]">Иван Петров</span>
              <span className="text-[11px] text-zinc-400 truncate max-w-[120px]">Администратор</span>
            </div>
          </div>
          {profileOpen ? <ChevronUp className="w-4 h-4 text-zinc-400" /> : <ChevronDown className="w-4 h-4 text-zinc-400" />}
        </div>

        {/* Profile options */}
        {profileOpen && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-2 py-1.5 bg-zinc-800 border border-zinc-700 rounded-md text-xs text-zinc-300 space-y-1 shadow-lg"
          >
            <button className="w-full text-left px-3.5 py-2 hover:bg-zinc-750 hover:text-white transition-colors">
              Мой профиль
            </button>
            <button className="w-full text-left px-3.5 py-2 hover:bg-zinc-750 hover:text-white transition-colors text-zinc-400 font-bold">
               Выйти из системы
            </button>
          </motion.div>
        )}
      </div>
    </div>
  );
}
