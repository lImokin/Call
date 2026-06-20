import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// In-memory persistent database for analyzed calls
let callsDatabase = [
  {
    id: "call-1",
    name: "Разговор с Клиентом.mp3",
    date: "20 мая 2024, 14:32",
    duration: "05:23",
    status: "Проанализирован",
    rating: 4.8,
    sentiment: "Позитивный",
    tags: ["Тарифы для бизнеса", "Новый клиент", "Коммерческое предложение"],
    summary: "Клиент интересовался тарифом для бизнеса с объёмом звонков 1000-1500 минут в месяц. Оператор рассказал о доступных тарифах и договорился отправить коммерческое предложение на почту клиента.",
    key_topics: "Клиент ищет корпоративное решение для своего отдела продаж. Озвучен бюджет и требования к записи разговоров. Согласован тариф 'Бизнес Плюс' с включенным пакетом минут и AI-аналитикой.",
    transcript: [
      { speaker: "Оператор", time: "00:00", text: "Добрый день! Компания CallInsight, меня зовут Александр. Чем я могу помочь?" },
      { speaker: "Клиент", time: "00:03", text: "Здравствуйте! Меня интересует тариф для бизнеса, мы расширяем отдел продаж." },
      { speaker: "Оператор", time: "00:07", text: "Конечно, с радостью расскажу подробнее. Подскажите, какой у вас примерный объём звонков в месяц?" },
      { speaker: "Клиент", time: "00:12", text: "Примерно 1000-1500 минут на каждого сотрудника, всего у нас 5 человек в отделе." },
      { speaker: "Оператор", time: "00:18", text: "Отлично. Для команды из пяти человек идеальным выбором будет пакет 'Бизнес Плюс'. В него входят безлимитные звонки по региону, интеграция с CRM-системой и автоматическая запись." },
      { speaker: "Клиент", time: "00:27", text: "А запись разговоров входит в стоимость или нужно доплачивать?" },
      { speaker: "Оператор", time: "00:30", text: "Она уже включена в этот тариф, равно как и базовые функции речевой аналитики. Вам также будет доступен личный кабинет с подробной статистикой." },
      { speaker: "Клиент", time: "00:38", text: "Звучит очень хорошо. Можете прислать мне на почту коммерческое предложение с подробным расчетом?" },
      { speaker: "Оператор", time: "00:43", text: "Да, конечно. Назовите, пожалуйста, ваш электронный адрес и контактный номер телефона." },
      { speaker: "Клиент", time: "00:48", text: "Почта: info@salescorp.ru, телефон этот же, с которого я звоню, зовут меня Михаил." },
      { speaker: "Оператор", time: "00:54", text: "Принято, Михаил. Буквально в течение 10 минут подготовлю и отправлю вам все материалы. Будут ли у вас еще вопросы?" },
      { speaker: "Клиент", time: "01:01", text: "Нет, пока всё понятно. Спасибо за оперативность!" },
      { speaker: "Оператор", time: "01:03", text: "Рад был помочь! Всего доброго, до свидания." }
    ],
    metrics: {
      politeness: 98,
      script_match: 95,
      silence_rate: 12,
      speech_pacing: "Умеренный"
    },
    action_items: [
      "Отправить коммерческое предложение на info@salescorp.ru в течение 10 минут",
      "Запланировать повторный звонок Михаилу через 2 дня для получения обратной связи",
      "Вручную проверить сопряжение с CRM при регистрации нового личного кабинета"
    ]
  },
  {
    id: "call-2",
    name: "Звонок_001.mp3",
    date: "20 мая 2024, 12:11",
    duration: "08:47",
    status: "Проанализирован",
    rating: 4.5,
    sentiment: "Нейтральный",
    tags: ["Техподдержка", "Сбой настроек", "Успешное решение"],
    summary: "Обращение клиента по поводу некорректной авторизации в личном кабинете. Оператор оперативно сбросил сессию, помог сменить пароль и проконтролировал успешный вход.",
    key_topics: "Клиент жалуется на ошибку 503 при попытке входа. Оператор проверил статус сервера, идентифицировал блокировку по IP из-за нескольких неверных попыток ввода, разблокировал учетную запись.",
    transcript: [
      { speaker: "Оператор", time: "00:00", text: "Служба технической поддержки, Дмитрий. Здравствуйте." },
      { speaker: "Клиент", time: "00:04", text: "Алло, здравствуйте. Я не могу зайти в личный кабинет, выдает какую-то ошибку авторизации." },
      { speaker: "Оператор", time: "00:10", text: "Понял вашу проблему, давайте разберемся. Назовите ваш логин или номер договора." },
      { speaker: "Клиент", time: "00:15", text: "Договор номер 844321, логин ivanov_tech." }
    ],
    metrics: {
      politeness: 92,
      script_match: 88,
      silence_rate: 22,
      speech_pacing: "Умеренный"
    },
    action_items: [
      "Проверить логи безопасности системы по IP клиента",
      "Отправить инструкцию по восстановлению пароля в случае повторных сбоев"
    ]
  },
  {
    id: "call-3",
    name: "Клиент_Иванов.wav",
    date: "19 мая 2024, 18:20",
    duration: "12:15",
    status: "Обрабатывается",
    rating: 0,
    sentiment: "Нейтральный",
    tags: ["Рекламация", "Задержка доставки"],
    summary: "Звонок находится в процессе анализа. ИИ декодирует аудиопоток...",
    key_topics: "Ожидается обработка...",
    transcript: [],
    metrics: {
      politeness: 0,
      script_match: 0,
      silence_rate: 0,
      speech_pacing: "Не определено"
    },
    action_items: []
  },
  {
    id: "call-4",
    name: "Входящий звонок.m4a",
    date: "19 мая 2024, 11:05",
    duration: "03:42",
    status: "Проанализирован",
    rating: 4.2,
    sentiment: "Нейтральный",
    tags: ["Запрос прайс-листа", "Оптовый заказ"],
    summary: "Клиент запрашивает прайс-лист на крупную партию кабелей. Оператор уточнил объемы и отправил общую брошюру цен, пообещав связаться после согласования скидки с руководством.",
    key_topics: "Обсуждение оптовых поставок, сроки изготовления 14 дней, скидки при заказе от 500 тыс. рублей.",
    transcript: [
      { speaker: "Оператор", time: "00:00", text: "Отдел оптовых продаж, Анна. Добрый день!" },
      { speaker: "Клиент", time: "00:03", text: "Здравствуйте, Анна. Нам нужен кабель ВВГнг-LS, около двух километров. Хотели бы получить скидку за объем." }
    ],
    metrics: {
      politeness: 95,
      script_match: 80,
      silence_rate: 15,
      speech_pacing: "Быстрый"
    },
    action_items: [
      "Рассчитать индивидуальную скидку на 2 км кабеля ВВГнг-LS",
      "Отправить согласованные цены клиенту"
    ]
  },
  {
    id: "call-5",
    name: "Консультация по тарифу.mp3",
    date: "18 мая 2024, 16:45",
    duration: "07:31",
    status: "Проанализирован",
    rating: 4.7,
    sentiment: "Позитивный",
    tags: ["Консультация", "Подключение услуг", "Довольный клиент"],
    summary: "Клиент выбирает между тарифами 'Стандарт' и 'Профессиональный'. Оператор подробно разобрал отличия в лимитах и дополнительных фичах, после чего клиент выбрал 'Профессиональный'.",
    key_topics: "Консультация по возможностям АТС, распределение звонков по отделам (IVR), интеграция с Telegram.",
    transcript: [
      { speaker: "Оператор", time: "00:00", text: "Здравствуйте! Это CallInsight. Чем могу помочь?" },
      { speaker: "Клиент", time: "00:04", text: "Добрый день. Выбираю тариф АТС для интернет-магазина. Можете объяснить разницу?" }
    ],
    metrics: {
      politeness: 100,
      script_match: 90,
      silence_rate: 8,
      speech_pacing: "Умеренный"
    },
    action_items: [
      "Выставить счет за тариф 'Профессиональный'",
      "Подключить модуль IVR и настроить сценарий переадресации"
    ]
  }
];

