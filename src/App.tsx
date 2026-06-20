import React, { useState, useEffect } from "react";
import Sidebar from "./components/Sidebar";
import StatsGrid from "./components/StatsGrid";
import CallsTable from "./components/CallsTable";
import UploadZone from "./components/UploadZone";
import StatsCharts from "./components/StatsCharts";
import CallDetails from "./components/CallDetails";
import DetailModal from "./components/DetailModal";
import { Call } from "./types";
import { 
  Menu,
  Bell, 
  Search, 
  Users, 
  Settings, 
  Sparkles, 
  Volume2, 
  CheckCircle2, 
  CloudLightning,
  AlertCircle,
  TrendingDown,
  TrendingUp,
  Sliders,
  Database,
  Filter,
  Phone,
  BarChart3,
  Smile,
  Activity,
  ShieldAlert,
  Award,
  Clock,
  ArrowRight,
  Globe,
  Terminal,
  Copy,
  Check
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export default function App() {
  const [calls, setCalls] = useState<Call[]>([]);
  const [selectedCallId, setSelectedCallId] = useState<string>("");
  const [currentTab, setCurrentTab] = useState<string>("dashboard");
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(true);
  const [loading, setLoading] = useState<boolean>(true);
  
  // Search and filter states
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [callsSentimentFilter, setCallsSentimentFilter] = useState("all");
  const [callsRatingFilter, setCallsRatingFilter] = useState("all");
  const [phraseSearchQuery, setPhraseSearchQuery] = useState("");

  // Modal states
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [selectedCallForModal, setSelectedCallForModal] = useState<Call | null>(null);

  // Success Notification banner
  const [notification, setNotification] = useState<{ show: boolean; msg: string; type: "success" | "error" | "info" }>({
    show: false,
    msg: "",
    type: "info"
  });

  // Settings tab variables
  const [complianceThreshold, setComplianceThreshold] = useState(85);
  const [politenessThreshold, setPolitenessThreshold] = useState(90);
  const [usingBackendAI, setUsingBackendAI] = useState(false);
  const [copiedText, setCopiedText] = useState("");

  const handleCopyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(text);
    showToast(`Скопировано: ${label}`, "success");
    setTimeout(() => setCopiedText(""), 2000);
  };

  // 1. Fetch calls on mount
  useEffect(() => {
    fetchCalls();
  }, []);

  const fetchCalls = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/calls");
      if (!res.ok) throw new Error();
      const data: Call[] = await res.json();
      setCalls(data);

      // Default select the first analyzed call
      const firstAnalyzed = data.find(c => c.status === "Проанализирован");
      if (firstAnalyzed) {
        setSelectedCallId(firstAnalyzed.id);
      } else if (data.length > 0) {
        setSelectedCallId(data[0].id);
      }
    } catch (err) {
      console.error("Failed to load calls from API", err);
      // Fallback fallback setting
      showToast("Ошибка подключения к серверу. Работаем в локальном офлайн режиме.", "error");
    } finally {
      setLoading(false);
    }
  };

  const showToast = (msg: string, type: "success" | "error" | "info" = "info") => {
    setNotification({ show: true, msg, type });
    setTimeout(() => {
      setNotification((prev) => ({ ...prev, show: false }));
    }, 4500);
  };

  // 2. Delete Call
  const handleDeleteCall = async (id: string) => {
    try {
      const res = await fetch(`/api/calls/${id}`, { method: "DELETE" });
      if (res.ok) {
        const nextCalls = calls.filter(c => c.id !== id);
        setCalls(nextCalls);
        showToast("Запись разговора удалена", "info");

        // Reselect another call
        if (selectedCallId === id && nextCalls.length > 0) {
          setSelectedCallId(nextCalls[0].id);
        }
      }
    } catch (err) {
      console.error(err);
      showToast("Не удалось удалить звонок", "error");
    }
  };

  // 3. New analyzed call upload dispatcher
  const handleUploadSuccess = (newCall: Call) => {
    setCalls((prev) => [newCall, ...prev]);
    setSelectedCallId(newCall.id);
    showToast(`Звонок "${newCall.name}" успешно проанализирован с помощью ИИ!`, "success");
    
    // Auto navigate back to dashboard if they were editing
    setCurrentTab("dashboard");
  };

  const handleOpenModal = (call: Call) => {
    setSelectedCallForModal(call);
    setIsDetailModalOpen(true);
  };

  const selectedCall = calls.find(c => c.id === selectedCallId) || null;

  // Filtered and searched calls list
  const filteredCalls = calls.filter((c) => {
    const matchesSearch = c.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          c.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase())) ||
                          (c.summary && c.summary.toLowerCase().includes(searchQuery.toLowerCase()));
    
    if (statusFilter === "all") return matchesSearch;
    if (statusFilter === "analyzed") return matchesSearch && c.status === "Проанализирован";
    if (statusFilter === "processing") return matchesSearch && c.status === "Обрабатывается";
    return matchesSearch;
  });

  return (
    <div className="flex bg-zinc-950 text-zinc-100 min-h-screen overflow-hidden font-sans">
      {/* 1. Brand navigation Sidebar with smooth slide animation */}
      <AnimatePresence initial={false}>
        {isSidebarOpen && (
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: 256 }}
            exit={{ width: 0 }}
            transition={{ type: "spring", stiffness: 350, damping: 35 }}
            className="overflow-hidden flex-shrink-0 bg-zinc-900 h-screen"
          >
            <Sidebar 
              currentTab={currentTab} 
              setCurrentTab={setCurrentTab}
              onNavigateToUpload={() => {
                setCurrentTab("dashboard");
                // Smooth scroll to upload section
                const uploadEl = document.getElementById("upload-zone-section");
                if (uploadEl) {
                  uploadEl.scrollIntoView({ behavior: "smooth" });
                }
              }} 
              onToggle={() => setIsSidebarOpen(false)}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* 2. Main scrolling dashboard view */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden relative">
        
        {/* Grayscale indicator glow */}
        <div className="absolute top-0 right-1/4 w-[500px] h-[150px] bg-gradient-to-b from-zinc-700/10 to-transparent blur-[120px] pointer-events-none" />

        {/* Dynamic Warning Notification banner (Toast) */}
        <AnimatePresence>
          {notification.show && (
            <motion.div 
              initial={{ y: -60, opacity: 0 }}
              animate={{ y: 20, opacity: 1 }}
              exit={{ y: -60, opacity: 0 }}
              className="absolute left-1/2 -translate-x-1/2 z-50 pointer-events-auto"
            >
              <div className={`px-5 py-3 rounded-xl shadow-2xl border flex items-center gap-3 backdrop-blur-md ${
                notification.type === "success" 
                  ? "bg-zinc-900 border-zinc-700 text-white font-bold" 
                  : notification.type === "error" 
                    ? "bg-zinc-900 border-zinc-700 text-zinc-300 line-through" 
                    : "bg-zinc-900 border-zinc-850 text-zinc-200"
              }`}>
                {notification.type === "success" ? (
                  <CheckCircle2 className="w-5 h-5 flex-shrink-0 text-white" />
                ) : notification.type === "error" ? (
                  <AlertCircle className="w-5 h-5 flex-shrink-0 text-zinc-400" />
                ) : (
                  <Sparkles className="w-5 h-5 text-white" />
                )}
                <span className="text-xs font-semibold">{notification.msg}</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Dashboard Upper Core Header Line */}
        <header className="px-8 py-5 border-b border-zinc-900 flex items-center justify-between bg-zinc-950 z-10">
          <div className="flex items-center gap-3.5">
            {!isSidebarOpen && (
              <button
                onClick={() => setIsSidebarOpen(true)}
                className="p-2 rounded-lg text-zinc-400 hover:text-white bg-zinc-900/60 hover:bg-zinc-900 border border-zinc-800 transition-all cursor-pointer mr-1 flex items-center justify-center shadow-sm"
                title="Показать панель навигации"
              >
                <Menu className="w-4.5 h-4.5" />
              </button>
            )}
            <h1 className="text-xl font-bold font-sans tracking-wide text-white">
              {currentTab === "dashboard" ? "Дашборд" : 
               currentTab === "users" ? "Контроль операторов" : 
               currentTab === "stats" ? "Аналитическая статистика" : 
               currentTab === "settings" ? "Настройки платформы" : "Каталог звонков"}
            </h1>
            {currentTab === "dashboard" && (
              <span className="bg-zinc-800 border border-zinc-700 text-zinc-200 text-[10px] font-bold px-2.5 py-0.5 rounded-full flex items-center gap-1.5 font-mono">
                <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping" />
                Speech AI Активен
              </span>
            )}
          </div>

          {/* Right Header items */}
          <div className="flex items-center gap-4">
            {/* Simple notifications alarm click */}
            <button 
              onClick={() => showToast("Последнее обновление статусов звонков: только что", "info")}
              className="w-9 h-9 rounded-full bg-zinc-900 hover:bg-zinc-850 border border-zinc-800 text-zinc-400 hover:text-white flex items-center justify-center transition-colors relative cursor-pointer"
            >
              <Bell className="w-4 h-4" />
              <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-white rounded-full" />
            </button>

            {/* Profile badge details */}
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-300 text-xs font-bold font-mono">
                IP
              </div>
            </div>
          </div>
        </header>

        {/* Dashboard Frame Scroll Container */}
        <div className="flex-1 overflow-y-auto px-8 py-6">
          <AnimatePresence mode="wait">
            
            {/* 1. DASHBOARD COMPREHENSIVE VIEW TAB */}
            {currentTab === "dashboard" && (
              <motion.div
                key="dashboard-tab"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.3 }}
                className="space-y-6"
              >
                {/* Информационный стенд демо-образца */}
                <div id="sandbox-intro" className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 text-left flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-1.5 max-w-2xl">
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-5 h-5 text-white animate-pulse" />
                      <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono">
                        Интерактивный тестовый образец CallInsight
                      </h3>
                    </div>
                    <p className="text-xs text-zinc-300 leading-relaxed font-sans">
                      Добро пожаловать в упрощенный демонстрационный стенд речевой ИИ-аналитики. Здесь вы можете протестировать автоматическое определение тональности звонков, вычисление Compliance (соответствие скрипту) и генерацию Action Items с помощью искусственного интеллекта. Выберите любой звонок из архива или мгновенно создайте симуляцию!
                    </p>
                  </div>
                  <button 
                    onClick={async () => {
                      try {
                        setLoading(true);
                        const randIndex = Math.floor(Math.random() * 3);
                        const testNames = ["Звонок_Тест_Тарифа.wav", "Разговор_Претензия_Доставка.mp3", "Запрос_Коммерческого.mp3"];
                        const testPrompts = [
                          "Клиент интересуется скидкой 15% на корпоративное обслуживание. Оператор вежлив и проверяет условия договора.",
                          "Клиент недоволен задержкой доставки кухонного гарнитура. Оператор гасит конфликт и предлагает бесплатную сборку.",
                          "Клиент просит выслать каталог цен на оптовое производство кабелей. Договор на 500 тысяч."
                        ];
                        const res = await fetch("/api/analyze-call", {
                          method: "POST",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({
                            fileName: testNames[randIndex],
                            fileSize: "3.8MB",
                            customPrompt: testPrompts[randIndex]
                          })
                        });
                        if (res.ok) {
                          const newCall = await res.json();
                          setCalls(prev => [newCall, ...prev]);
                          setSelectedCallId(newCall.id);
                          showToast(`Тестовый звонок "${newCall.name}" успешно смоделирован и добавлен!`, "success");
                        } else {
                          showToast("Не удалось запустить быструю генерацию.", "error");
                        }
                      } catch (err) {
                        showToast("Ошибка при подключении к ИИ-генератору образцов", "error");
                      } finally {
                        setLoading(false);
                      }
                    }}
                    className="px-4 py-2.5 bg-white hover:bg-zinc-200 text-black text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md flex-shrink-0 self-start md:self-auto border-none"
                  >
                    <CloudLightning className="w-4 h-4 text-zinc-650" />
                    Быстрый демо-звонок
                  </button>
                </div>

                {/* 4 Stats Cards Row */}
                <StatsGrid 
                  totalCallsCount={calls.length + 1477}
                  processedCallsCount={calls.filter(c => c.status === "Проанализирован").length + 1351}
                  processedMinutesCount={2543}
                  averageRating={4.6}
                />

                {/* Main Middle section split layout */}
                <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
                  
                  {/* Left Column (Calls catalog & Trends) */}
                  <div className="xl:col-span-8 flex flex-col space-y-6">
                    
                    {/* Search and filter control panel */}
                    <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 flex flex-col md:flex-row items-center gap-3.5 shadow-md">
                      
                      {/* Search Input bar */}
                      <div className="relative flex-1 w-full">
                        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-550" />
                        <input
                          type="text"
                          placeholder="Поиск по названию файла, тегам или резюме звонков..."
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          className="w-full text-xs bg-zinc-950 border border-zinc-800 hover:border-zinc-700 rounded-lg pl-10 pr-4 py-2.5 text-zinc-200 placeholder-zinc-550 focus:outline-none focus:border-white font-sans font-medium"
                        />
                      </div>

                      {/* Filters elements row */}
                      <div className="flex items-center gap-2.5 w-full md:w-auto flex-shrink-0">
                        <Filter className="w-4 h-4 text-zinc-550" />
                        
                        {/* Selector items status */}
                        <select
                          value={statusFilter}
                          onChange={(e) => setStatusFilter(e.target.value)}
                          className="bg-zinc-950 border border-zinc-800 text-xs text-zinc-300 rounded-lg px-3 py-2.5 cursor-pointer focus:outline-none focus:border-white font-sans font-semibold"
                        >
                          <option value="all">Все статусы</option>
                          <option value="analyzed">Проанализированные</option>
                          <option value="processing">В обработке</option>
                        </select>
                      </div>
                    </div>

                    {/* Table View Component */}
                    {loading ? (
                      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-12 text-center flex flex-col items-center justify-center">
                        <div className="w-10 h-10 border-4 border-zinc-800 border-t-white rounded-full animate-spin mb-4" />
                        <p className="text-zinc-500 text-xs">Загрузка архива записей из базы...</p>
                      </div>
                    ) : filteredCalls.length > 0 ? (
                      <CallsTable 
                        calls={filteredCalls}
                        selectedCallId={selectedCallId}
                        onSelectCall={(call) => setSelectedCallId(call.id)}
                        onDeleteCall={handleDeleteCall}
                        onViewDetailedMetrics={handleOpenModal}
                      />
                    ) : (
                      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-12 text-center text-zinc-400">
                        <p className="text-sm">По вашему запросу ничего не найдено</p>
                        <button 
                          onClick={() => { setSearchQuery(""); setStatusFilter("all"); }}
                          className="mt-3 text-xs text-white font-semibold underline underline-offset-4 hover:opacity-80"
                        >
                          Сбросить все фильтры
                        </button>
                      </div>
                    )}

                    {/* Upload Dropzone section */}
                    <div id="upload-zone-section" className="scroll-mt-6">
                      <UploadZone onUploadSuccess={handleUploadSuccess} />
                    </div>

                  {/* Week statistics block charts */}
                    <StatsCharts />
                  </div>

                  {/* Right Column (Floating selected Call controls & AI details metrics) */}
                  <div className="xl:col-span-4 sticky top-6">
                    <CallDetails 
                      call={selectedCall}
                      onViewDetailedMetrics={handleOpenModal}
                    />
                  </div>

                </div>
              </motion.div>
            )}

            {/* A. CALLS ARCHIVE / REGISTRY TAB */}
            {currentTab === "calls" && (
              <motion.div
                key="calls-tab"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.3 }}
                className="space-y-6"
              >
                {/* Header overview banner */}
                <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 text-left flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <Phone className="w-5 h-5 text-white" />
                      <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono">
                        Интеллектуальный реестр телефонных звонков
                      </h3>
                    </div>
                    <p className="text-xs text-zinc-300 leading-relaxed font-sans">
                      Фильтруйте, сортируйте и воспроизводите любые разговоры из базы сохранённых записей. Кликните на любой звонок для открытия плеера транскрипта и детальной ИИ-оценки.
                    </p>
                  </div>
                </div>

                {/* Filters section */}
                <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 flex flex-wrap items-center gap-4 text-left">
                  {/* Search bar */}
                  <div className="relative flex-1 min-w-[200px]">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                    <input
                      type="text"
                      placeholder="Имя файла или тег..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full text-xs bg-zinc-950 border border-zinc-800 rounded-lg pl-9 pr-3 py-2 text-zinc-200 focus:outline-none focus:border-white"
                    />
                  </div>

                  {/* Sentiment Filter */}
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-zinc-400 font-medium">Тональность:</span>
                    <select
                      value={callsSentimentFilter}
                      onChange={(e) => setCallsSentimentFilter(e.target.value)}
                      className="bg-zinc-950 border border-zinc-800 text-xs text-zinc-300 rounded-lg px-2.5 py-2 cursor-pointer focus:outline-none focus:border-zinc-700"
                    >
                      <option value="all">Все тональности</option>
                      <option value="Позитивный">Позитивный</option>
                      <option value="Нейтральный">Нейтральный</option>
                      <option value="Негативный">Негативный</option>
                    </select>
                  </div>

                  {/* Rating Filter */}
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-zinc-400 font-medium font-sans">Оценка ИИ:</span>
                    <select
                      value={callsRatingFilter}
                      onChange={(e) => setCallsRatingFilter(e.target.value)}
                      className="bg-zinc-950 border border-zinc-800 text-xs text-zinc-300 rounded-lg px-2.5 py-2 cursor-pointer focus:outline-none focus:border-zinc-705"
                    >
                      <option value="all">Любая оценка</option>
                      <option value="high">Высокие (≥ 4.5 звезд)</option>
                      <option value="low">Требуют внимания (&lt; 4.5 звезд)</option>
                    </select>
                  </div>

                  <button 
                    onClick={() => {
                      setSearchQuery("");
                      setCallsSentimentFilter("all");
                      setCallsRatingFilter("all");
                    }}
                    className="text-xs border border-zinc-800 bg-transparent hover:bg-zinc-800 text-zinc-300 hover:text-white rounded-lg px-3 py-2 font-semibold transition"
                  >
                    Сбросить
                  </button>
                </div>

                {/* Table split view */}
                <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
                  <div className="xl:col-span-8">
                    {loading ? (
                      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-12 text-center flex flex-col items-center justify-center">
                        <div className="w-10 h-10 border-4 border-zinc-800 border-t-white rounded-full animate-spin mb-4" />
                        <p className="text-zinc-500 text-xs">Загрузка базы записей...</p>
                      </div>
                    ) : (
                      (() => {
                        const advancedFiltered = calls.filter(c => {
                          const matchesMeta = c.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                                              c.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()));
                          const matchesSentiment = callsSentimentFilter === "all" || c.sentiment === callsSentimentFilter;
                          const matchesRating = callsRatingFilter === "all" || 
                                                (callsRatingFilter === "high" ? c.rating >= 4.5 : c.rating < 4.5);
                          return matchesMeta && matchesSentiment && matchesRating;
                        });

                        return advancedFiltered.length > 0 ? (
                          <CallsTable 
                            calls={advancedFiltered}
                            selectedCallId={selectedCallId}
                            onSelectCall={(call) => setSelectedCallId(call.id)}
                            onDeleteCall={handleDeleteCall}
                            onViewDetailedMetrics={handleOpenModal}
                          />
                        ) : (
                          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-12 text-center text-zinc-400">
                            <p className="text-xs font-semibold">Нет звонков, соответствующих критериям фильтрации</p>
                          </div>
                        );
                      })()
                    )}
                  </div>

                  {/* Right segment - Player and Details */}
                  <div className="xl:col-span-4 sticky top-6">
                    <CallDetails 
                      call={selectedCall}
                      onViewDetailedMetrics={handleOpenModal}
                    />
                  </div>
                </div>
              </motion.div>
            )}

            {/* B. PHRASE / UTTERANCE SEARCH TAB */}
            {currentTab === "search" && (
              <motion.div
                key="search-tab"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                className="space-y-6 text-left"
              >
                <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 shadow-md space-y-6">
                  <div>
                    <h3 className="text-base font-bold text-white flex items-center gap-2">
                      <Search className="w-5 h-5 text-white" />
                      Поиск по аудио-расшифровкам (Транскриптам)
                    </h3>
                    <p className="text-xs text-zinc-400 mt-1">
                      Интеллектуальный сквозной поиск фраз, ключевых слов, договоренностей или имен во всех текстовых расшифровках аудиозвонков базы.
                    </p>
                  </div>

                  {/* Input Search box */}
                  <div className="space-y-3">
                    <div className="relative">
                      <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-zinc-400" />
                      <input
                        type="text"
                        placeholder="Введите слово или фразу для поиска (например: тариф, скидка, поддержать, пароль)..."
                        value={phraseSearchQuery}
                        onChange={(e) => setPhraseSearchQuery(e.target.value)}
                        className="w-full text-xs bg-zinc-950 border border-zinc-800 hover:border-zinc-700/80 rounded-xl pl-11 pr-4 py-3 text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-white font-sans"
                      />
                    </div>

                    {/* Pre-defined search terms */}
                    <div className="flex flex-wrap gap-2">
                      <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider self-center">Быстрые запросы:</span>
                      {["Тариф", "Договор", "Коммерческое", "Пароль", "Ошибка", "Скидка"].map((term) => (
                        <button
                          key={term}
                          onClick={() => setPhraseSearchQuery(term)}
                          className="text-[10px] bg-zinc-800 hover:bg-zinc-750 border border-zinc-750 hover:border-zinc-600 text-zinc-300 rounded-full px-3 py-1 transition-all duration-150"
                        >
                          {term}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Search Outcomes list */}
                  <div className="space-y-4 pt-2">
                    {phraseSearchQuery.trim() === "" ? (
                      <div className="border border-zinc-800 border-dashed rounded-xl p-10 text-center text-zinc-550">
                        <p className="text-xs">Введите поисковый запрос выше, чтобы поднять фрагменты диалогов</p>
                      </div>
                    ) : (
                      (() => {
                        const searchLower = phraseSearchQuery.toLowerCase();
                        
                        // Collect matching transcripts from all calls
                        const matchedResults: Array<{
                          call: Call;
                          matchingLines: Array<{ speaker: string; time: string; text: string }>;
                        }> = [];

                        calls.forEach((c) => {
                          if (c.transcript && c.transcript.length > 0) {
                            const matchingLines = c.transcript.filter(line => 
                              line.text.toLowerCase().includes(searchLower)
                            );
                            if (matchingLines.length > 0) {
                              matchedResults.push({ call: c, matchingLines });
                            }
                          }
                        });

                        if (matchedResults.length === 0) {
                          return (
                            <div className="bg-zinc-950 border border-zinc-850 rounded-xl p-10 text-center text-zinc-450">
                              <p className="text-xs">Фраза "{phraseSearchQuery}" не найдена ни в одной из сохраненных сессий</p>
                            </div>
                          );
                        }

                        return (
                          <div className="space-y-4">
                            <span className="text-xs font-mono font-bold text-zinc-400">
                              Найдено совпадений: {matchedResults.reduce((acc, r) => acc + r.matchingLines.length, 0)} в {matchedResults.length} звонках
                            </span>

                            {matchedResults.map(({ call, matchingLines }) => (
                              <div key={call.id} className="bg-zinc-950 border border-zinc-800 rounded-xl p-4.5 space-y-3">
                                {/* Call header line */}
                                <div className="flex items-center justify-between border-b border-zinc-850 pb-2">
                                  <div className="flex items-center gap-2">
                                    <Phone className="w-3.5 h-3.5 text-white" />
                                    <span className="text-xs font-bold text-white">{call.name}</span>
                                    <span className="text-[10px] text-zinc-400">({call.date})</span>
                                  </div>

                                  <div className="flex items-center gap-2">
                                    <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                                      call.sentiment === "Позитивный" ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" :
                                      call.sentiment === "Негативный" ? "bg-rose-500/10 text-rose-400 border border-rose-500/20" : "bg-zinc-800 text-zinc-300"
                                    }`}>
                                      {call.sentiment}
                                    </span>
                                    <button
                                      onClick={() => {
                                        setSelectedCallId(call.id);
                                        setCurrentTab("calls");
                                      }}
                                      className="text-[10px] px-2.5 py-1 bg-white hover:bg-zinc-200 text-black font-extrabold rounded transition-colors flex items-center gap-1 cursor-pointer border-none"
                                    >
                                      Перейти к звонку
                                      <ArrowRight className="w-3 h-3" />
                                    </button>
                                  </div>
                                </div>

                                {/* Matching bubble Lines */}
                                <div className="space-y-2 pl-3 border-l-2 border-zinc-800">
                                  {matchingLines.map((line, lIdx) => {
                                    // Highlight keyword
                                    const parts = line.text.split(new RegExp(`(${phraseSearchQuery})`, "gi"));
                                    return (
                                      <div key={lIdx} className="text-xs text-zinc-300 py-1 font-sans">
                                        <span className="font-bold text-white font-mono text-[10px] bg-zinc-900 border border-zinc-800 px-1 py-0.5 rounded mr-1.5">{line.time}</span>
                                        <span className="font-bold text-zinc-400 mr-2">{line.speaker}:</span>
                                        <span>
                                          {parts.map((part, pIdx) => 
                                            part.toLowerCase() === searchLower ? (
                                              <mark key={pIdx} className="bg-yellow-500/35 text-white font-semibold rounded px-0.5">{part}</mark>
                                            ) : part
                                          )}
                                        </span>
                                      </div>
                                    );
                                  })}
                                </div>
                              </div>
                            ))}
                          </div>
                        );
                      })()
                    )}
                  </div>
                </div>
              </motion.div>
            )}

            {/* C. STATS & SUMMARY WEB LAB TAB */}
            {currentTab === "stats" && (
              <motion.div
                key="stats-tab"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                className="space-y-6 text-left"
              >
                {/* Upper averages stats grid */}
                {(() => {
                  const processedCalls = calls.filter(c => c.status === "Проанализирован");
                  const avgPoliteness = processedCalls.length > 0 
                    ? Math.round(processedCalls.reduce((sum, c) => sum + (c.metrics?.politeness || 0), 0) / processedCalls.length) 
                    : 96;
                  const avgCompliance = processedCalls.length > 0 
                    ? Math.round(processedCalls.reduce((sum, c) => sum + (c.metrics?.script_match || 0), 0) / processedCalls.length) 
                    : 91;
                  const avgSilence = processedCalls.length > 0 
                    ? Math.round(processedCalls.reduce((sum, c) => sum + (c.metrics?.silence_rate || 0), 0) / processedCalls.length) 
                    : 14;

                  return (
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 text-center">
                        <Smile className="w-5 h-5 text-zinc-400 mx-auto mb-1.5 animate-pulse" />
                        <span className="text-[10px] text-zinc-400 font-bold uppercase block tracking-wider">Ср. Вежливость</span>
                        <span className="text-2xl font-black text-white font-mono mt-1 block">{avgPoliteness}%</span>
                      </div>
                      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 text-center">
                        <Award className="w-5 h-5 text-zinc-400 mx-auto mb-1.5" />
                        <span className="text-[10px] text-zinc-400 font-bold uppercase block tracking-wider">Ср. Compliance</span>
                        <span className="text-2xl font-black text-white font-mono mt-1 block">{avgCompliance}%</span>
                      </div>
                      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 text-center">
                        <Activity className="w-5 h-5 text-zinc-400 mx-auto mb-1.5" />
                        <span className="text-[10px] text-zinc-400 font-bold uppercase block tracking-wider">Ср. Молчание</span>
                        <span className="text-2xl font-black text-white font-mono mt-1 block">{avgSilence}%</span>
                      </div>
                      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 text-center">
                        <Clock className="w-5 h-5 text-zinc-400 mx-auto mb-1.5" />
                        <span className="text-[10px] text-zinc-400 font-bold uppercase block tracking-wider">Всего сессий</span>
                        <span className="text-2xl font-black text-white font-mono mt-1 block">{calls.length + 1477}</span>
                      </div>
                    </div>
                  );
                })()}

                {/* Render central chart modules */}
                <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-1 shadow-md">
                  <div className="p-3 border-b border-zinc-850 flex items-center justify-between">
                    <span className="text-xs font-bold text-white uppercase tracking-wider font-mono pl-3">ОБЩАЯ СТАТИСТИКА И ДИНАМИКА ПОРТФЕЛЯ</span>
                    <span className="text-[10px] text-zinc-400 font-bold font-mono pr-3">ОБРАБОТКА В РЕАЛЬНОМ ВРЕМЕНИ</span>
                  </div>
                  <StatsCharts />
                </div>

                {/* Script failure points details panel */}
                <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 shadow-md">
                  <div className="flex items-center gap-2 mb-4">
                    <ShieldAlert className="w-5 h-5 text-white" />
                    <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono">РЕЕСТР КРИТИЧЕСКИХ ОШИБОК ОПЕРАТОРОВ</h3>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-xs text-left text-zinc-300">
                      <thead>
                        <tr className="border-b border-zinc-800 text-[10px] text-zinc-400 font-bold uppercase tracking-wider font-mono">
                          <th className="py-2.5 px-3">Тип Нарушения стандартов</th>
                          <th className="py-2.5 px-3">Кол-во инцидентов / Частота</th>
                          <th className="py-2.5 px-3">Влияние на ИИ-оценку</th>
                          <th className="py-2.5 px-3">Текущий Тренд</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-zinc-850">
                        {[
                          { error: "Отсутствие предложения альтернатив / Апсейла", count: "42 звонка (34%)", impact: "-15%", trend: "Растет ↗" },
                          { error: "Нарушение скрипта приветствия (название бренда)", count: "21 звонок (17%)", impact: "-8%", trend: "Снижается ↘" },
                          { error: "Завышенные паузы тишины (>5 секунд)", count: "14 звонков (11%)", impact: "-12%", trend: "Стабильно →" },
                          { error: "Некорректный увод конфликта (тон перебивания)", count: "6 звонков (5%)", impact: "-25%", trend: "Снижается ↘" }
                        ].map((item, idx) => (
                          <tr key={idx} className="hover:bg-zinc-950/40">
                            <td className="py-3 px-3 font-semibold text-white font-sans">{item.error}</td>
                            <td className="py-3 px-3 font-mono font-medium">{item.count}</td>
                            <td className="py-3 px-3 font-mono text-zinc-400 font-bold">{item.impact}</td>
                            <td className="py-3 px-3">
                              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                item.trend.includes("Снижается") ? "bg-emerald-500/10 text-emerald-400" :
                                item.trend.includes("Растет") ? "bg-rose-500/10 text-rose-400" : "bg-zinc-800 text-zinc-300"
                              }`}>
                                {item.trend}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

              </motion.div>
            )}

            {/* 2. OPERATORS COMPLIANCE TAB */}
            {currentTab === "users" && (
              <motion.div
                key="operators-tab"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                className="space-y-6 text-left"
              >
                <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 shadow-md space-y-6">
                  <div>
                    <h3 className="text-base font-bold text-white flex items-center gap-2">
                      <Users className="w-5 h-5 text-white" />
                      Рейтинг операторов отдела продаж
                    </h3>
                    <p className="text-xs text-zinc-400 mt-1">Средняя эффективность следования скрипту продаж и индекс вежливости операторов</p>
                  </div>

                  {/* Simulated Operators List */}
                  <div className="space-y-4">
                    {[
                      { name: "Александр Кузнецов", score: 95, calls: 412, polarity: "98% Позитив", status: "В сети" },
                      { name: "Дмитрий Смирнов", score: 88, calls: 389, polarity: "92% Позитив", status: "Перерыв" },
                      { name: "Анна Иванова", score: 80, calls: 320, polarity: "95% Позитив", status: "В сети" },
                      { name: "Мария Попова", score: 92, calls: 284, polarity: "90% Позитив", status: "Вышла" }
                    ].map((op, idx) => (
                      <div key={idx} className="bg-zinc-950 border border-zinc-850 rounded-xl p-4 flex flex-col md:flex-row items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center text-white text-xs font-bold font-mono">
                            {op.name.split(" ").map(n=>n[0]).join("")}
                          </div>
                          <div>
                            <span className="text-sm font-semibold text-white block">{op.name}</span>
                            <span className="text-[10px] text-zinc-400 font-medium font-sans">Статус: {op.status} • {op.calls} звонков в архиве</span>
                          </div>
                        </div>

                        {/* Metrical bar indicators */}
                        <div className="flex items-center gap-6">
                          <div className="text-right">
                            <span className="text-xs text-zinc-400 block font-semibold">Вежливость:</span>
                            <span className="text-xs font-bold text-white">{op.polarity}</span>
                          </div>
                          <div>
                            <span className="text-xs text-zinc-400 block mb-1 font-semibold">Скрипт соответствия:</span>
                            <div className="flex items-center gap-2">
                              <div className="w-24 h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                                <div className="bg-white h-full" style={{ width: `${op.score}%` }} />
                              </div>
                              <span className="text-xs font-mono font-bold text-white">{op.score}%</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                </div>
              </motion.div>
            )}

            {/* 3. PLATFORM CONFIG LAB TAB */}
            {currentTab === "settings" && (
              <motion.div
                key="settings-tab"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                className="space-y-6 text-left"
              >
                <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 shadow-md space-y-6 max-w-2xl">
                  <div>
                    <h3 className="text-base font-bold text-white flex items-center gap-2">
                      <Settings className="w-5 h-5 text-white" />
                      Настройки речевой аналитики CallInsight
                    </h3>
                    <p className="text-xs text-zinc-400 mt-1">Конфигурация пороговых значений ИИ-оценок и параметров транскрибации речи</p>
                  </div>

                  {/* Settings Sliders */}
                  <div className="space-y-5 border-t border-zinc-800 pt-5">
                    {/* compliance */}
                    <div>
                      <div className="flex justify-between text-xs font-semibold text-zinc-300 mb-1.5">
                        <span>Порог соответствия скрипту (Compliance):</span>
                        <span className="text-white font-mono">{complianceThreshold}%</span>
                      </div>
                      <input 
                        type="range" 
                        min="50" 
                        max="100" 
                        value={complianceThreshold} 
                        onChange={(e)=>setComplianceThreshold(Number(e.target.value))}
                        className="w-full accent-white bg-zinc-800 h-1.5 rounded-lg appearance-none cursor-pointer"
                      />
                      <p className="text-[10px] text-zinc-500 mt-1.5">Минимальный процент следования скрипту, ниже которого супервизор получает уведомление.</p>
                    </div>

                    {/* politeness */}
                    <div>
                      <div className="flex justify-between text-xs font-semibold text-zinc-300 mb-1.5">
                        <span>Минимальный индекс вежливости оператора:</span>
                        <span className="text-white font-mono">{politenessThreshold}%</span>
                      </div>
                      <input 
                        type="range" 
                        min="50" 
                        max="100" 
                        value={politenessThreshold} 
                        onChange={(e)=>setPolitenessThreshold(Number(e.target.value))}
                        className="w-full accent-white bg-zinc-800 h-1.5 rounded-lg appearance-none cursor-pointer"
                      />
                    </div>

                    {/* active LLM */}
                    <div className="border-t border-zinc-800 pt-4 mt-2">
                      <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2.5">
                        ИИ Двигатель транскрибации
                      </h4>
                      <div className="bg-zinc-950 rounded-xl p-4 border border-zinc-850 space-y-3.5">
                        <div className="flex items-center justify-between">
                          <div>
                            <span className="text-xs font-bold text-white block">Использовать Gemini 2.5 Flash API</span>
                            <span className="text-[10px] text-zinc-400">Автоматически анализирует звонки через безопасные внешние прокси-порты</span>
                          </div>
                          <div className="w-10 h-6 rounded-full bg-white flex items-center px-1 cursor-pointer">
                            <div className="w-4 h-4 rounded-full bg-black ml-auto" />
                          </div>
                        </div>

                        <div className="flex items-center gap-2 text-[10px] bg-zinc-900 border border-zinc-800 rounded p-2 text-zinc-400">
                          <Database className="w-4.5 h-4.5 text-white flex-shrink-0" />
                          <span>Объединенный ключ API зашифрован и безопасно поставляется из Secrets-панели Google Cloud Run.</span>
                        </div>
                      </div>
                    </div>

                    {/* server settings and public url */}
                    <div className="border-t border-zinc-800 pt-5 mt-4 space-y-4">
                      <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">
                        Глобальный публичный URL и Запуск сервера
                      </h4>
                      
                      {/* Active host representation */}
                      <div className="bg-zinc-950 rounded-xl p-4 border border-zinc-850 space-y-3.5">
                        <div className="flex items-center gap-3">
                          <Globe className="w-5 h-5 text-emerald-400 animate-pulse" />
                          <div>
                            <span className="text-xs font-bold text-white block">Статус облачного сервера: АКТИВЕН (ОНЛАЙН)</span>
                            <span className="text-[10px] text-zinc-400">Полноценный full-stack сервер Node Express + Vite успешно развернут</span>
                          </div>
                        </div>

                        <div className="space-y-2.5 mt-2">
                          <div className="flex flex-col gap-1.5">
                            <span className="text-[10px] text-zinc-400 font-semibold font-sans">1. Текущий активный URL веб-сервера:</span>
                            <div className="flex items-center gap-2">
                              <input 
                                type="text"
                                readOnly
                                value={typeof window !== 'undefined' ? window.location.origin : 'https://ais-dev-bi4g6j5ez5isnetcc7d7rn-213564513688.europe-west2.run.app'}
                                className="bg-zinc-900 border border-zinc-800 rounded-lg text-[11px] font-mono px-3 py-1.5 text-zinc-300 flex-1 focus:outline-none focus:border-zinc-700 select-all"
                              />
                              <button 
                                onClick={() => handleCopyToClipboard(typeof window !== 'undefined' ? window.location.origin : 'https://ais-dev-bi4g6j5ez5isnetcc7d7rn-213564513688.europe-west2.run.app', "Текущий URL")}
                                className="bg-zinc-850 hover:bg-zinc-800 border border-zinc-750 text-white p-2 rounded-lg transition-colors cursor-pointer"
                                title="Копировать URL"
                              >
                                {copiedText === (typeof window !== 'undefined' ? window.location.origin : 'https://ais-dev-bi4g6j5ez5isnetcc7d7rn-213564513688.europe-west2.run.app') ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                              </button>
                            </div>
                          </div>
                          
                          <div className="flex flex-col gap-1.5">
                            <span className="text-[10px] text-zinc-400 font-semibold font-sans">2. Постоянная Shared-ссылка для клиентов:</span>
                            <div className="flex items-center gap-2">
                              <input 
                                type="text"
                                readOnly
                                value="https://ais-pre-bi4g6j5ez5isnetcc7d7rn-213564513688.europe-west2.run.app"
                                className="bg-zinc-900 border border-zinc-800 rounded-lg text-[11px] font-mono px-3 py-1.5 text-zinc-300 flex-1 focus:outline-none focus:border-zinc-700 select-all"
                              />
                              <button 
                                onClick={() => handleCopyToClipboard("https://ais-pre-bi4g6j5ez5isnetcc7d7rn-213564513688.europe-west2.run.app", "Совместная ссылка")}
                                className="bg-zinc-850 hover:bg-zinc-800 border border-zinc-750 text-white p-2 rounded-lg transition-colors cursor-pointer"
                                title="Копировать Shared Ссылку"
                              >
                                {copiedText === "https://ais-pre-bi4g6j5ez5isnetcc7d7rn-213564513688.europe-west2.run.app" ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Local host terminal guide */}
                      <div className="bg-zinc-950 rounded-xl p-4 border border-zinc-850 space-y-3">
                        <div className="flex items-center gap-3">
                          <Terminal className="w-5 h-5 text-white" />
                          <div>
                            <span className="text-xs font-bold text-white block">Локальный запуск на вашей машине с внешним доступом</span>
                            <span className="text-[10px] text-zinc-400">Инструкция по развертыванию этого же сервера локально и пробросу его в публичную сеть</span>
                          </div>
                        </div>

                        <div className="space-y-4 pt-1 font-sans">
                          {/* Step 1 */}
                          <div className="space-y-1.5">
                            <div className="text-[10px] text-zinc-400 font-bold uppercase">
                              <span>Шаг 1: Скачайте ZIP-архив проекта (Settings → Export to ZIP) и установите зависимости</span>
                            </div>
                            <div className="flex items-center justify-between bg-zinc-900 border border-zinc-800 px-3 py-2 rounded-lg font-mono text-[11px] text-zinc-300">
                              <code>npm install</code>
                              <button 
                                onClick={() => handleCopyToClipboard("npm install", "npm install")}
                                className="text-zinc-500 hover:text-white transition-colors"
                              >
                                {copiedText === "npm install" ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                              </button>
                            </div>
                          </div>

                          {/* Step 2 */}
                          <div className="space-y-1.5">
                            <div className="text-[10px] text-zinc-400 font-bold uppercase">
                              <span>Шаг 2: Запустите локальный full-stack сервер (порт 3000)</span>
                            </div>
                            <div className="flex items-center justify-between bg-zinc-900 border border-zinc-800 px-3 py-2 rounded-lg font-mono text-[11px] text-zinc-300">
                              <code>npm run dev</code>
                              <button 
                                onClick={() => handleCopyToClipboard("npm run dev", "npm run dev")}
                                className="text-zinc-500 hover:text-white transition-colors"
                              >
                                {copiedText === "npm run dev" ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                              </button>
                            </div>
                          </div>

                          {/* Step 3 */}
                          <div className="space-y-2">
                            <span className="text-[10px] text-zinc-400 font-bold uppercase block">Шаг 3: Выведите сервер в глобальную сеть (Генерация публичного URL)</span>
                            <p className="text-[10px] text-zinc-400 leading-relaxed font-sans">
                              Используйте любой бесплатный инструмент на выбор для туннелирования локального порта 3000 на стабильный публичный URL-адрес:
                            </p>
                            
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                              {/* Option A: Cloudflared */}
                              <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-2.5 space-y-1.5 text-left">
                                <span className="text-[10px] font-bold text-white block">Вариант А: Cloudflared (Для всех ОС)</span>
                                <div className="flex items-center justify-between bg-zinc-950 border border-zinc-805 px-2 py-1.5 rounded text-[10px] font-mono text-zinc-300">
                                  <code className="truncate max-w-[150px]">npx @cloudflare/cloudflared tunnel --url http://localhost:3000</code>
                                  <button 
                                    onClick={() => handleCopyToClipboard("npx @cloudflare/cloudflared tunnel --url http://localhost:3000", "Cloudflared")}
                                    className="text-zinc-500 hover:text-white transition-colors flex-shrink-0 ml-1"
                                  >
                                    {copiedText === "npx @cloudflare/cloudflared tunnel --url http://localhost:3000" ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                                  </button>
                                </div>
                              </div>

                              {/* Option B: Localtunnel */}
                              <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-2.5 space-y-1.5 text-left">
                                <span className="text-[10px] font-bold text-white block">Вариант Б: Localtunnel</span>
                                <div className="flex items-center justify-between bg-zinc-950 border border-zinc-805 px-2 py-1.5 rounded text-[10px] font-mono text-zinc-300">
                                  <code className="truncate max-w-[150px]">npx localtunnel --port 3000</code>
                                  <button 
                                    onClick={() => handleCopyToClipboard("npx localtunnel --port 3000", "Localtunnel")}
                                    className="text-zinc-500 hover:text-white transition-colors flex-shrink-0 ml-1"
                                  >
                                    {copiedText === "npx localtunnel --port 3000" ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                                  </button>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="border-t border-zinc-800 pt-4.5 flex items-center justify-end gap-3.5">
                    <button 
                      onClick={() => showToast("Настройки успешно применены!", "success")}
                      className="px-5 py-2.5 bg-white hover:bg-zinc-200 text-black text-xs font-bold rounded-lg transition-colors cursor-pointer border border-zinc-300"
                    >
                      Сохранить настройки
                    </button>
                  </div>

                </div>
              </motion.div>
            )}

          </AnimatePresence>
        </div>

      </div>

      {/* 3. Global KPI metric Detail Modal popup overlay */}
      <AnimatePresence>
        {isDetailModalOpen && (
          <DetailModal 
            call={selectedCallForModal}
            onClose={() => setIsDetailModalOpen(false)}
          />
        )}
      </AnimatePresence>

    </div>
  );
}
