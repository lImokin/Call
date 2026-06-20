export interface TranscriptLine {
  speaker: "Оператор" | "Клиент";
  time: string;
  text: string;
}

export interface CallMetrics {
  politeness: number;
  script_match: number;
  silence_rate: number;
  speech_pacing: string;
}

export interface Call {
  id: string;
  name: string;
  date: string;
  duration: string;
  status: "Проанализирован" | "Обрабатывается" | "Ошибка" | "В очереди";
  rating: number;
  sentiment: "Позитивный" | "Нейтральный" | "Негативный";
  tags: string[];
  summary: string;
  key_topics: string;
  transcript: TranscriptLine[];
  metrics: CallMetrics;
  action_items: string[];
}