// Lazily initialize Gemini Client
let geminiAI: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  if (!geminiAI) {
    const key = process.env.GEMINI_API_KEY;
    if (key && key !== "MY_GEMINI_API_KEY") {
      geminiAI = new GoogleGenAI({
        apiKey: key,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          }
        }
      });
    }
  }
  return geminiAI;
}

// 1. API: Get all calls
app.get("/api/calls", (req, res) => {
  res.json(callsDatabase);
});

// 2. API: Delete call
app.delete("/api/calls/:id", (req, res) => {
  const { id } = req.params;
  callsDatabase = callsDatabase.filter(c => c.id !== id);
  res.json({ success: true, message: `Call ${id} deleted` });
});

// 3. API: Analyze Call (Generates smart dialogue + comprehensive metrics via Gemini)
app.post("/api/analyze-call", async (req, res) => {
  try {
    const { fileName, fileSize, customPrompt } = req.body;
    if (!fileName) {
      return res.status(400).json({ error: "fileName is required" });
    }

    const aiClient = getGeminiClient();
    
    // Fallback static prompt response if Gemini key is missing/placeholder
    if (!aiClient) {
      console.log("Gemini API Key missing or default placeholder. Using high-quality mock call simulation.");
      // Create a nice mock call
      const generatedId = "call-" + Date.now();
      const newCall = {
        id: generatedId,
        name: fileName,
        date: new Date().toLocaleDateString("ru-RU", { day: 'numeric', month: 'long', year: 'numeric' }) + ", " + new Date().toLocaleTimeString("ru-RU", { hour: '2-digit', minute: '2-digit' }),
        duration: "04:12",
        status: "Проанализирован",
        rating: 4.6,
        sentiment: "Позитивный",
        tags: ["Новый звонок", "Консультация", "ИИ-Генерация"],
        summary: "Автоматически симулированный звонок. Клиент обратился с вопросом по продукту " + (customPrompt || "через форму на сайте") + ". Оператор дал развернутую консультацию.",
        key_topics: "Обсуждение продукта, ответы на вопросы, фиксация контактных данных.",
        transcript: [
          { speaker: "Оператор", time: "00:00", text: "Здравствуйте! Благодарим за звонок в нашу компанию. Чем могу вам помочь?" },
          { speaker: "Клиент", time: "00:04", text: "Добрый день. Нашел ваш сайт " + fileName + ". Хотел узнать условия сотрудничества." },
          { speaker: "Оператор", time: "00:10", text: "С удовольствием подскажу! У нас гибкие тарифы и индивидуальный подход к каждому проекту." },
          { speaker: "Клиент", time: "00:16", text: "Супер, отправьте условия мне на почту, пожалуйста." },
          { speaker: "Оператор", time: "00:20", text: "Да, конечно. Подскажите вашу электронную почту." },
          { speaker: "Клиент", time: "00:25", text: "test@mail.ru, спасибо." },
          { speaker: "Оператор", time: "00:29", text: "Отправил! Хорошего дня." }
        ],
        metrics: {
          politeness: 96,
          script_match: 92,
          silence_rate: 10,
          speech_pacing: "Умеренный"
        },
        action_items: [
          "Отправить презентацию на test@mail.ru",
          "Зафиксировать контакт в CRM-системе"
        ]
      };
      
      callsDatabase.unshift(newCall);
      return res.json(newCall);
    }

    // Gemini API is available! Let's build a powerful request to gemini-3.5-flash
    const prompt = `
      Ты — интеллектуальная речевая аналитика CallInsight на базе ИИ.
      Пользователь загрузил аудиофайл с записью телефонного звонка: "${fileName}" (размер: ${fileSize || "неизвестно"}).
      Дополнительные инструкции/контекст от пользователя: "${customPrompt || "нет"}"
      
      Сгенерируй полноценный, интересный, реалистичный разговор в текстовом формате между Оператором и Клиентом в сфере бизнеса, затронутой в имени файла или контексте.
      Общение обязательно должно вестись на вежливом русском языке, отражая реальную ситуацию.
      Длина разговора должна быть не менее 7-10 реплик.
      
      Верни подробный структурированный JSON-ответ строго по указанной схеме. Не добавляй никакого markdown-текста, кроме JSON-кода.
      
      JSON схема ответа:
      {
        "name": "оригинальное имя файла, например 'Разговор.mp3'",
        "duration": "формат MM:SS длительности разговора, например '03:15'",
        "rating": число от 1.0 до 5.0 (оценка качества звонка ИИ),
        "sentiment": "строка, строго одна из: 'Позитивный', 'Нейтральный', 'Негативный'",
        "tags": [массив из 2-4 ключевых тегов разговора на русском, например ["Продажи", "Скидка"]],
        "summary": "краткое ИИ-резюме звонка (AI-сводка) на русском языке (2-3 предложения)",
        "key_topics": "подробное описание ключевых тем, возражений, договоренностей на русском языке",
        "transcript": [
          {
            "speaker": "строка, строго 'Оператор' или 'Клиент'",
            "time": "формат времени MM:SS реплики",
            "text": "текст реплики на русском языке"
          }
        ],
        "metrics": {
          "politeness": число от 0 до 100 (вежливость оператора),
          "script_match": число от 0 до 100 (следование скрипту продаж/поддержки),
          "silence_rate": число от 0 до 100 (процент пауз/молчания),
          "speech_pacing": "строка, одна из: 'Умеренный', 'Быстрый', 'Медленный'"
        },
        "action_items": [массив конкретных задач/следующих шагов для оператора по результатам звонка]
      }
    `;

    console.log("Calling Gemini API with prompt length:", prompt.length);

    const response = await aiClient.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            duration: { type: Type.STRING },
            rating: { type: Type.NUMBER },
            sentiment: { type: Type.STRING },
            tags: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            summary: { type: Type.STRING },
            key_topics: { type: Type.STRING },
            transcript: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  speaker: { type: Type.STRING },
                  time: { type: Type.STRING },
                  text: { type: Type.STRING }
                },
                required: ["speaker", "time", "text"]
              }
            },
            metrics: {
              type: Type.OBJECT,
              properties: {
                politeness: { type: Type.NUMBER },
                script_match: { type: Type.NUMBER },
                silence_rate: { type: Type.NUMBER },
                speech_pacing: { type: Type.STRING }
              },
              required: ["politeness", "script_match", "silence_rate", "speech_pacing"]
            },
            action_items: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            }
          },
          required: ["name", "duration", "rating", "sentiment", "tags", "summary", "key_topics", "transcript", "metrics", "action_items"]
        }
      }
    });

    const resultText = response.text;
    if (!resultText) {
      throw new Error("Empty response from Gemini API");
    }

    const jsonParsed = JSON.parse(resultText);

    // Prepare complete item for DB
    const generatedId = "call-" + Date.now();
    const newCall = {
      id: generatedId,
      name: jsonParsed.name || fileName,
      date: new Date().toLocaleDateString("ru-RU", { day: 'numeric', month: 'long', year: 'numeric' }) + ", " + new Date().toLocaleTimeString("ru-RU", { hour: '2-digit', minute: '2-digit' }),
      duration: jsonParsed.duration || "03:45",
      status: "Проанализирован",
      rating: Number(jsonParsed.rating) || 4.5,
      sentiment: jsonParsed.sentiment || "Нейтральный",
      tags: jsonParsed.tags || ["ИИ-Анализ"],
      summary: jsonParsed.summary || "Звонок успешно обработан речевой аналитикой.",
      key_topics: jsonParsed.key_topics || "Детали звонка.",
      transcript: jsonParsed.transcript || [
        { speaker: "Оператор", time: "00:00", text: "Здравствуйте!" },
        { speaker: "Клиент", time: "00:05", text: "Добрый день!" }
      ],
      metrics: {
        politeness: jsonParsed.metrics?.politeness ?? 95,
        script_match: jsonParsed.metrics?.script_match ?? 85,
        silence_rate: jsonParsed.metrics?.silence_rate ?? 15,
        speech_pacing: jsonParsed.metrics?.speech_pacing ?? "Умеренный"
      },
      action_items: jsonParsed.action_items || ["Проработать возражения клиента"]
    };

    callsDatabase.unshift(newCall);
    res.json(newCall);

  } catch (error: any) {
    console.error("Error analyzing call:", error);
    res.status(500).json({ error: error.message || "Failed to analyze call" });
  }
});

// Serve static assets and handle Vite dev middleware
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
