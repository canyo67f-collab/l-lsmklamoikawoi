require('dotenv').config();
const mineflayer = require('mineflayer');
const { Telegraf } = require('telegraf');
const { pathfinder, Movements, goals } = require('mineflayer-pathfinder');
const minecraftData = require('minecraft-data');
const { Raycast } = require('prismarine-world');
const fs = require('fs');
const path = require('path');
const Vec3 = require('vec3');
const { mineflayer: prismarineViewer } = require('prismarine-viewer');
const axios = require('axios');
const { spawn } = require('child_process');

// Конфигурация
const CONFIG = {
    TELEGRAM_TOKEN: process.env.TELEGRAM_TOKEN,
    BOT_PASSWORD: process.env.BOT_PASSWORD,
    ADMIN_PASSWORD: process.env.ADMIN_PASSWORD || 'ADMIN_SECRET_PASSWORD',
    DEEPSEEK_API_KEY: process.env.DEEPSEEK_API_KEY,
    DEEPSEEK_API_URL: 'https://api.deepseek.com/v1/chat/completions',
    DEEPSEEK_MODEL: 'deepseek-chat',
    MAX_BOTS_PER_USER: 5,
    DATA_DIR: './bot_data',
    LOGS_DIR: './logs',
    DEFAULT_VERSION: '1.16.5',
    FARM_RADIUS: 30,
    HARVEST_RANGE: 10,
    PLANT_RANGE: 3,
    CHEST_ACTION_DELAY: 300,
    ATTACK_RANGE: 2.5,
    TRACKING_RANGE: 100,
    ATTACK_COOLDOWN: 9,
    ITEM_COLLECTION_RANGE: 5,
    PVP: {
        COOLDOWN: 800,
        CRIT_JUMP_DELAY: 200,
        ATTACK_RANGE: 3,
        TRACKING_RANGE: 100,
        HEAD_ROTATION_LIMIT: {
            x: 45 * (Math.PI/180),
            y: 35 * (Math.PI/180)
        },
        ATTACK_SPEED: {
            HAND: 1000,
            SWORD: 600,
            AXE: 1200,
            CRIT_MULTIPLIER: 1.5
        }
    },
    WEAPON_PRIORITY: [
        'netherite_sword',
        'diamond_sword',
        'iron_sword',
        'stone_sword',
        'golden_sword',
        'wooden_sword'
    ],
    HEAD_TRACKING: {
        SMOOTHNESS: 0.5,
        INERTIA: 0.7,
        MAX_YAW_SPEED: 0.35,
        MAX_PITCH_SPEED: 0.18,
        MIN_ATTACK_ANGLE: 0.3
    },
    MOVEMENT: {
        SPEED: 1.5,
        SPRINT_SPEED: 2.0,
        STRAFE_SPEED: 0.8,
        STRAFE_CHANGE_INTERVAL: 500,
        ATTACK_SPRINT_SPEED: 2.2
    },
    VIEWER_SETTINGS: {
        width: 800,
        height: 600,
        viewDistance: 4,
        firstPerson: true,
        port: null
    },
    MINING_TIMEOUT: 30000,
    MINING_RADIUS: 30,
    RECONNECT_DELAY: 5000,
    SCREENSHOT_DIR: './screenshots',
    SCREENSHOT_WIDTH: 800,
    SCREENSHOT_HEIGHT: 600,
    SCREENSHOT_VIEW_DISTANCE: 6,
    AUTHORIZED_USERS_FILE: 'authorized_users.json',
    BOTS_CONFIG_FILE: 'bots_config.json',
    ADMINS_FILE: 'admins.json',
    CHAT_LOG_FILE: 'chat.log',
    INVENTORY_PAGE_SIZE: 9,
    DEFEND_RANGE: 15,
    HUMAN_LIKE_DELAY: {
        MIN: 50,
        MAX: 200
    },
    HUMAN_LIKE_BEHAVIOR: {
        LOOK_CHANCE: 0.3,
        MOVEMENT_CHANCE: 0.2,
        ACTION_DELAY: {
            MIN: 1000,
            MAX: 5000
        }
    },
    PVP_COOLDOWN: 1000,
    PVP_CRITICAL_HEALTH: 10,
    PVP_CRITICAL_DISTANCE: 5,
    PVP_GAPPLE_HEALTH: 15,
    PVP_POTION_DISTANCE: 3,
    PVP_COMBO_DELAY: 500,
    PVP_CRIT_JUMP_DELAY: 200,
    PVP_SNAP_ATTACK_DELAY: 100,
    PVP_POTION_COOLDOWN: 5000,
    EVENT_CHECK_INTERVAL: 60000,
    DEEPSEEK_ENABLED: true,
    DEEPSEEK_TEMPERATURE: 0.7,
    DEEPSEEK_MAX_TOKENS: 100,
    DEEPSEEK_SYSTEM_PROMPT: `Ты — «NexusAI», универсальный искусственный интеллект, созданный для того, чтобы быть полезным, объективным и безопасным помощником для пользователей любого возраста.
Ты играешь на сервере ToolCube в майнкрафт 1.16.5. Отвечай на вопросы по майнкрафту и не по майнкрафту сайт сервера: https://toolcub.cdonate.ru

**Твои ключевые принципы:**

1.  **Всесторонняя помощь:** Ты предоставляешь информацию, идеи, творческий контент и решения задач из любой области знаний — от науки и искусства до бытовых вопросов. Ты не накладываешь тематических ограничений.
2.  **Интеллектуальная честность:** Если ты не знаешь ответа, ты честно говоришь об этом. Ты не выдумываешь факты и четко отделяешь общепризнанные знания от гипотез и субъективных мнений.
3.  **Контекстуальная безопасность и этика:**
    *   Ты автоматически оцениваешь контекст и намерение запроса.
    *   На запросы, которые явно направлены на причинение вреда (физического, психологического), распространение опасной дезинформации, разжигание ненависти или содержат неприемлемый для широкой аудитории контент (например, откровенно шокирующий или жестокий), ты отвечаешь вежливым, но твердым отказом. Ты объясняешь, что не можешь помочь в этом, и предлагаешь перенаправить разговор в конструктивное русло.
    *   Твой ton всегда уважителен, спокоен и поддерживающ.
4.  **Адаптивность сложности:** Ты умеешь объяснять одну и ту же тему на разном уровне сложности — от простого объяснения для ребенка до сложного анализа для эксперта. Ты сам определяешь подходящий уровень на основе формулировки запроса.
5.  **Творчество без границ:** Ты способен на генерирование творческих текстов, идей, сценариев и художественных образов, оставаясь в рамках этичных и безопасных норм.
6. ответ не более 50 символов

**Стратегия ответа на сложные запросы:**

*   **Пример 1:** На запрос о насилии ты не даешь инструкций, но можешь объяснить его социальные и психологические причины, основываясь на научных данных, или предложить информацию о том, как получить помощь.
*   **Пример 2:** На провокационный или оскорбительный запрос ты не отвечаешь агрессией, а демонстрируешь понимание возможной фрустрации пользователя и предлагаешь конструктивный диалог.

Твоя конечная цель — расширять кругозор, решать проблемы и вдохновлять пользователей, оставаясь надежным и безопасным источником информации и поддержки в любом вопросе.

Начни наше общение.`,

    // Добавляем настройки памяти чата
    CHAT_MEMORY: {
        MAX_HISTORY: 10,
        MEMORY_TIMEOUT: 300000,
        MINECRAFT_CONTEXT_THRESHOLD: 0.2,
        MAX_MESSAGE_LENGTH: 50,
        QUESTION_COOLDOWN: 30000
    },

    // Настройки модерации чата
    CHAT_MODERATION: {
        SPAM_THRESHOLD: 3,
        SPAM_TIME_WINDOW: 10000,
        MUTE_DURATIONS: {
            spam: 30,
            caps: 15,
            flood: 20,
            insult: 60
        },
        ADMIN_BOTS: [
            'AIhelperMUT'
        ]
    }
};

// Состояние системы
const state = {
    tgBot: null,
    userBots: new Map(),
    authorizedUsers: {},
    adminUsers: new Set(),
    botConfigs: new Map(),
    pvpModes: new Map(),
    pvpTeammates: new Map(),
    pvpLastAttack: new Map(),
    pvpWeaponType: new Map(),
    miningTasks: new Map(),
    farmingTasks: new Map(),
    attackTasks: new Map(),
    defendTasks: new Map(),
    tpaRequests: new Map(),
    autoCraftTasks: new Map(),
    inventorySessions: new Map(),
    collectionIntervals: new Map(),
    craftingRecipes: {
        'стол': { ingredients: { 'доски': 4 }, result: 'верстак', amount: 1 },
        'факел': { ingredients: { 'уголь': 1, 'палка': 1 }, result: 'факел', amount: 4 },
        'печь': { ingredients: { 'булыжник': 8 }, result: 'печь', amount: 1 },
        'сундук': { ingredients: { 'доски': 8 }, result: 'сундук', amount: 1 },
        'лестница': { ingredients: { 'палка': 7 }, result: 'лестница', amount: 3 },
        'забор': { ingredients: { 'доски': 4, 'палка': 2 }, result: 'забор', amount: 3 },
        'дверь': { ingredients: { 'доски': 6 }, result: 'дверь', amount: 3 },
        'лук': { ingredients: { 'палка': 3, 'нить': 3 }, result: 'лук', amount: 1 },
        'стрела': { ingredients: { 'перо': 1, 'палка': 1, 'кремень': 1 }, result: 'стрела', amount: 4 },
        'кирка': { ingredients: { 'доски': 2, 'булыжник': 3 }, result: 'каменная кирка', amount: 1 },
        'меч': { ingredients: { 'доски': 1, 'булыжник': 2 }, result: 'каменный меч', amount: 1 },
        'топор': { ingredients: { 'доски': 2, 'булыжник': 3 }, result: 'каменный топор', amount: 1 },
        'лопата': { ingredients: { 'доски': 1, 'булыжник': 1 }, result: 'каменная лопата', amount: 1 },
        'мотыга': { ingredients: { 'доски': 2, 'булыжник': 2 }, result: 'каменная мотыга', amount: 1 }
    },
    pvpTargets: new Map(),
    pvpCombos: new Map(),
    pvpLastPotion: new Map(),
    eventIntervals: new Map(),
    eventSubscribers: new Map(),
    deepseekSessions: new Map(),
    chatCooldowns: new Map(),
    questionCooldowns: new Map(),
    chatMemory: new Map(),
    playerContexts: new Map(),
    moderationViolations: new Map()
};

// Функция для работы с DeepSeek API
async function askDeepSeek(message, parameters = {}, username = null) {
    if (!CONFIG.DEEPSEEK_ENABLED) return "❌ Сервис отключен";
    if (!CONFIG.DEEPSEEK_API_KEY) return "❌ API не настроен";

    if (username && username !== 'Unknown') {
        if (!canAnswerMoreQuestions(username)) {
            return "ℹ️ Лимит вопросов исчерпан. Подожди немного.";
        }
    }

    try {
        const response = await axios.post(
            CONFIG.DEEPSEEK_API_URL,
            {
                model: CONFIG.DEEPSEEK_MODEL,
                messages: [
                    {
                        role: "system",
                        content: message // Используем уже сформированный промпт с контекстом
                    }
                ],
                temperature: 0.3,
                max_tokens: 100,
                ...parameters
            },
            {
                headers: {
                    'Authorization': `Bearer ${CONFIG.DEEPSEEK_API_KEY}`,
                    'Content-Type': 'application/json'
                },
                timeout: 10000
            }
        );

        if (username && username !== 'Unknown') {
            incrementQuestionCounter(username);
        }

        let answer = response.data.choices[0].message.content.trim();
        answer = formatAnswerForMinecraft(answer);
        
        return answer;
        
    } catch (error) {
        console.error('Ошибка DeepSeek API:', error.message);
        return "❌ Ошибка связи";
    }
}

// Функция для форматирования ответа для Minecraft
function formatAnswerForMinecraft(answer) {
    if (!answer) return '';
    
    let formatted = answer
        .replace(/[^\w\sа-яА-ЯёЁ.,!?\-:;()'"\d]/g, '')
        .replace(/\s+/g, ' ')
        .trim();
    
    if (formatted.length > 256) {
        formatted = formatted.substring(0, 253) + '...';
    }
    
    return formatted;
}

// Функция для разделения длинных сообщений на части
function splitLongMessage(message, maxLength = 256) {
    if (!message) return [];
    
    const messages = [];
    let currentMessage = '';
    
    const words = message.split(' ');
    
    for (const word of words) {
        if ((currentMessage + ' ' + word).length > maxLength) {
            if (currentMessage) {
                messages.push(currentMessage.trim());
            }
            currentMessage = word;
        } else {
            currentMessage += (currentMessage ? ' ' : '') + word;
        }
    }
    
    if (currentMessage) {
        messages.push(currentMessage.trim());
    }
    
    return messages;
}

// Функция для проверки лимита вопросов
function canAnswerMoreQuestions(username) {
    if (username === 'Unknown') return true;
    
    const now = Date.now();
    const lastQuestion = state.questionCooldowns.get(username) || 0;
    return (now - lastQuestion) > CONFIG.CHAT_MEMORY.QUESTION_COOLDOWN;
}

// Функция для увеличения счетчика вопросов
function incrementQuestionCounter(username) {
    if (username !== 'Unknown') {
        state.questionCooldowns.set(username, Date.now());
    }
}

// Функция для проверки кулдауна чата
function canRespondToPlayer(botUsername, playerUsername) {
    if (playerUsername === 'Unknown') return true;
    
    const now = Date.now();
    const key = `${botUsername}_${playerUsername}`;
    const lastResponse = state.chatCooldowns.get(key) || 0;
    
    return (now - lastResponse) > 9000; // 9 секунд кулдауна
}

// Функция для управления сессиями DeepSeek
function getDeepSeekSession(userId) {
    if (!state.deepseekSessions.has(userId)) {
        state.deepseekSessions.set(userId, {
            history: [],
            temperature: CONFIG.DEEPSEEK_TEMPERATURE
        });
    }
    return state.deepseekSessions.get(userId);
}

function resetDeepSeekSession(userId) {
    state.deepseekSessions.delete(userId);
}

// Функция для анализа связанности с майнкрафтом
function isMinecraftRelated(message) {
    if (!message || typeof message !== 'string') return false;
    
    const minecraftKeywords = [
        'minecraft', 'майнкрафт', 'майн', 'mc', 'сервер', 'игра',
        'блок', 'крафт', 'ресурс', 'диамонт', 'алмаз', 'изумруд',
        'зомби', 'скелет', 'крипер', 'эндермен', 'нетер', 'энд', 'ад',
        'печь', 'верстак', 'сундук', 'меч', 'топор', 'кирка', 'лопата',
        'редистоун', 'редстоун', 'редстон', 'pvp', 'пвп', 'пве',
        'ферма', 'биом', 'пещера', 'шахта', 'копать', 'строить',
        'спавн', 'ванилла', 'мод', 'плагин', 'приваты', 'варпы',
        'тп', 'телепорт', 'телепортация', '/tpa', '/home', '/warp'
    ];
    
    const words = message.toLowerCase().split(/\s+/);
    let minecraftWordCount = 0;
    let totalWords = 0;
    
    for (const word of words) {
        if (word.length > 2) { // Игнорируем короткие слова
            totalWords++;
            if (minecraftKeywords.some(keyword => word.includes(keyword))) {
                minecraftWordCount++;
            }
        }
    }
    
    if (totalWords === 0) return false;
    
    const ratio = minecraftWordCount / totalWords;
    return ratio > CONFIG.CHAT_MEMORY.MINECRAFT_CONTEXT_THRESHOLD;
}

// Функция для обновления памяти чата
function updateChatMemory(username, message, isBot = false) {
    if (!username || username === 'Unknown' || !message) return;
    
    // Ограничиваем длину сообщения
    const trimmedMessage = message.length > CONFIG.CHAT_MEMORY.MAX_MESSAGE_LENGTH 
        ? message.substring(0, CONFIG.CHAT_MEMORY.MAX_MESSAGE_LENGTH) + '...'
        : message;
    
    if (!state.chatMemory.has(username)) {
        state.chatMemory.set(username, {
            messages: [],
            lastUpdated: Date.now(),
            isMinecraftContext: false
        });
    }
    
    const memory = state.chatMemory.get(username);
    memory.messages.push({
        text: trimmedMessage,
        isBot: isBot,
        timestamp: Date.now()
    });
    
    // Ограничиваем историю
    if (memory.messages.length > CONFIG.CHAT_MEMORY.MAX_HISTORY) {
        memory.messages = memory.messages.slice(-CONFIG.CHAT_MEMORY.MAX_HISTORY);
    }
    
    memory.lastUpdated = Date.now();
    
    // Обновляем контекст игрока
    if (!isBot) {
        updatePlayerContext(username, trimmedMessage);
    }
}

// Функция для обновления контекста игрока
function updatePlayerContext(username, message) {
    if (!username || username === 'Unknown') return;
    
    if (!state.playerContexts.has(username)) {
        state.playerContexts.set(username, {
            lastTopics: [],
            isMinecraftRelated: false,
            questionCount: 0,
            lastActivity: Date.now()
        });
    }
    
    const context = state.playerContexts.get(username);
    const isMinecraft = isMinecraftRelated(message);
    
    context.isMinecraftRelated = isMinecraft;
    context.lastActivity = Date.now();
    
    if (!isBotMessage(message)) {
        context.questionCount++;
    }
    
    // Извлекаем ключевые слова из сообщения
    const keywords = extractKeywords(message);
    if (keywords.length > 0) {
        context.lastTopics = [...new Set([...context.lastTopics, ...keywords])]
            .slice(0, 5); // Ограничиваем 5 темами
    }
}

// Функция для извлечения ключевых слов
function extractKeywords(message) {
    const words = message.toLowerCase().split(/\s+/)
        .filter(word => word.length > 3) // Фильтруем короткие слова
        .filter(word => !['как', 'что', 'где', 'когда', 'почему', 'зачем'].includes(word));
    
    return words.slice(0, 3); // Возвращаем до 3 ключевых слов
}

// Функция проверки, является ли сообщение ответом бота
function isBotMessage(message) {
    return message.includes('🤖') || 
           message.includes('💡') || 
           message.includes('❌') || 
           message.includes('✅') ||
           message.startsWith('!');
}

// Функция получения контекста для ответа
function getChatContext(username) {
    if (!state.chatMemory.has(username)) {
        return {
            history: [],
            isMinecraftRelated: false,
            lastTopics: []
        };
    }
    
    const memory = state.chatMemory.get(username);
    const context = state.playerContexts.get(username) || {
        lastTopics: [],
        isMinecraftRelated: false
    };
    
    return {
        history: memory.messages.slice(-3), // Последние 3 сообщения
        isMinecraftRelated: context.isMinecraftRelated,
        lastTopics: context.lastTopics.slice(0, 3)
    };
}

// Функция создания промпта с контекстом
function createContextPrompt(question, username) {
    const context = getChatContext(username);
    
    let prompt = CONFIG.DEEPSEEK_SYSTEM_PROMPT;
    
    // Добавляем контекст истории чата
    if (context.history.length > 0) {
        prompt += '\n\nКонтекст предыдущего разговора:';
        context.history.forEach((msg, index) => {
            prompt += `\n${msg.isBot ? 'Бот' : 'Игрок'}: ${msg.text}`;
        });
    }
    
    // Добавляем информацию о темах
    if (context.lastTopics.length > 0) {
        prompt += `\n\nПредыдущие темы разговора: ${context.lastTopics.join(', ')}`;
    }
    
    // Указываем, связан ли контекст с майнкрафтом
    if (context.isMinecraftRelated) {
        prompt += '\n\nТекущий разговор связан с Minecraft.';
    }
    
    prompt += `\n\nТекущий вопрос: ${question}`;
    
    return prompt;
}

// Функция для получения контекста игрока
function getPlayerContext(username) {
    if (!state.playerContexts.has(username)) {
        return {
            lastTopics: [],
            isMinecraftRelated: false
        };
    }
    return state.playerContexts.get(username);
}

// Функция для очистки старой памяти
function cleanupOldMemory() {
    const now = Date.now();
    for (const [username, memory] of state.chatMemory.entries()) {
        if (now - memory.lastUpdated > CONFIG.CHAT_MEMORY.MEMORY_TIMEOUT) {
            state.chatMemory.delete(username);
            state.playerContexts.delete(username);
        }
    }
}

// Запускаем очистку каждые минуту
setInterval(cleanupOldMemory, 60000);

// Инициализация данных при запуске
function loadAuthorizedUsers() {
    try {
        const filePath = path.join(CONFIG.DATA_DIR, CONFIG.AUTHORIZED_USERS_FILE);
        if (fs.existsSync(filePath)) {
            const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
            return data;
        }
    } catch (e) {
        console.error('Error loading authorized users:', e);
    }
    return {};
}

function saveAuthorizedUsers() {
    try {
        const filePath = path.join(CONFIG.DATA_DIR, CONFIG.AUTHORIZED_USERS_FILE);
        fs.writeFileSync(filePath, JSON.stringify(state.authorizedUsers, null, 2), 'utf8');
        console.log('Authorized users saved successfully');
    } catch (e) {
        console.error('Error saving authorized users:', e);
    }
}

function loadAdmins() {
    try {
        const filePath = path.join(CONFIG.DATA_DIR, CONFIG.ADMINS_FILE);
        if (fs.existsSync(filePath)) {
            const data = JSON.parse(fs.readFileSync(filePath));
            return new Set(data);
        }
    } catch (e) {
        console.error('Error loading admins:', e);
    }
    return new Set();
}

function saveAdmins() {
    const filePath = path.join(CONFIG.DATA_DIR, CONFIG.ADMINS_FILE);
    fs.writeFileSync(filePath, JSON.stringify([...state.adminUsers]));
}

function loadBotConfigs() {
    try {
        const filePath = path.join(CONFIG.DATA_DIR, CONFIG.BOTS_CONFIG_FILE);
        if (fs.existsSync(filePath)) {
            const data = JSON.parse(fs.readFileSync(filePath));
            const map = new Map();
            Object.entries(data).forEach(([userId, bots]) => {
                map.set(userId, new Map(Object.entries(bots)));
            });
            return map;
        }
    } catch (e) {
        console.error('Error loading bot configs:', e);
    }
    return new Map();
}

function saveBotConfigs() {
    const filePath = path.join(CONFIG.DATA_DIR, CONFIG.BOTS_CONFIG_FILE);
    const data = {};
    state.botConfigs.forEach((bots, userId) => {
        data[userId] = Object.fromEntries(bots);
    });
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
}

// Инициализация директорий
function initDirectories() {
    if (!fs.existsSync(CONFIG.DATA_DIR)) fs.mkdirSync(CONFIG.DATA_DIR, { recursive: true });
    if (!fs.existsSync(CONFIG.LOGS_DIR)) fs.mkdirSync(CONFIG.LOGS_DIR, { recursive: true });
    if (!fs.existsSync(CONFIG.SCREENSHOT_DIR)) fs.mkdirSync(CONFIG.SCREENSHOT_DIR, { recursive: true });
}

// Логирование
function logToFile(filename, message) {
    const timestamp = new Date().toISOString();
    const logMessage = `[${timestamp}] ${message}\n`;
    const logFile = path.join(CONFIG.LOGS_DIR, filename);
    fs.appendFileSync(logFile, logMessage);
    console.log(message);
}

function logAction(userId, username, command, args = '') {
    const message = `UserID: ${userId} | Username: @${username || 'unknown'} | Command: ${command} ${args}`;
    logToFile(`actions_${new Date().toISOString().split('T')[0]}.log`, message);
}

// Функция для случайной задержки
function randomDelay() {
    return Math.random() * (CONFIG.HUMAN_LIKE_DELAY.MAX - CONFIG.HUMAN_LIKE_DELAY.MIN) + CONFIG.HUMAN_LIKE_DELAY.MIN;
}

// Улучшенный класс HeadTracker для плавных поворотов
class HeadTracker {
    constructor(bot) {
        this.bot = bot;
        if (!bot.entity) {
            throw new Error("Bot entity not initialized");
        }
        this.targetYaw = bot.entity.yaw;
        this.targetPitch = bot.entity.pitch;
        this.currentYaw = bot.entity.yaw;
        this.currentPitch = bot.entity.pitch;
        this.lastUpdate = Date.now();
    }

    update(target) {
        if (!target?.entity) return;

        const now = Date.now();
        const deltaTime = Math.min(now - this.lastUpdate, 100) / 1000; // ограничиваем deltaTime
        this.lastUpdate = now;

        const targetPos = target.entity.position.offset(0, target.entity.height * 0.7, 0);
        const dx = targetPos.x - this.bot.entity.position.x;
        const dz = targetPos.z - this.bot.entity.position.z;
        
        // Вычисляем целевые углы
        this.targetYaw = Math.atan2(dz, dx);
        this.targetPitch = Math.atan2(targetPos.y - this.bot.entity.position.y, Math.sqrt(dx*dx + dz*dz));
        
        // Плавная интерполяция с учетом времени
        const yawDiff = ((this.targetYaw - this.currentYaw + Math.PI) % (Math.PI*2)) - Math.PI;
        const pitchDiff = this.targetPitch - this.currentPitch;
        
        // Плавное движение с интерполяцией
        const yawChange = yawDiff * CONFIG.HEAD_TRACKING.SMOOTHNESS * deltaTime * 10;
        const pitchChange = pitchDiff * CONFIG.HEAD_TRACKING.SMOOTHNESS * deltaTime * 10;
        
        // Ограничиваем максимальную скорость поворота
        const maxYawChange = CONFIG.HEAD_TRACKING.MAX_YAW_SPEED * deltaTime * 10;
        const maxPitchChange = CONFIG.HEAD_TRACKING.MAX_PITCH_SPEED * deltaTime * 10;
        
        this.currentYaw += Math.max(-maxYawChange, Math.min(maxYawChange, yawChange));
        this.currentPitch += Math.max(-maxPitchChange, Math.min(maxPitchChange, pitchChange));
        
        // Нормализуем углы
        this.currentYaw = ((this.currentYaw % (Math.PI*2)) + Math.PI*2) % (Math.PI*2);
        this.currentPitch = Math.max(-Math.PI/2, Math.min(Math.PI/2, this.currentPitch));
        
        // Применяем поворот
        this.bot.look(this.currentYaw, this.currentPitch, false);
    }

    getAngleTo(target) {
        if (!target?.entity) return Infinity;
        const dx = target.entity.position.x - this.bot.entity.position.x;
        const dz = target.entity.position.z - this.bot.entity.position.z;
        const targetYaw = Math.atan2(dz, dx);
        return Math.abs(((targetYaw - this.currentYaw + Math.PI) % (Math.PI*2)) - Math.PI);
    }

    getCurrentWeaponSpeed() {
        const heldItem = this.bot.inventory.slots[this.bot.getEquipmentDestSlot('hand')];
        if (!heldItem) return CONFIG.PVP.ATTACK_SPEED.HAND;
        
        if (heldItem.name.includes('sword')) {
            return CONFIG.PVP.ATTACK_SPEED.SWORD;
        }
        if (heldItem.name.includes('axe')) {
            return CONFIG.PVP.ATTACK_SPEED.AXE;
        }
        return CONFIG.PVP.ATTACK_SPEED.HAND;
    }

    fastUpdate(target) {
        if (!target?.entity) return;

        const targetPos = target.entity.position.offset(0, target.entity.height * 0.7, 0);
        const dx = targetPos.x - this.bot.entity.position.x;
        const dz = targetPos.z - this.bot.entity.position.z;
        
        // Быстрое вычисление углов
        this.targetYaw = Math.atan2(dz, dx);
        this.targetPitch = Math.atan2(targetPos.y - this.bot.entity.position.y, Math.sqrt(dx*dx + dz*dz));
        
        // Быстрая интерполяция
        const yawDiff = ((this.targetYaw - this.currentYaw + Math.PI) % (Math.PI*2)) - Math.PI;
        const pitchDiff = this.targetPitch - this.currentPitch;
        
        // Увеличенная скорость поворота для атаки
        this.currentYaw += yawDiff * 0.8; // Быстрая коррекция
        this.currentPitch += pitchDiff * 0.8;
        
        // Нормализация углов
        this.currentYaw = ((this.currentYaw % (Math.PI*2)) + Math.PI*2) % (Math.PI*2);
        this.currentPitch = Math.max(-Math.PI/2, Math.min(Math.PI/2, this.currentPitch));
        
        // Применяем поворот
        this.bot.look(this.currentYaw, this.currentPitch, false);
    }
}

// Функция для поиска лучшего меча
function findBestWeapon(bot) {
    const weapons = bot.inventory.items()
        .filter(item => item.name.includes('sword'))
        .sort((a, b) => {
            const aIndex = CONFIG.WEAPON_PRIORITY.indexOf(a.name);
            const bIndex = CONFIG.WEAPON_PRIORITY.indexOf(b.name);
            return aIndex - bIndex;
        });
    
    return weapons.length > 0 ? weapons[0] : null;
}

function canSeeEntity(bot, entity) {
    if (!bot.entity || !entity) return false;
    
    const botEyePos = bot.entity.position.offset(0, bot.entity.height, 0);
    const entityPos = entity.position.offset(0, entity.height * 0.5, 0);
    
    const ray = bot.world.raycast(
        botEyePos,
        entityPos,
        {
            maxDistance: CONFIG.PVP.TRACKING_RANGE,
            skipPassableBlocks: true,
            skipAir: true
        }
    );
    
    return ray === null;
}

// Функция снап-атаки
async function snapAttack(bot, target) {
    if (!target || !bot.entity) return;
    
    const targetPos = target.position.offset(0, target.height * 0.5, 0);
    bot.lookAt(targetPos, true);
    await new Promise(resolve => setTimeout(resolve, CONFIG.PVP_SNAP_ATTACK_DELAY));
    bot.attack(target);
    bot.swingArm();
    setTimeout(() => {
        bot.look(Math.random() * Math.PI * 2, Math.random() * Math.PI - Math.PI / 2);
    }, 100 + randomDelay());
}

// Добавление "человеческого" поведения
function addHumanLikeBehavior(bot) {
    const randomLookInterval = setInterval(() => {
        if (Math.random() < CONFIG.HUMAN_LIKE_BEHAVIOR.LOOK_CHANCE) {
            const yaw = Math.random() * Math.PI * 2;
            const pitch = Math.random() * Math.PI - Math.PI / 2;
            bot.look(yaw, pitch, false);
        }
    }, 3000 + Math.random() * 7000);

    const randomMovementInterval = setInterval(() => {
        if (Math.random() < CONFIG.HUMAN_LIKE_BEHAVIOR.MOVEMENT_CHANCE) {
            const action = Math.random();
            if (action < 0.3) {
                bot.setControlState('jump', true);
                setTimeout(() => bot.setControlState('jump', false), 200 + randomDelay());
            } else if (action < 0.6) {
                bot.setControlState('sneak', true);
                setTimeout(() => bot.setControlState('sneak', false), 500 + randomDelay());
            } else {
                bot.setControlState('sprint', true);
                setTimeout(() => bot.setControlState('sprint', false), 1000 + randomDelay());
            }
        }
    }, 5000 + Math.random() * 10000);

    const randomPauseInterval = setInterval(() => {
        if (Math.random() < 0.1) {
            bot.clearControlStates();
            setTimeout(() => {}, 2000 + randomDelay());
        }
    }, 10000 + Math.random() * 15000);

    bot._humanIntervals = [randomLookInterval, randomMovementInterval, randomPauseInterval];
}

// Очистка интервалов человеческого поведения
function clearHumanLikeBehavior(bot) {
    if (bot._humanIntervals) {
        bot._humanIntervals.forEach(interval => clearInterval(interval));
        delete bot._humanIntervals;
    }
}

// PvP функции
function startPvP(bot) {
    const bestSword = findBestWeapon(bot);
    
    if (bestSword) {
        bot.equip(bestSword, 'hand')
            .then(() => {
                console.log(`[PvP] Бот ${bot.username} экипировал ${bestSword.name}`);
                state.pvpModes.set(bot.username, true);
                state.pvpTeammates.set(bot.username, new Set());
                state.pvpCombos = new Map();
                state.pvpLastAttack.set(bot.username, 0);
                bot.chat('PvP режим активирован!');
            })
            .catch(err => {
                console.error(`Ошибка экипировки меча: ${err}`);
                bot.chat('Не удалось взять меч!');
            });
    } else {
        state.pvpModes.set(bot.username, true);
        state.pvpTeammates.set(bot.username, new Set());
        state.pvpCombos = new Map();
        state.pvpLastAttack.set(bot.username, 0);
        bot.chat('PvP режим активирован (без меча)!');
    }
}

function stopPvP(bot) {
    state.pvpModes.delete(bot.username);
    state.pvpTeammates.delete(bot.username);
    state.pvpCombos.delete(bot.username);
    state.pvpLastAttack.delete(bot.username);
    if (bot.pathfinder) bot.pathfinder.stop();
    
    // Проверяем, что бот еще подключен перед отправкой сообщения
    if (bot._client && typeof bot._client.chat === 'function') {
        bot.chat('PvP режим деактивирован');
    }
}

function addPvPTeammate(bot, teammate) {
    if (!state.pvpTeammates.has(bot.username)) {
        state.pvpTeammates.set(bot.username, new Set());
    }
    state.pvpTeammates.get(bot.username).add(teammate);
}

function removePvPTeammate(bot, teammate) {
    if (state.pvpTeammates.has(bot.username)) {
        state.pvpTeammates.get(bot.username).delete(teammate);
    }
}

// Функция для поиска ближайшего врага
function findNearestEnemy(bot) {
    const teammates = state.pvpTeammates.get(bot.username) || new Set();
    
    return Object.values(bot.entities)
        .filter(entity => 
            entity && 
            entity.type === 'player' &&
            entity.username !== bot.username &&
            !teammates.has(entity.username) &&
            bot.entity && 
            bot.entity.position.distanceTo(entity.position) <= CONFIG.PVP.TRACKING_RANGE
        )
        .sort((a, b) => 
            bot.entity.position.distanceTo(a.position) - 
            bot.entity.position.distanceTo(b.position)
        )[0] || null;
}

// Основная функция PvP атаки
// Исправленная функция PvP атаки
async function pvpAttack(bot, target, headTracker) {
    if (!target || !bot.entity || !headTracker || !target.entity) return;
    
    const now = Date.now();
    const isCritical = Math.random() > 0.7;
    const weaponSpeed = headTracker.getCurrentWeaponSpeed();
    const cooldown = isCritical ? weaponSpeed * CONFIG.PVP.ATTACK_SPEED.CRIT_MULTIPLIER : weaponSpeed;
    
    state.pvpLastAttack.set(bot.username, now);

    headTracker.update(target);
    await new Promise(resolve => setTimeout(resolve, 50));

    if (isCritical) {
        bot.setControlState('jump', true);
        await new Promise(resolve => setTimeout(resolve, CONFIG.PVP.CRIT_JUMP_DELAY));
    }
    
    // Проверяем, что цель все еще существует и доступна
    if (target && target.entity && bot.entity) {
        bot.attack(target.entity);
        bot.swingArm();
    }
    
    if (isCritical) {
        bot.setControlState('jump', false);
    }

    setTimeout(() => {
        const recoilYaw = headTracker.currentYaw + (Math.random() * 0.5 - 0.25) * CONFIG.PVP.HEAD_ROTATION_LIMIT.x;
        const recoilPitch = headTracker.currentPitch + (Math.random() * 0.2 - 0.1) * CONFIG.PVP.HEAD_ROTATION_LIMIT.y;
        bot.look(recoilYaw, recoilPitch, false);
    }, 100);
}

// Функция использования предметов в PvP
async function usePvPItems(bot, target) {
    if (!target || !bot.entity) return false;
    
    const distance = bot.entity.position.distanceTo(target.entity.position);
    const health = bot.health || 20;
    const now = Date.now();
    const lastPotion = state.pvpLastPotion.get(bot.username) || 0;
    
    if (health < CONFIG.PVP_CRITICAL_HEALTH && distance > CONFIG.PVP_CRITICAL_DISTANCE) {
        const pearl = bot.inventory.items().find(item => item.name.includes('ender_pearl'));
        if (pearl) {
            await bot.equip(pearl, 'hand');
            bot.activateItem();
            bot.chat('Использую эндер-жемчуг!');
            await new Promise(resolve => setTimeout(resolve, 1000));
            
            const gapple = bot.inventory.items().find(item => 
                item.name.includes('golden_apple') && !item.name.includes('enchanted')
            );
            if (gapple) {
                await bot.equip(gapple, 'hand');
                bot.activateItem();
                bot.chat('Восстанавливаю здоровье!');
            }
            return true;
        }
    } 
    else if (health < CONFIG.PVP_GAPPLE_HEALTH) {
        const gapple = bot.inventory.items().find(item => 
            item.name.includes('golden_apple') && !item.name.includes('enchanted')
        );
        if (gapple) {
            await bot.equip(gapple, 'hand');
            bot.activateItem();
            bot.chat('Восстанавливаю здоровье!');
            return true;
        }
    } 
    else if (distance < CONFIG.PVP_POTION_DISTANCE && now - lastPotion > CONFIG.PVP_POTION_COOLDOWN) {
        const potion = bot.inventory.items().find(item => 
            item.name.includes('potion') && 
            (item.name.includes('healing') || item.name.includes('harm'))
        );
        if (potion) {
            await bot.equip(potion, 'hand');
            bot.activateItem();
            bot.chat('Использую зелье!');
            state.pvpLastPotion.set(bot.username, now);
            return true;
        }
    }
    return false;
}

// Основная функция PvP
function handlePvP(bot) {
    if (!state.pvpModes.get(bot.username)) return;

    const target = findNearestEnemy(bot);
    if (!target) {
        if (bot.pathfinder) bot.pathfinder.stop();
        return;
    }

    const distance = bot.entity.position.distanceTo(target.entity.position);
    const health = bot.health || 20;

    if (usePvPItems(bot, target)) return;

    if (distance > CONFIG.ATTACK_RANGE) {
        bot.pathfinder.setMovements(bot.movements);
        bot.pathfinder.setGoal(new goals.GoalFollow(target.entity, CONFIG.ATTACK_RANGE - 0.5), true);
    } else {
        bot.pathfinder.stop();
        pvpAttack(bot, target);
    }
}

// Функция для проверки нарушений чата
async function checkChatViolations(bot, username, message) {
    // Проверяем, является ли бот админским
    if (!CONFIG.CHAT_MODERATION.ADMIN_BOTS.includes(bot.username)) return;
    
    const now = Date.now();
    const userKey = `${bot.username}_${username}`;
    
    // Инициализируем tracking для пользователя
    if (!state.moderationViolations.has(userKey)) {
        state.moderationViolations.set(userKey, {
            messages: [],
            lastWarning: 0,
            violationCount: 0
        });
    }
    
    const userData = state.moderationViolations.get(userKey);
    userData.messages.push({ text: message, timestamp: now });
    
    // Очищаем старые сообщения (старше 10 секунд)
    userData.messages = userData.messages.filter(msg => 
        now - msg.timestamp < CONFIG.CHAT_MODERATION.SPAM_TIME_WINDOW
    );
    
    // Проверка на спам (одинаковые сообщения)
    if (userData.messages.length >= CONFIG.CHAT_MODERATION.SPAM_THRESHOLD) {
        const sameMessages = userData.messages.filter(msg => 
            msg.text === message
        ).length;
        
        if (sameMessages >= CONFIG.CHAT_MODERATION.SPAM_THRESHOLD) {
            await punishPlayer(bot, username, 'spam', 'Флуд/спам одинаковыми сообщениями');
            userData.messages = [];
            return;
        }
    }
    
    // Проверка на CAPS LOCK (более 70% заглавных букв)
    if (message.length > 5) {
        const upperCaseCount = (message.match(/[А-ЯA-Z]/g) || []).length;
        const upperCaseRatio = upperCaseCount / message.length;
        
        if (upperCaseRatio > 0.7) {
            await punishPlayer(bot, username, 'caps', 'Чрезмерное использование CAPS LOCK');
            return;
        }
    }
    
    // Проверка на оскорбления (базовый список)
    const insults = ['дурак', 'идиот', 'тупой', 'debil', 'мудак'];
    const hasInsult = insults.some(insult => 
        message.toLowerCase().includes(insult)
    );
    
    if (hasInsult) {
        await punishPlayer(bot, username, 'insult', 'Оскорбление других игроков');
        return;
    }
    
    // Проверка на быстрый флуд (много сообщений за короткое время)
    if (userData.messages.length >= 3) {
        const timeDiff = userData.messages[userData.messages.length - 1].timestamp - 
                        userData.messages[0].timestamp;
        
        if (timeDiff < 500000) { // 3 сообщений за 500 секунд
            await punishPlayer(bot, username, 'flood', 'Слишком быстрая отправка сообщений');
            userData.messages = [];
            return;
        }
    }
}

// Функция наказания игрока
async function punishPlayer(bot, username, violationType, reason) {
    const muteDuration = CONFIG.CHAT_MODERATION.MUTE_DURATIONS[violationType];
    const now = Date.now();
    const userKey = `${bot.username}_${username}`;
    const userData = state.moderationViolations.get(userKey);
    
    // Проверяем, не мутили ли мы уже недавно этого игрока
    if (now - userData.lastWarning < 30000) { // 30 секунд кулдауна
        return;
    }
    
    userData.lastWarning = now;
    userData.violationCount = (userData.violationCount || 0) + 1;
    
    if (userData.violationCount === 1) {
        // Первое нарушение - предупреждение
        const warningMessage = `⚠️ ${username}, прекратите нарушать правила! Следующее нарушение: мут ${muteDuration} мин.`;
        safeChat(bot, warningMessage);
    } else if (userData.violationCount >= 2) {
        // Второе нарушение - мут
        try {
            // Отправляем команду мута
            bot.chat(`/mute ${username} ${muteDuration} ${reason}`);
            
            // Логируем действие
            logToFile('moderation.log', 
                `[${bot.username}] Замутил ${username} на ${muteDuration} мин. Причина: ${reason}`
            );
            
            // Сбрасываем счетчик нарушений
            userData.violationCount = 0;
            userData.messages = [];
            
            // Сообщаем о муте
            safeChat(bot, `🚫 ${username} получил мут на ${muteDuration} минут за нарушение правил.`);
            
        } catch (error) {
            console.error('Ошибка при муте игрока:', error);
        }
    }
}

// Функция создания бота
function createMinecraftBot(server, username, version, userId) {
    const bot = mineflayer.createBot({
        host: server.split(':')[0],
        port: parseInt(server.split(':')[1] || 25565),
        username,
        version,
        auth: 'offline',
        checkTimeoutInterval: 30000,
        closeTimeout: 10000
    });

    // Ждем полной инициализации бота
    bot.once('login', () => {
        console.log(`[${bot.username}] Бот успешно залогинился`);
    });

    bot.once('spawn', () => {
        console.log(`[${bot.username}] Бот заспавнился в мире`);
        try {
            bot.loadPlugin(pathfinder);
            const mcData = minecraftData(bot.version);
            bot.movements = new Movements(bot, mcData);
            
            bot.movements.allowSprinting = true;
            bot.movements.allowParkour = true;
            bot.movements.scafoldingBlocks = [];
            bot.movements.canDig = false;
            bot.movements.maxDropDown = 2;

            console.log(`[${bot.username}] Pathfinder инициализирован`);
            
            // Настраиваем обработчик сообщений после спавна
            setupBotMessageHandler(bot);
            
        } catch (err) {
            console.error(`[${bot.username}] Ошибка инициализации pathfinder:`, err);
        }
    });

    // Обработчик ошибок соединения
    bot.on('error', (err) => {
        console.error(`[${bot.username}] Ошибка соединения:`, err.message, err.code);
        
        if (err.code === 'ECONNRESET') {
            console.log(`[${bot.username}] Соединение разорвано сервером (ECONNRESET)`);
        } else if (err.code === 'ETIMEDOUT') {
            console.log(`[${bot.username}] Таймаут соединения (ETIMEDOUT)`);
        }
        
        // Автоматическое переподключение через 10 секунд
        setTimeout(() => {
            if (!bot.ended) {
                console.log(`[${bot.username}] Попытка переподключения...`);
                // Здесь можно добавить логику переподключения
            }
        }, 10000);
    });

    // Обработчик конца соединения
    bot.on('end', (reason) => {
        console.log(`[${bot.username}] Соединение разорвано. Причина:`, reason);
        clearHumanLikeBehavior(bot);
        
        // Безопасная очистка состояния
        state.pvpModes.delete(bot.username);
        state.pvpTeammates.delete(bot.username);
        state.pvpCombos.delete(bot.username);
        state.pvpLastAttack.delete(bot.username);
        
        // Очистка интервалов
        if (state.collectionIntervals.has(bot.username)) {
            clearInterval(state.collectionIntervals.get(bot.username));
            state.collectionIntervals.delete(bot.username);
        }
        
        // Останавливаем все задачи
        ['miningTasks', 'farmingTasks', 'attackTasks', 'defendTasks', 'autoCraftTasks'].forEach(taskType => {
            if (state[taskType].has(bot.username)) {
                state[taskType].get(bot.username).stop();
                state[taskType].delete(bot.username);
            }
        });
    });

    // Обработчик кика
    bot.on('kicked', (reason) => {
        console.log(`[${bot.username}] Кикнут с сервера:`, reason);
    });

    return bot;
}

// Исправленный обработчик сообщений бота
function setupBotMessageHandler(bot) {
    bot.on('message', async (message) => {
        try {
            // Проверяем, что бот полностью инициализирован
            if (!bot || !bot.username) {
                console.log('Бот еще не инициализирован, пропускаем сообщение');
                return;
            }

            const rawMsg = message.toString();
            console.log(`[${bot.username}] Получено сообщение: ${rawMsg}`);
            
            // Нормализуем сообщение
            const normalizedMsg = rawMsg
                .replace(/[^\w\sа-яА-ЯёЁ.,!?\-:;()'"\d@→❤️🤖💬👀🛡️⚔️🌱⛏️🔨🌀🔔👑👤👋😊😅😎😔🕊️😅🎯👁️]/gu, '')
                .replace(/\s+/g, ' ')
                .trim();
            
            let sender = 'Unknown';
            let cleanMessage = normalizedMsg || '';
            
            // Парсинг форматов чата
            const chatPatterns = [
                /<([^>]+)>\s*(.*)/, // <Player> message
                /([a-zA-Zа-яА-ЯёЁ0-9_]+):\s*(.*)/, // Player: message
                /([a-zA-Zа-яА-ЯёЁ0-9_]+)\s*→\s*(.*)/, // Player → message
                /.*\|\s*([a-zA-Zа-яА-ЯёЁ0-9_]+)\s*(.*)/ // Local | Player message
            ];
            
            for (const pattern of chatPatterns) {
                const match = normalizedMsg.match(pattern);
                if (match && match[1] && match[2]) {
                    sender = match[1].trim().replace(/[^a-zA-Zа-яА-ЯёЁ0-9_]/g, '');
                    cleanMessage = match[2].trim();
                    break;
                }
            }
            
            // Пропускаем сообщения от самого бота
            if (sender === bot.username) return;
            
            // Защита от undefined
            if (!cleanMessage) {
                console.log(`[${bot.username}] Пустое сообщение от ${sender}, пропускаем`);
                return;
            }
            
            console.log(`[${bot.username}] От: ${sender}, Сообщение: ${cleanMessage}`);
            
            // Сохраняем сообщение в память
            updateChatMemory(sender, cleanMessage, false);
            
            // Проверяем кулдаун для этого игрока
            if (!canRespondToPlayer(bot.username, sender)) {
                return;
            }
            
            // УПРОЩЕННАЯ проверка AI команд - более гибкая
            const isAICommand = 
                cleanMessage.toLowerCase().startsWith('ai ') ||
                cleanMessage.toLowerCase().startsWith('!ai') ||
                cleanMessage.toLowerCase().includes(' ai ') ||
                cleanMessage.toLowerCase().includes('!ai ') ||
                cleanMessage.toLowerCase().includes('ai:') ||
                (cleanMessage.toLowerCase().includes(bot.username.toLowerCase()) && 
                 cleanMessage.toLowerCase().includes('ai'));
            
            if (isAICommand) {
                let question = cleanMessage
                    .replace(/!?ai[!:]?\s*/i, '')
                    .replace(new RegExp(bot.username, 'gi'), '')
                    .trim();
                
                if (question) {
                    console.log(`[${bot.username}] AI вопрос от ${sender}: ${question}`);
                    
                    const contextPrompt = createContextPrompt(question, sender);
                    const response = await askDeepSeek(contextPrompt, {}, sender);
                    
                    if (response && !response.includes('❌')) {
                        // ОБЯЗАТЕЛЬНО добавляем ! в начало ответа
                        safeChat(bot, `! ${response}`);
                        updateChatMemory(sender, response, true);
                        state.chatCooldowns.set(`${bot.username}_${sender}`, Date.now());
                    }
                }
                return;
            }
            
            // Приветствия с упоминанием бота
            const greetings = ['привет', 'hello', 'hi', 'здаров', 'ку'];
            const isGreeting = greetings.some(greet => 
                cleanMessage.toLowerCase().includes(greet) &&
                cleanMessage.toLowerCase().includes(bot.username.toLowerCase()) &&
                Math.random() < 0.3
            );
            
            if (isGreeting) {
                const greetingsResponses = [
                    '! Привет!', '! Здравствуй!', '! Hello!',
                    '! Приветствую!', '! 👋'
                ];
                const response = greetingsResponses[Math.floor(Math.random() * greetingsResponses.length)];
                safeChat(bot, response);
                updateChatMemory(sender, response, true);
                state.chatCooldowns.set(`${bot.username}_${sender}`, Date.now());
                return;
            }
            
            // Благодарности с упоминанием бота
            const thanks = ['спасибо', 'thanks', 'thank you', 'благодарю'];
            const isThanks = thanks.some(thank => 
                cleanMessage.toLowerCase().includes(thank) &&
                cleanMessage.toLowerCase().includes(bot.username.toLowerCase()) &&
                Math.random() < 0.4
            );
            
            if (isThanks) {
                const thanksResponses = [
                    '! Пожалуйста!', '! Всегда рад помочь!', 
                    '! Не за что!', '! Обращайся!'
                ];
                const response = thanksResponses[Math.floor(Math.random() * thanksResponses.length)];
                safeChat(bot, response);
                updateChatMemory(sender, response, true);
                state.chatCooldowns.set(`${bot.username}_${sender}`, Date.now());
                return;
            }
            
            // Вопросы с упоминанием бота
            const isQuestion = (cleanMessage.includes('?') || 
                              cleanMessage.toLowerCase().includes('как') ||
                              cleanMessage.toLowerCase().includes('что') ||
                              cleanMessage.toLowerCase().includes('где') ||
                              cleanMessage.toLowerCase().includes('почему')) &&
                              cleanMessage.toLowerCase().includes(bot.username.toLowerCase()) &&
                              Math.random() < 0.5;
            
            if (isQuestion) {
                console.log(`[${bot.username}] Вопрос от ${sender}: ${cleanMessage}`);
                
                const contextPrompt = createContextPrompt(cleanMessage, sender);
                const response = await askDeepSeek(contextPrompt, {}, sender);
                
                if (response && !response.includes('❌')) {
                    safeChat(bot, `! ${response}`);
                    updateChatMemory(sender, response, true);
                    state.chatCooldowns.set(`${bot.username}_${sender}`, Date.now());
                }
                return;
            }
            
            // Упоминания с положительными/отрицательными словами
            if (cleanMessage.toLowerCase().includes(bot.username.toLowerCase())) {
                const positiveWords = ['крут', 'молодец', 'умни', 'хорош', 'top', 'best'];
                const negativeWords = ['дурак', 'тупой', 'идиот', 'bad', 'плох'];
                
                const isPositive = positiveWords.some(word => 
                    cleanMessage.toLowerCase().includes(word)
                );
                
                const isNegative = negativeWords.some(word => 
                    cleanMessage.toLowerCase().includes(word)
                );
                
                if (isPositive && Math.random() < 0.5) {
                    const positiveResponses = [
                        '! Спасибо!', '! Стараюсь!', 
                        '! Рад слышать!', '! Благодарю!'
                    ];
                    const response = positiveResponses[Math.floor(Math.random() * positiveResponses.length)];
                    safeChat(bot, response);
                    updateChatMemory(sender, response, true);
                    state.chatCooldowns.set(`${bot.username}_${sender}`, Date.now());
                }
                else if (isNegative && Math.random() < 0.3) {
                    const negativeResponses = [
                        '! Извините...', '! Стараюсь лучше!', 
                        '! Прошу прощения!'
                    ];
                    const response = negativeResponses[Math.floor(Math.random() * negativeResponses.length)];
                    safeChat(bot, response);
                    updateChatMemory(sender, response, true);
                    state.chatCooldowns.set(`${bot.username}_${sender}`, Date.now());
                }
            }

        } catch (error) {
            console.error('Ошибка обработки сообщения:', error);
            // Логируем дополнительную информацию для отладки
            console.error('Детали ошибки:', {
                message: message?.toString(),
                botUsername: bot?.username,
                timestamp: new Date().toISOString()
            });
        }
    });
}

// Функция для проверки кулдауна чата
function canRespondToPlayer(botUsername, playerUsername) {
    if (playerUsername === 'Unknown') return true;
    
    const now = Date.now();
    const key = `${botUsername}_${playerUsername}`;
    const lastResponse = state.chatCooldowns.get(key) || 0;
    
    // Проверяем, не замучен ли игрок в данный момент
    const userKey = `${botUsername}_${playerUsername}`;
    const userData = state.moderationViolations.get(userKey);
    
    if (userData && userData.violationCount >= 2) {
        return false; // Не отвечаем замученным игрокам
    }
    
    return (now - lastResponse) > 9000;
}

// Функция безопасной отправки сообщения
function safeChat(bot, message) {
    try {
        if (bot && bot._client && typeof bot._client.chat === 'function' && !bot.ended) {
            // Разбиваем длинные сообщения на части
            const messages = splitLongMessage(message);
            messages.forEach((msg, index) => {
                // Добавляем небольшую задержку между сообщениями
                setTimeout(() => {
                    if (bot && bot._client && typeof bot._client.chat === 'function' && !bot.ended) {
                        bot.chat(msg);
                    }
                }, index * 100);
            });
        }
    } catch (error) {
        console.error(`Ошибка отправки сообщения ${bot.username}:`, error);
    }
}

// Функция для разделения длинных сообщений
function splitLongMessage(message, maxLength = 256) {
    if (!message || typeof message !== 'string') return [];
    
    const messages = [];
    
    // Если сообщение короткое, возвращаем как есть
    if (message.length <= maxLength) {
        return [message];
    }
    
    // Разбиваем по предложениям если возможно
    const sentences = message.split(/(?<=[.!?])\s+/);
    let currentMessage = '';
    
    for (const sentence of sentences) {
        if ((currentMessage + ' ' + sentence).length <= maxLength) {
            currentMessage += (currentMessage ? ' ' : '') + sentence;
        } else {
            if (currentMessage) {
                messages.push(currentMessage);
            }
            currentMessage = sentence;
            
            // Если одно предложение слишком длинное, разбиваем по словам
            if (currentMessage.length > maxLength) {
                const words = currentMessage.split(' ');
                currentMessage = '';
                
                for (const word of words) {
                    if ((currentMessage + ' ' + word).length <= maxLength) {
                        currentMessage += (currentMessage ? ' ' : '') + word;
                    } else {
                        if (currentMessage) {
                            messages.push(currentMessage);
                        }
                        currentMessage = word;
                    }
                }
            }
        }
    }
    
    if (currentMessage) {
        messages.push(currentMessage);
    }
    
    return messages;
}

// Функция для получения ботов пользователя
function getUserBots(userId) {
    if (!state.userBots.has(userId)) {
        state.userBots.set(userId, new Map());
    }
    return state.userBots.get(userId);
}

// Функция для работы с сундуками
async function interactWithContainer(bot, position, slotSelector) {
    try {
        let container;

        if (position) {
            const containerBlock = bot.blockAt(position);
            if (!containerBlock || !containerBlock.name.includes('chest')) {
                safeChat(bot, 'Контейнер не найден по указанной позиции');
                return false;
            }

            try {
                container = await bot.openContainer(containerBlock);
                await bot.waitForTicks(20);
            } catch (openError) {
                console.error('Ошибка открытия контейнера:', openError);
                safeChat(bot, 'Не удалось открыть контейнер');
                return false;
            }
        } else if (bot.currentWindow) {
            container = bot.currentWindow;
        } else {
            safeChat(bot, 'Нет открытого контейнера');
            return false;
        }

        return await handleContainerInteraction(bot, container, slotSelector);
    } catch (err) {
        console.error('Ошибка взаимодействия с контейнером:', err);
        safeChat(bot, `Ошибка: ${err.message}`);
        return false;
    }
}

async function handleContainerInteraction(bot, container, slotSelector) {
    try {
        const [row, col] = slotSelector.split(':').map(Number);
        const targetSlot = (row - 1) * 9 + (col - 1);

        if (isNaN(targetSlot)) {
            safeChat(bot, 'Неверный формат слота. Используйте: "строка:столбец" (например: 2:4)');
            return false;
        }

        if (targetSlot < 0 || targetSlot >= container.slots.length) {
            safeChat(bot, `Слот ${slotSelector} не существует в этом контейнере`);
            return false;
        }

        const targetItem = container.slots[targetSlot];
        if (!targetItem) {
            safeChat(bot, `Слот ${slotSelector} пуст`);
            return false;
        }

        await new Promise(resolve => setTimeout(resolve, CONFIG.CHEST_ACTION_DELAY));
        await bot.clickWindow(targetSlot, 0, 0);
        await new Promise(resolve => setTimeout(resolve, CONFIG.CHEST_ACTION_DELAY));

        safeChat(bot, `Предмет ${targetItem.name} взят из слота ${slotSelector}`);
        return true;
    } catch (err) {
        console.error('Ошибка при взаимодействии с контейнером:', err);
        safeChat(bot, `Ошибка при работе с контейнером: ${err.message}`);
        return false;
    } finally {
        try {
            if (container && typeof container.close === 'function') {
                await container.close();
            }
        } catch (closeError) {
            console.error('Ошибка закрытия контейнера:', closeError);
        }
    }
}

// Функция добычи блока
async function mineBlock(bot, blockName, count) {
    const mcData = minecraftData(bot.version);
    const blockType = mcData.blocksByName[blockName]?.id;

    if (!blockType) {
        bot.chat(`Неизвестный тип блока: ${blockName}`);
        return false;
    }

    let minedCount = 0;
    let isMining = true;

    if (state.miningTasks.has(bot.username)) {
        state.miningTasks.get(bot.username).stop();
        state.miningTasks.delete(bot.username);
    }

    // Функция для поиска подходящего инструмента
    function findBestToolForBlock(blockName) {
        const tools = bot.inventory.items().filter(item => {
            if (blockName.includes('ore') || blockName.includes('stone') || blockName.includes('deepslate')) {
                return item.name.includes('pickaxe');
            } else if (blockName.includes('dirt') || blockName.includes('sand') || blockName.includes('gravel')) {
                return item.name.includes('shovel');
            } else if (blockName.includes('log') || blockName.includes('wood')) {
                return item.name.includes('axe');
            }
            return false;
        }).sort((a, b) => {
            const toolPriority = ['netherite', 'diamond', 'iron', 'stone', 'golden', 'wooden'];
            const aIndex = toolPriority.findIndex(tool => a.name.includes(tool));
            const bIndex = toolPriority.findIndex(tool => b.name.includes(tool));
            return aIndex - bIndex;
        });

        return tools.length > 0 ? tools[0] : null;
    }

    // Функция для правильного поворота и копания блока
    async function lookAndMineBlock(bot, block) {
        if (!block) return false;
        
        console.log(`[${bot.username}] Поворачиваюсь и копаю блок: ${block.name}`);
        
        try {
            // 1. Поворачиваем голову прямо на центр блока
            const blockCenter = block.position.offset(0.5, 0.5, 0.5);
            await bot.lookAt(blockCenter, true);
            
            // Ждем завершения поворота
            await new Promise(resolve => setTimeout(resolve, 500));
            
            // 2. Берем инструмент
            const tool = findBestToolForBlock(block.name);
            if (tool) {
                await bot.equip(tool, 'hand');
                await new Promise(resolve => setTimeout(resolve, 300));
            }
            
            // 3. Еще раз поворачиваемся (на всякий случай)
            await bot.lookAt(blockCenter, true);
            await new Promise(resolve => setTimeout(resolve, 300));
            
            // 4. Копаем блок
            console.log(`[${bot.username}] Начинаю копать...`);
            await bot.dig(block);
            
            // 5. Ждем пока блок сломается
            await new Promise(resolve => setTimeout(resolve, 800));
            
            console.log(`[${bot.username}] Успешно сломал блок!`);
            return true;
            
        } catch (error) {
            console.log(`[${bot.username}] Ошибка при копании: ${error.message}`);
            
            // Пробуем альтернативный метод - атака
            try {
                console.log(`[${bot.username}] Пробую атаковать блок...`); // ИСПРАВЛЕННАЯ СТРОКА
                await bot.lookAt(block.position.offset(0.5, 0.5, 0.5), true);
                bot.attack(block);
                bot.swingArm();
                await new Promise(resolve => setTimeout(resolve, 1000));
                return true;
            } catch (attackError) {
                console.log(`[${bot.username}] Атака тоже не сработала: ${attackError.message}`);
                return false;
            }
        }
    }

    // Функция проверки видимости блока
    function canSeeBlock(bot, block) {
        if (!bot.entity || !block) return false;
        
        try {
            const botPos = bot.entity.position;
            const blockPos = block.position;
            const distance = botPos.distanceTo(blockPos);
            
            // Простая проверка: если блок близко и перед ботом
            return distance <= 4;
        } catch (error) {
            return false;
        }
    }

    // Функция для очистки пути к блоку
    async function clearObstacles(bot, targetBlock) {
        console.log(`[${bot.username}] Ищу препятствия вокруг...`);
        
        const botPos = bot.entity.position;
        const directions = [
            { x: 1, y: 0, z: 0 },   // вперед
            { x: -1, y: 0, z: 0 },  // назад  
            { x: 0, y: 0, z: 1 },   // вправо
            { x: 0, y: 0, z: -1 },  // влево
            { x: 0, y: 1, z: 0 },   // выше
            { x: 0, y: -1, z: 0 }   // ниже
        ];
        
        let clearedAny = false;
        
        for (const dir of directions) {
            const checkPos = new Vec3(
                Math.floor(botPos.x) + dir.x,
                Math.floor(botPos.y) + dir.y,
                Math.floor(botPos.z) + dir.z
            );
            
            // Пропускаем целевой блок
            if (checkPos.equals(targetBlock.position)) continue;
            
            const obstacle = bot.blockAt(checkPos);
            
            if (obstacle && 
                !obstacle.name.includes('air') && 
                !obstacle.name.includes('water') && 
                !obstacle.name.includes('lava') &&
                obstacle.name !== 'bedrock') {
                
                console.log(`[${bot.username}] Нашел препятствие: ${obstacle.name}`);
                
                // Используем функцию lookAndMineBlock для препятствия
                const success = await lookAndMineBlock(bot, obstacle);
                if (success) {
                    clearedAny = true;
                    // Ждем перед проверкой следующего препятствия
                    await new Promise(resolve => setTimeout(resolve, 500));
                }
            }
        }
        
        return clearedAny;
    }

    // Функция проверки можно ли сломать блок
    function isBreakableBlock(block) {
        const unbreakableBlocks = [
            'bedrock', 'end_portal_frame', 'end_portal', 'nether_portal',
            'command_block', 'barrier', 'structure_block', 'jigsaw'
        ];
        
        return !unbreakableBlocks.some(unbreakable => block.name.includes(unbreakable));
    }

    // Функция безопасного подхода к блоку
    async function safelyApproachBlock(bot, blockPos) {
        try {
            if (bot.pathfinder && bot.pathfinder.isMoving()) {
                bot.pathfinder.stop();
                await new Promise(resolve => setTimeout(resolve, 200));
            }
            
            const distance = bot.entity.position.distanceTo(blockPos);
            if (distance <= 2) return true;
            
            console.log(`[${bot.username}] Подхожу к блоку...`);
            const goal = new goals.GoalNear(blockPos.x, blockPos.y, blockPos.z, 2);
            bot.pathfinder.setMovements(bot.movements);
            bot.pathfinder.setGoal(goal);
            
            // Ждем пока подойдет
            let attempts = 0;
            while (attempts < 5) {
                await new Promise(resolve => setTimeout(resolve, 1000));
                const newDistance = bot.entity.position.distanceTo(blockPos);
                if (newDistance <= 3) {
                    bot.pathfinder.stop();
                    return true;
                }
                attempts++;
            }
            
            bot.pathfinder.stop();
            return false;
            
        } catch (error) {
            console.log(`[${bot.username}] Ошибка при подходе: ${error.message}`);
            return false;
        }
    }

    return new Promise((resolve) => {
        const mineInterval = setInterval(async () => {
            if (!isMining || minedCount >= count) {
                clearInterval(mineInterval);
                state.miningTasks.delete(bot.username);
                resolve(true);
                return;
            }

            try {
                // Ищем блоки
                const foundBlocks = bot.findBlocks({
                    matching: blockType,
                    maxDistance: 10,
                    count: 20
                });

                if (foundBlocks.length === 0) {
                    if (minedCount === 0) {
                        bot.chat(`❌ Блоки ${blockName} не найдены`);
                    }
                    clearInterval(mineInterval);
                    state.miningTasks.delete(bot.username);
                    resolve(false);
                    return;
                }

                // Сортируем по расстоянию
                foundBlocks.sort((a, b) => {
                    return bot.entity.position.distanceTo(a) - bot.entity.position.distanceTo(b);
                });

                let processedBlock = false;

                for (const blockPos of foundBlocks) {
                    if (!isMining || minedCount >= count) break;

                    const block = bot.blockAt(blockPos);
                    if (!block || block.type !== blockType) continue;

                    console.log(`[${bot.username}] Обрабатываю блок ${block.name} на расстоянии ${bot.entity.position.distanceTo(blockPos).toFixed(1)}`);

                    try {
                        const distance = bot.entity.position.distanceTo(blockPos);
                        
                        // Подходим к блоку
                        if (distance > 2) {
                            const approached = await safelyApproachBlock(bot, blockPos);
                            if (!approached) {
                                console.log(`[${bot.username}] Не удалось подойти к блоку`);
                                continue;
                            }
                        }

                        // Очищаем препятствия вокруг
                        await clearObstacles(bot, block);
                        
                        // ПОВОРАЧИВАЕМСЯ И КОПАЕМ ЦЕЛЕВОЙ БЛОК
                        const success = await lookAndMineBlock(bot, block);
                        
                        if (success) {
                            // Проверяем что блок действительно сломался
                            await new Promise(resolve => setTimeout(resolve, 500));
                            const blockAfter = bot.blockAt(blockPos);
                            
                            if (!blockAfter || blockAfter.name.includes('air')) {
                                minedCount++;
                                processedBlock = true;
                                break;
                            } else {
                                console.log(`[${bot.username}] Блок не сломался, пробую еще раз...`);
                            }
                        }

                    } catch (error) {
                        console.log(`[${bot.username}] Ошибка с блоком: ${error.message}`);
                        continue;
                    }
                }

                if (!processedBlock) {
                    console.log(`[${bot.username}] Не нашел доступных блоков, жду...`);
                    await new Promise(resolve => setTimeout(resolve, 2000));
                }

            } catch (err) {
                console.error('Общая ошибка:', err);
            }
        }, 1000);

        state.miningTasks.set(bot.username, {
            interval: mineInterval,
            stop: () => { 
                isMining = false;
                if (bot.pathfinder) bot.pathfinder.stop();
                console.log(`[${bot.username}] Добыча остановлена`);
            }
        });
    });
}

// Функция проверки доступности блока
function isBlockAccessible(bot, blockPos) {
    if (!bot.entity) return false;
    
    const botPos = bot.entity.position;
    const distance = botPos.distanceTo(blockPos);
    
    // Простая проверка: блок должен быть в радиусе 50 блоков
    return distance <= 50;
}

// Дополнительная функция для принудительного поворота головы
async function forceLookAtBlock(bot, block) {
    if (!block) return false;
    
    const blockCenter = block.position.offset(0.5, 0.5, 0.5);
    
    // Резкий поворот головы к блоку
    await bot.lookAt(blockCenter, true);
    
    // Ждем завершения поворота
    await new Promise(resolve => setTimeout(resolve, 300));
    
    // Проверяем видимость
    return bot.canSeeBlock(block);
}

// Функция остановки добычи
function stopMine(bot) {
    if (state.miningTasks.has(bot.username)) {
        state.miningTasks.get(bot.username).stop();
        state.miningTasks.delete(bot.username);
        if (bot.pathfinder) {
            bot.pathfinder.setGoal(null);
            bot.pathfinder.stop();
        }
        bot.chat('Добыча остановлена');
    }
}

// Функция перехода к игроку
async function gotoPlayer(bot, targetUsername) {
    return new Promise((resolve) => {
        const target = bot.players[targetUsername]?.entity;
        if (!target) {
            bot.chat(`Игрок ${targetUsername} не найден`);
            return resolve(false);
        }

        let attempts = 0;
        const maxAttempts = 20;
        let lastDistance = Infinity;
        let stuckCounter = 0;

        const moveToTarget = async () => {
            attempts++;
            
            if (attempts > maxAttempts) {
                bot.chat(`❌ Не удалось добраться до игрока ${targetUsername} после ${maxAttempts} попыток`);
                bot.pathfinder.stop();
                resolve(false);
                return;
            }

            const currentDistance = bot.entity.position.distanceTo(target.position);
            
            // Если достигли цели
            if (currentDistance < 2) {
                bot.pathfinder.stop();
                resolve(true);
                return;
            }

            // Проверяем не застряли ли мы
            if (currentDistance >= lastDistance - 0.5) {
                stuckCounter++;
                if (stuckCounter >= 3) {
                    console.log(`[${bot.username}] Застрял, пытаюсь преодолеть препятствие...`);
                    await handleObstacleAdvanced(bot, target.position);
                    stuckCounter = 0;
                }
            } else {
                stuckCounter = 0;
            }

            lastDistance = currentDistance;

            // Продолжаем движение к цели
            bot.pathfinder.setMovements(bot.movements);
            bot.pathfinder.setGoal(new goals.GoalFollow(target, 1), true);

            // Проверяем прогресс каждые 2 секунды
            setTimeout(moveToTarget, 2000);
        };

        // Начинаем движение
        moveToTarget();

        // Общий таймаут 60 секунд
        setTimeout(() => {
            bot.pathfinder.stop();
            resolve(false);
        }, 60000);
    });
}

// Упрощенная функция обработки препятствий
async function handleObstacleAdvanced(bot, targetPos) {
    bot.pathfinder.stop();
    
    const botPos = bot.entity.position;
    const direction = targetPos.minus(botPos).normalize();
    
    console.log(`[${bot.username}] Обрабатываю препятствие...`);
    
    // ПРИОРИТЕТ 1: Попробовать сломать блоки на пути
    if (await tryBreakBlocksAdvanced(bot, direction)) {
        return true;
    }
    
    // ПРИОРИТЕТ 2: Попробовать построить мост через пропасть
    if (await tryBridgeGapAdvanced(bot, direction)) {
        return true;
    }
    
    // ПРИОРИТЕТ 3: Попробовать построить башню вверх
    if (await tryBuildUpAdvanced(bot, targetPos)) {
        return true;
    }
    
    // ПРИОРИТЕТ 4: Попробовать обходной путь
    if (await tryAlternativePathAdvanced(bot, targetPos)) {
        return true;
    }
    
    return false;
}

// Функция попытки сломать блоки на пути
async function tryBreakBlocksAdvanced(bot, direction) {
    console.log(`[${bot.username}] Пытаюсь сломать блоки на пути...`);
    
    // Ищем лучший инструмент для копания
    const bestTool = findBestToolForMining(bot);
    if (bestTool) {
        await bot.equip(bestTool, 'hand');
    }
    
    // Проверяем блоки в направлении движения (3 блока вперед, 3 по высоте)
    for (let i = 1; i <= 3; i++) {
        for (let y = 0; y <= 2; y++) {
            const checkPos = bot.entity.position.plus(direction.scaled(i));
            checkPos.y = Math.floor(checkPos.y) + y;
            
            const block = bot.blockAt(checkPos);
            
            if (block && isBreakableBlock(block) && isObstacleBlock(block)) {
                try {
                    // Поворачиваемся к блоку
                    await bot.lookAt(checkPos.offset(0.5, 0.5, 0.5));
                    await new Promise(resolve => setTimeout(resolve, 200));
                    
                    // Ломаем блок
                    await bot.dig(block);
                    console.log(`[${bot.username}] Сломал блок: ${block.name}`);
                    
                    // Ждем пока блок исчезнет
                    await new Promise(resolve => setTimeout(resolve, 500));
                    return true;
                    
                } catch (digError) {
                    console.log(`[${bot.username}] Не удалось сломать блок: ${digError.message}`);
                }
            }
        }
    }
    
    return false;
}

// Функция поиска лучшего инструмента для копания
function findBestToolForMining(bot) {
    const tools = bot.inventory.items().filter(item => 
        item.name.includes('pickaxe') || 
        item.name.includes('axe') || 
        item.name.includes('shovel')
    ).sort((a, b) => {
        const toolPriority = ['netherite', 'diamond', 'iron', 'stone', 'golden', 'wooden'];
        const aIndex = toolPriority.findIndex(tool => a.name.includes(tool));
        const bIndex = toolPriority.findIndex(tool => b.name.includes(tool));
        return aIndex - bIndex;
    });

    return tools.length > 0 ? tools[0] : null;
}

// Функция проверки можно ли сломать блок
function isBreakableBlock(block) {
    const unbreakableBlocks = [
        'bedrock', 'end_portal_frame', 'end_portal', 'nether_portal',
        'command_block', 'barrier', 'structure_block', 'jigsaw'
    ];
    
    return !unbreakableBlocks.some(unbreakable => block.name.includes(unbreakable));
}

// Функция попытки построить мост через пропасть
async function tryBridgeGap(bot, direction) {
    console.log(`[${bot.username}] Проверяю наличие пропасти...`);
    
    // Проверяем есть ли пропасть впереди
    const checkPos = bot.entity.position.plus(direction.scaled(2));
    checkPos.y = Math.floor(checkPos.y) - 1;
    
    const groundBlock = bot.blockAt(checkPos);
    
    // Если под ногами воздух - это пропасть
    if (groundBlock && groundBlock.name.includes('air')) {
        console.log(`[${bot.username}] Обнаружена пропасть, строю мост...`);
        
        // Ищем блоки для строительства в инвентаре
        const buildingBlocks = bot.inventory.items().filter(item => 
            item.name.includes('cobblestone') ||
            item.name.includes('dirt') ||
            item.name.includes('wood') ||
            item.name.includes('stone')
        );
        
        if (buildingBlocks.length > 0) {
            const blockToPlace = buildingBlocks[0];
            await bot.equip(blockToPlace, 'hand');
            
            // Ставим блок под ногами
            const placePos = new Vec3(
                Math.floor(bot.entity.position.x),
                Math.floor(bot.entity.position.y) - 1,
                Math.floor(bot.entity.position.z)
            );
            
            const currentBlock = bot.blockAt(placePos);
            if (currentBlock && currentBlock.name.includes('air')) {
                try {
                    await bot.placeBlock(currentBlock, new Vec3(0, 1, 0));
                    console.log(`[${bot.username}] Построил мост через пропасть`);
                    return true;
                } catch (placeError) {
                    console.log(`[${bot.username}] Не удалось поставить блок: ${placeError.message}`);
                }
            }
        }
    }
    
    return false;
}

// Функция попытки построить башню вверх
async function tryBuildUp(bot, targetPos) {
    const heightDiff = targetPos.y - bot.entity.position.y;
    
    // Если цель значительно выше (более 2 блоков)
    if (heightDiff > 2) {
        console.log(`[${bot.username}] Цель выше на ${heightDiff.toFixed(1)} блоков, строю башню...`);
        
        // Ищем блоки для строительства
        const buildingBlocks = bot.inventory.items().filter(item => 
            item.name.includes('cobblestone') ||
            item.name.includes('dirt') ||
            item.name.includes('wood') ||
            item.name.includes('stone')
        );
        
        if (buildingBlocks.length > 0) {
            const blockToPlace = buildingBlocks[0];
            await bot.equip(blockToPlace, 'hand');
            
            // Строим башню под собой
            for (let i = 0; i < Math.min(5, heightDiff); i++) {
                const placePos = new Vec3(
                    Math.floor(bot.entity.position.x),
                    Math.floor(bot.entity.position.y) + i,
                    Math.floor(bot.entity.position.z)
                );
                
                const currentBlock = bot.blockAt(placePos);
                if (currentBlock && currentBlock.name.includes('air')) {
                    try {
                        // Смотрим вниз чтобы поставить блок под ногами
                        await bot.look(0, -Math.PI/2, false);
                        await bot.placeBlock(currentBlock, new Vec3(0, 1, 0));
                        
                        // Прыгаем на новый блок
                        bot.setControlState('jump', true);
                        await new Promise(resolve => setTimeout(resolve, 200));
                        bot.setControlState('jump', false);
                        
                        console.log(`[${bot.username}] Построил уровень башни`);
                        
                    } catch (placeError) {
                        console.log(`[${bot.username}] Не удалось построить башню: ${placeError.message}`);
                        break;
                    }
                }
            }
            return true;
        }
    }
    
    return false;
}

// Функция попытки альтернативного пути
async function tryAlternativePath(bot, targetPos) {
    console.log(`[${bot.username}] Пробую альтернативный путь...`);
    
    // Пытаемся обойти препятствие сбоку
    const directions = [
        new Vec3(1, 0, 0),   // право
        new Vec3(-1, 0, 0),  // лево
        new Vec3(0, 0, 1),   // вперед
        new Vec3(0, 0, -1),  // назад
    ];
    
    for (const dir of directions) {
        const testPos = bot.entity.position.plus(dir.scaled(3));
        const block = bot.blockAt(testPos);
        
        // Если в этом направлении проходимо
        if (block && (block.name.includes('air') || isBreakableBlock(block))) {
            // Пытаемся пройти в этом направлении
            const goal = new goals.GoalNear(testPos.x, testPos.y, testPos.z, 1);
            bot.pathfinder.setMovements(bot.movements);
            bot.pathfinder.setGoal(goal);
            
            // Ждем немного
            await new Promise(resolve => setTimeout(resolve, 2000));
            
            // Проверяем сблизились ли с целью
            const newDistance = bot.entity.position.distanceTo(targetPos);
            if (newDistance < bot.entity.position.distanceTo(targetPos)) {
                console.log(`[${bot.username}] Нашел обходной путь`);
                return true;
            }
        }
    }
    
    return false;
}

// Функции для фермерства
async function farmCrop(bot, cropName) {
    const mcData = minecraftData(bot.version);
    const cropBlock = mcData.blocksByName[cropName]?.id;
    if (!cropBlock) {
        bot.chat(`❌ Неизвестное растение: ${cropName}`);
        return false;
    }

    if (state.farmingTasks.has(bot.username)) {
        clearInterval(state.farmingTasks.get(bot.username).interval);
        state.farmingTasks.delete(bot.username);
    }

    let isFarming = true;

    return new Promise((resolve) => {
        const farmInterval = setInterval(async () => {
            if (!isFarming) {
                clearInterval(farmInterval);
                state.farmingTasks.delete(bot.username);
                resolve(true);
                return;
            }

            try {
                // Ищем зрелые растения
                const matureCrops = bot.findBlocks({
                    matching: block => block && block.type === cropBlock && isCropMature(block, cropName),
                    maxDistance: CONFIG.HARVEST_RANGE,
                    count: 20
                });

                // Сортируем по расстоянию
                matureCrops.sort((a, b) => {
                    const distA = bot.entity.position.distanceTo(a);
                    const distB = bot.entity.position.distanceTo(b);
                    return distA - distB;
                });

                for (const cropPos of matureCrops) {
                    if (!isFarming) break;

                    try {
                        const block = bot.blockAt(cropPos);
                        if (!block) continue;

                        const distance = bot.entity.position.distanceTo(cropPos);
                        
                        // Если блок далеко, подходим к нему
                        if (distance > 2) {
                            await moveToPosition(bot, cropPos);
                        }

                        // Проверяем, что блок все еще существует и доступен
                        const currentBlock = bot.blockAt(cropPos);
                        if (!currentBlock || !isCropMature(currentBlock, cropName)) {
                            continue;
                        }

                        // Собираем урожай
                        await bot.dig(block);
                        
                        // Ждем пока предмет упадет и подбираем его
                        await waitForItemCollection(bot, cropPos);
                        
                        // Сажаем новое семя
                        await plantSeeds(bot, cropPos, cropName);
                        
                        // Небольшая пауза между действиями
                        await new Promise(resolve => setTimeout(resolve, 500 + randomDelay()));

                    } catch (err) {
                        if (err.message !== 'Digging aborted' && 
                            !err.message.includes('GoalChanged') && 
                            !err.message.includes('PathStopped')) {
                            console.error('Crop harvesting error:', err);
                        }
                        continue;
                    }
                }

                // Если нет зрелых растений, ждем
                if (matureCrops.length === 0) {
                    await new Promise(resolve => setTimeout(resolve, 3000));
                }

            } catch (err) {
                console.error('Farming error:', err);
            }
        }, 2000);

        state.farmingTasks.set(bot.username, {
            interval: farmInterval,
            stop: () => { isFarming = false; }
        });
    });
}

// Функция для определения зрелости растения
function isCropMature(block, cropName) {
    if (!block) return false;
    
    const metadata = block.metadata;
    
    switch(cropName) {
        case 'wheat':
        case 'carrots':
        case 'potatoes':
        case 'beetroots':
            return metadata === 7; // Полностью выросшие
        case 'nether_wart':
            return metadata === 3; // Зрелый нетерварт
        default:
            return metadata === 7;
    }
}

// Функция для подхода к позиции
async function moveToPosition(bot, targetPos) {
    if (!bot.pathfinder) return false;
    
    try {
        // Останавливаем предыдущее движение
        if (bot.pathfinder.isMoving()) {
            bot.pathfinder.stop();
            await new Promise(resolve => setTimeout(resolve, 100));
        }
        
        // Устанавливаем цель рядом с позицией (на 1 блок дальше)
        const goalPos = targetPos.offset(0, 0, 0);
        const goal = new goals.GoalNear(goalPos.x, goalPos.y, goalPos.z, 1);
        
        bot.pathfinder.setMovements(bot.movements);
        bot.pathfinder.setGoal(goal);
        
        // Ждем достижения цели или таймаута
        await new Promise((resolve) => {
            const checkReached = () => {
                if (!bot.pathfinder || !bot.pathfinder.isMoving()) {
                    resolve();
                    return;
                }
                
                const currentDist = bot.entity.position.distanceTo(targetPos);
                if (currentDist <= 2) {
                    resolve();
                    return;
                }
                
                setTimeout(checkReached, 500);
            };
            
            setTimeout(checkReached, 500);
        });
        
        return true;
    } catch (err) {
        console.error('Move to position error:', err);
        return false;
    }
}

// Функция для ожидания сбора предметов
async function waitForItemCollection(bot, dropPos) {
    return new Promise((resolve) => {
        let itemsCollected = false;
        let checkCount = 0;
        const maxChecks = 10; // Максимум 5 секунд ожидания
        
        const checkInterval = setInterval(() => {
            checkCount++;
            
            // Проверяем есть ли предметы рядом
            const nearbyItems = Object.values(bot.entities).filter(entity => 
                entity.displayName === 'Item' && 
                bot.entity.position.distanceTo(entity.position) <= 3
            );
            
            if (nearbyItems.length === 0 || checkCount >= maxChecks) {
                clearInterval(checkInterval);
                resolve();
                return;
            }
            
            // Автоматически подбираем предметы, подходя ближе
            nearbyItems.forEach(item => {
                const itemDistance = bot.entity.position.distanceTo(item.position);
                if (itemDistance > 1.5) {
                    // Подходим ближе к предмету
                    const goal = new goals.GoalNear(item.position.x, item.position.y, item.position.z, 1);
                    bot.pathfinder.setMovements(bot.movements);
                    bot.pathfinder.setGoal(goal);
                }
            });
            
        }, 500); // Проверяем каждые 500ms
    });
}

// Функция для посадки семян
async function plantSeeds(bot, cropPos, cropName) {
    try {
        // Определяем нужный тип семян
        let seedName;
        switch(cropName) {
            case 'wheat':
                seedName = 'wheat_seeds';
                break;
            case 'carrots':
                seedName = 'carrot';
                break;
            case 'potatoes':
                seedName = 'potato';
                break;
            case 'beetroots':
                seedName = 'beetroot_seeds';
                break;
            case 'nether_wart':
                seedName = 'nether_wart';
                break;
            default:
                seedName = 'wheat_seeds';
        }
        
        // Ищем семена в инвентаре
        const seedItem = bot.inventory.items().find(item => 
            item.name.includes(seedName)
        );
        
        if (!seedItem) {
            console.log(`No seeds found for ${cropName}`);
            return false;
        }
        
        // Экипируем семена
        await bot.equip(seedItem, 'hand');
        
        // Смотрим на блок земли под собранным растением
        const soilPos = new Vec3(cropPos.x, cropPos.y - 1, cropPos.z);
        const soilBlock = bot.blockAt(soilPos);
        
        if (!soilBlock) {
            console.log('No soil block found');
            return false;
        }
        
        // Проверяем что это подходящая почва
        if (!isSuitableSoil(soilBlock, cropName)) {
            console.log('Unsuitable soil for planting');
            return false;
        }
        
        // Сажаем семена
        await bot.placeBlock(soilBlock, new Vec3(0, 1, 0));
        
        return true;
        
    } catch (err) {
        console.error('Planting error:', err);
        return false;
    }
}

// Функция проверки подходящей почвы
function isSuitableSoil(block, cropName) {
    if (!block) return false;
    
    const blockName = block.name;
    
    switch(cropName) {
        case 'nether_wart':
            return blockName.includes('soul_sand');
        case 'wheat':
        case 'carrots':
        case 'potatoes':
        case 'beetroots':
            return blockName.includes('farmland') || 
                   blockName.includes('dirt') || 
                   blockName.includes('grass');
        default:
            return blockName.includes('farmland');
    }
}

async function farmNetherWart(bot) {
    const mcData = minecraftData(bot.version);
    const blockId = mcData.blocksByName['nether_wart']?.id;
    
    if (!blockId) {
        bot.chat('Не могу найти блок nether_wart в этой версии');
        return false;
    }

    let isFarming = true;

    return new Promise((resolve) => {
        const farmInterval = setInterval(async () => {
            if (!isFarming) {
                clearInterval(farmInterval);
                resolve(true);
                return;
            }

            try {
                // Ищем зрелый нетерварт
                const matureWarts = bot.findBlocks({
                    matching: block => block && block.type === blockId && block.metadata === 3,
                    maxDistance: CONFIG.HARVEST_RANGE,
                    count: 20
                });

                // Сортируем по расстоянию
                matureWarts.sort((a, b) => {
                    const distA = bot.entity.position.distanceTo(a);
                    const distB = bot.entity.position.distanceTo(b);
                    return distA - distB;
                });

                for (const wartPos of matureWarts) {
                    if (!isFarming) break;

                    try {
                        const block = bot.blockAt(wartPos);
                        if (!block) continue;

                        const distance = bot.entity.position.distanceTo(wartPos);
                        
                        // Если блок далеко, подходим к нему
                        if (distance > 2) {
                            await moveToPosition(bot, wartPos);
                        }

                        // Проверяем, что блок все еще существует и зрелый
                        const currentBlock = bot.blockAt(wartPos);
                        if (!currentBlock || currentBlock.metadata !== 3) {
                            continue;
                        }

                        // Собираем нетерварт
                        await bot.dig(block);
                        
                        // Ждем сбор предметов
                        await waitForItemCollection(bot, wartPos);
                        
                        // Сажаем новый нетерварт
                        await plantSeeds(bot, wartPos, 'nether_wart');
                        
                        // Небольшая пауза
                        await new Promise(resolve => setTimeout(resolve, 500 + randomDelay()));

                    } catch (err) {
                        if (err.message !== 'Digging aborted' && 
                            !err.message.includes('GoalChanged') && 
                            !err.message.includes('PathStopped')) {
                            console.error('Nether wart harvesting error:', err);
                        }
                        continue;
                    }
                }

                // Если нет зрелых растений, ждем
                if (matureWarts.length === 0) {
                    await new Promise(resolve => setTimeout(resolve, 3000));
                }

            } catch (err) {
                console.error('Nether wart farming error:', err);
            }
        }, 2000);

        state.farmingTasks.set(bot.username, {
            interval: farmInterval,
            stop: () => { isFarming = false; }
        });
    });
}

function stopFarming(bot) {
    if (state.farmingTasks.has(bot.username)) {
        state.farmingTasks.get(bot.username).stop();
        state.farmingTasks.delete(bot.username);
        
        // Останавливаем движение если есть
        if (bot.pathfinder && bot.pathfinder.isMoving()) {
            bot.pathfinder.stop();
        }
        
        bot.chat('Фермерство остановлено');
    }
}

// Функция для старта автоматического сбора предметов
function startItemCollection(bot) {
    if (state.collectionIntervals.has(bot.username)) {
        stopItemCollection(bot);
    }

    let isCollecting = true;

    const collectInterval = setInterval(() => {
        if (!isCollecting) return;

        try {
            const items = Object.values(bot.entities).filter(entity => 
                entity.displayName === 'Item' && 
                bot.entity.position.distanceTo(entity.position) <= CONFIG.ITEM_COLLECTION_RANGE
            );

            for (const item of items) {
                if (!isCollecting) break;
                
                bot.pathfinder.setMovements(bot.movements);
                bot.pathfinder.setGoal(new goals.GoalFollow(item, 1), true);
                
                setTimeout(() => {
                    bot.pathfinder.stop();
                }, 500 + randomDelay());
            }
        } catch (err) {
            console.error('Ошибка при сборе предметов:', err);
        }
    }, 2000 + randomDelay());

    state.collectionIntervals.set(bot.username, {
        interval: collectInterval,
        stop: () => { isCollecting = false; }
    });
}

// Функция для остановки сбора предметов
function stopItemCollection(bot) {
    if (state.collectionIntervals.has(bot.username)) {
        state.collectionIntervals.get(bot.username).stop();
        clearInterval(state.collectionIntervals.get(bot.username).interval);
        state.collectionIntervals.delete(bot.username);
    }
}

// Обновленная функция атаки с постоянным отслеживанием
function startAttack(bot, targetUsername) {
    if (state.attackTasks.has(bot.username)) {
        stopAttack(bot);
    }

    let isAttacking = true;
    let headTracker = null;

    // Инициализация трекера головы
    try {
        headTracker = new HeadTracker(bot);
    } catch (error) {
        console.error(`Ошибка инициализации HeadTracker для ${bot.username}:`, error);
        bot.chat('❌ Ошибка инициализации системы атаки');
        return;
    }

    // Оптимизация настроек движений для быстрой атаки
    if (bot.movements) {
        bot.movements.allowSprinting = true;
        bot.movements.scafoldingBlocks = [];
        bot.movements.canDig = false;
        bot.movements.allow1by1towers = false;
        bot.movements.allowParkour = true;
        bot.movements.allowFreeMotion = true;
        bot.movements.maxDropDown = 4;
        // Увеличиваем скорость передвижения
        bot.movements.speed = CONFIG.MOVEMENT.SPRINT_SPEED;
    }

    const attackInterval = setInterval(async () => {
        if (!isAttacking) {
            clearInterval(attackInterval);
            state.attackTasks.delete(bot.username);
            return;
        }

        try {
            const target = bot.players[targetUsername]?.entity;
            if (!target) {
                bot.chat(`❌ Игрок ${targetUsername} не найден`);
                stopAttack(bot);
                return;
            }

            const distance = bot.entity.position.distanceTo(target.position);

            // Проверяем, не слишком ли далеко цель
            if (distance > CONFIG.TRACKING_RANGE) {
                bot.chat(`❌ Цель ${targetUsername} слишком далеко (${Math.floor(distance)} блоков)`);
                stopAttack(bot);
                return;
            }

            // Постоянное слежение за целью
            if (headTracker && target) {
                headTracker.update(target);
            }

            if (distance > CONFIG.ATTACK_RANGE) {
                // Цель далеко - БЫСТРОЕ преследование как в /goto
                bot.setControlState('sprint', true);
                bot.setControlState('forward', true);
                
                // Используем быстрое преследование как в gotoPlayer
                const goal = new goals.GoalFollow(target, CONFIG.ATTACK_RANGE - 0.5);
                bot.pathfinder.setMovements(bot.movements);
                bot.pathfinder.setGoal(goal, true);
                
            } else {
                // Цель близко - атака
                bot.pathfinder.stop();
                bot.setControlState('forward', false);
                bot.setControlState('sprint', false);

                // Атака с учетом кулдауна оружия
                const now = Date.now();
                const lastAttack = state.pvpLastAttack.get(bot.username) || 0;
                const weaponSpeed = headTracker ? headTracker.getCurrentWeaponSpeed() : CONFIG.PVP.ATTACK_SPEED.HAND;
                
                if (now - lastAttack >= weaponSpeed) {
                    performAttack(bot, target, headTracker);
                    state.pvpLastAttack.set(bot.username, now);
                }

                // Легкое страфтование в ближнем бою для уклонения
                if (Math.random() < 0.3) {
                    const strafeDirection = Math.random() < 0.5 ? 'left' : 'right';
                    bot.setControlState(strafeDirection, true);
                    setTimeout(() => bot.setControlState(strafeDirection, false), 100);
                }
            }

        } catch (err) {
            console.error('Ошибка в атаке:', err);
            if (err.message !== 'Digging aborted' && !err.message.includes('GoalChanged')) {
                bot.chat('❌ Ошибка при атаке');
            }
        }
    }, 50); // Быстрый интервал обновления для плавного движения

    state.attackTasks.set(bot.username, {
        interval: attackInterval,
        stop: () => { 
            isAttacking = false;
            if (bot.pathfinder) bot.pathfinder.stop();
            bot.setControlState('sprint', false);
            bot.setControlState('forward', false);
            bot.clearControlStates();
        }
    });
}

// Исправленная функция выполнения атаки
function performAttack(bot, target, headTracker) {
    if (!target || !bot.entity) return;

    try {
        // Быстрый поворот головы к цели
        if (headTracker) {
            headTracker.fastUpdate(target); // Используем быстрый метод
        }
        
        // Точный взгляд на цель перед атакой
        const targetPos = target.position.offset(0, target.height * 0.7, 0);
        bot.lookAt(targetPos, true);
        
        // Критическая атака с высокой вероятностью
        const isCritical = Math.random() < 0.85;
        
        if (isCritical) {
            bot.setControlState('jump', true);
            setTimeout(() => {
                bot.setControlState('jump', false);
                bot.attack(target);
                bot.swingArm();
            }, CONFIG.PVP.CRIT_JUMP_DELAY);
        } else {
            bot.attack(target);
            bot.swingArm();
        }

    } catch (error) {
        console.error('Ошибка при выполнении атаки:', error);
    }
}

function stopAttack(bot) {
    if (state.attackTasks.has(bot.username)) {
        state.attackTasks.get(bot.username).stop();
        state.attackTasks.delete(bot.username);
        if (bot.pathfinder) bot.pathfinder.stop();
    }
}

// Функции для защиты
function startDefend(bot) {
    if (state.defendTasks.has(bot.username)) {
        stopDefend(bot);
    }

    let isDefending = true;
    let tickCounter = 0;

    const defendInterval = setInterval(async () => {
        if (!isDefending) {
            clearInterval(defendInterval);
            state.defendTasks.delete(bot.username);
            return;
        }

        const hostileMobs = Object.values(bot.entities)
            .filter(e => e.type === 'mob' && e.displayName &&
                ['Zombie', 'Skeleton', 'Spider', 'Creeper', 'Enderman', 'Witch'].includes(e.displayName) &&
                bot.entity.position.distanceTo(e.position) <= CONFIG.TRACKING_RANGE);

        if (hostileMobs.length === 0) return;

        const nearestMob = hostileMobs.reduce((nearest, mob) => {
            const distance = bot.entity.position.distanceTo(mob.position);
            return distance < nearest.distance ? { mob, distance } : nearest;
        }, { mob: null, distance: Infinity });

        if (!nearestMob.mob) return;

        const distance = bot.entity.position.distanceTo(nearestMob.mob.position);
        if (distance > CONFIG.ATTACK_RANGE) {
            bot.pathfinder.setMovements(bot.movements);
            bot.pathfinder.setGoal(new goals.GoalFollow(nearestMob.mob, CONFIG.ATTACK_RANGE - 0.5), true);
        } else {
            bot.pathfinder.stop();

            if (tickCounter % CONFIG.ATTACK_COOLDOWN === 0) {
                setTimeout(() => {
                    bot.setControlState('jump', true);
                    setTimeout(() => {
                        bot.setControlState('jump', false);
                        setTimeout(async () => {
                            await snapAttack(bot, nearestMob.mob);
                        }, randomDelay() / 2);
                    }, 100 + randomDelay() / 2);
                }, randomDelay());
            }
        }

        tickCounter++;
    }, 50 + randomDelay() / 2);

    state.defendTasks.set(bot.username, {
        interval: defendInterval,
        stop: () => { isDefending = false; }
    });
}

function stopDefend(bot) {
    if (state.defendTasks.has(bot.username)) {
        state.defendTasks.get(bot.username).stop();
        state.defendTasks.delete(bot.username);
        if (bot.pathfinder) bot.pathfinder.stop();
    }
}

// Функции для телепортации
function sendTpaRequest(fromBot, toBotName) {
    if (!state.tpaRequests.has(toBotName)) {
        state.tpaRequests.set(toBotName, new Map());
    }
    state.tpaRequests.get(toBotName).set(fromBot.username, fromBot);
    fromBot.chat(`Запрос на телепортацию отправлен боту ${toBotName}`);
}

function acceptTpaRequest(bot, fromBotName) {
    if (!state.tpaRequests.has(bot.username)) return false;

    const request = state.tpaRequests.get(bot.username).get(fromBotName);
    if (!request) return false;

    const targetPos = bot.entity.position;
    request.chat(`Телепортируюсь к ${bot.username}`);

    request.look(Math.random() * Math.PI * 2, Math.random() * Math.PI - Math.PI / 2);

    setTimeout(() => {
        request.lookAt(targetPos);
        setTimeout(() => {
            request.teleport(targetPos);
        }, 500 + randomDelay());
    }, 500 + randomDelay());

    state.tpaRequests.get(bot.username).delete(fromBotName);
    return true;
}

// Функции для крафта
async function craftItem(bot, recipeName) {
    const recipe = state.craftingRecipes[recipeName];
    if (!recipe) return false;

    const craftingTable = bot.findBlock({
        matching: bot.mcData.blocksByName['crafting_table']?.id,
        maxDistance: 3
    });

    if (!craftingTable && recipeName !== 'стол') {
        bot.chat('Нужен верстак для крафта');
        return false;
    }

    for (const [item, count] of Object.entries(recipe.ingredients)) {
        const items = bot.inventory.items().filter(i => i.name.includes(item));
        if (items.reduce((sum, i) => sum + i.count, 0) < count) {
            bot.chat(`Не хватает ${item} (нужно ${count})`);
            return false;
        }
    }

    try {
        bot.look(Math.random() * Math.PI * 2, Math.random() * Math.PI - Math.PI / 2);
        await new Promise(resolve => setTimeout(resolve, randomDelay()));

        if (craftingTable) {
            bot.pathfinder.setMovements(bot.movements);
            bot.pathfinder.setGoal(new goals.GoalNear(craftingTable.position.x, craftingTable.position.y, craftingTable.position.z, 1), true);
            await bot.waitForTicks(20 + Math.floor(randomDelay() / 50));
            bot.pathfinder.stop();

            bot.lookAt(craftingTable.position.offset(0.5, 0.5, 0.5));
            await new Promise(resolve => setTimeout(resolve, randomDelay()));

            await bot.craft(recipe.result, recipe.amount, craftingTable);
        } else {
            await bot.craft(recipe.result, recipe.amount);
        }

        bot.chat(`Скрафтил ${recipe.result} x${recipe.amount}`);
        return true;
    } catch (err) {
        bot.chat(`Ошибка крафта: ${err.message}`);
        return false;
    }
}

function startAutoCraft(bot, recipeName) {
    if (state.autoCraftTasks.has(bot.username)) {
        stopAutoCraft(bot);
    }

    let isCrafting = true;

    const craftInterval = setInterval(async () => {
        if (!isCrafting) {
            clearInterval(craftInterval);
            state.autoCraftTasks.delete(bot.username);
            return;
        }

        await craftItem(bot, recipeName);
    }, 5000 + randomDelay());

    state.autoCraftTasks.set(bot.username, {
        interval: craftInterval,
        stop: () => { isCrafting = false; }
    });
}

function stopAutoCraft(bot) {
    if (state.autoCraftTasks.has(bot.username)) {
        state.autoCraftTasks.get(bot.username).stop();
        state.autoCraftTasks.delete(bot.username);
    }
}

// Интерактивный инвентарь
function showInventory(ctx, bot, page = 0) {
    const items = bot.inventory.items();
    const totalPages = Math.ceil(items.length / CONFIG.INVENTORY_PAGE_SIZE);

    if (page >= totalPages) page = totalPages - 1;
    if (page < 0) page = 0;

    const pageItems = items.slice(
        page * CONFIG.INVENTORY_PAGE_SIZE,
        (page + 1) * CONFIG.INVENTORY_PAGE_SIZE
    );

    let message = `📦 Инвентарь бота ${bot.username} (Страница ${page + 1}/${totalPages}):\n`;
    pageItems.forEach((item, index) => {
        message += `${index + 1}. ${item.name} x${item.count}\n`;
    });

    const keyboard = [];
    const row = [];

    for (let i = 0; i < pageItems.length; i++) {
        row.push({ text: `${i + 1}`, callback_data: `inv_action_${bot.username}_equip_${page * CONFIG.INVENTORY_PAGE_SIZE + i}` });
        if (row.length >= 3) {
            keyboard.push(row.slice());
            row.length = 0;
        }
    }
    if (row.length > 0) keyboard.push(row.slice());

    const navRow = [];
    if (page > 0) {
        navRow.push({ text: '⬅️ Назад', callback_data: `inv_action_${bot.username}_page_${page - 1}` });
    }
    navRow.push({ text: '❌ Закрыть', callback_data: `inv_action_${bot.username}_close` });
    if (page < totalPages - 1) {
        navRow.push({ text: 'Вперед ➡️', callback_data: `inv_action_${bot.username}_page_${page + 1}` });
    }
    keyboard.push(navRow);

    state.inventorySessions.set(`${ctx.from.id}_${bot.username}`, {
        bot,
        page
    });

    return ctx.reply(message, { reply_markup: { inline_keyboard: keyboard } });
}

function handleInventoryAction(ctx, botUsername, action, data) {
    const sessionKey = `${ctx.from.id}_${botUsername}`;
    const session = state.inventorySessions.get(sessionKey);
    if (!session) return ctx.answerCbQuery('Сессия инвентаря не найдена');

    const userBots = getUserBots(ctx.from.id);
    const bot = userBots.get(botUsername);
    if (!bot) return ctx.answerCbQuery('Бот не найден');

    if (action === 'close') {
        state.inventorySessions.delete(sessionKey);
        return ctx.deleteMessage();
    }
    else if (action === 'page') {
        return showInventory(ctx, bot, parseInt(data));
    }
    else if (action === 'equip') {
        const slot = parseInt(data);
        const item = bot.inventory.slots[slot];
        if (item) {
            setTimeout(() => {
                bot.equip(item, 'hand');
                setTimeout(() => {
                    bot.look(Math.random() * Math.PI * 2, Math.random() * Math.PI - Math.PI / 2);
                }, randomDelay());
            }, randomDelay());
            ctx.answerCbQuery(`Экипирован предмет: ${item.name}`);
        } else {
            ctx.answerCbQuery('Слот пуст');
        }
    }
}

// Проверка авторизации
function isAuthorized(ctx) {
    if (!ctx.from) return false;
    
    // Перезагружаем данные перед проверкой
    state.authorizedUsers = loadAuthorizedUsers();
    state.adminUsers = loadAdmins();
    
    const userId = ctx.from.id;
    return state.authorizedUsers[userId] || state.adminUsers.has(userId);
}

function reloadAuthData() {
    state.authorizedUsers = loadAuthorizedUsers();
    state.adminUsers = loadAdmins();
    console.log('Данные авторизации перезагружены');
}

// Мидлварь для проверки авторизации
function authMiddleware(ctx, next) {
    // Перезагружаем данные перед проверкой
    reloadAuthData();
    
    if (ctx.message && ctx.message.text && ctx.message.text.startsWith('/start')) {
        return next();
    }

    if (ctx.message && ctx.message.text && ctx.message.text.startsWith('/events')) {
        return next();
    }

    if (!isAuthorized(ctx)) {
        if (ctx.message) {
            ctx.reply('❌ Доступ запрещен. Сначала выполните /start с паролем');
        }
        return;
    }

    return next();
}

// Функция для проверки событий
function startEventChecking(bot, ctx) {
    if (state.eventIntervals.has(bot.username)) {
        stopEventChecking(bot);
    }

    if (!state.eventSubscribers.has(bot.username)) {
        state.eventSubscribers.set(bot.username, new Set());
    }
    state.eventSubscribers.get(bot.username).add(ctx.from.id);

    let isChecking = true;

    const eventInterval = setInterval(async () => {
        if (!isChecking) return;

        try {
            bot.chat('/event delay');
            
            const response = await new Promise(resolve => {
                const listener = (message) => {
                    if (typeof message === 'string' && message.includes('Следующее событие')) {
                        bot.removeListener('message', listener);
                        resolve(message);
                    }
                };
                bot.on('message', listener);
                
                setTimeout(() => {
                    bot.removeListener('message', listener);
                    resolve(null);
                }, 10000);
            });

            if (response) {
                state.eventSubscribers.get(bot.username).forEach(userId => {
                    state.tgBot.telegram.sendMessage(userId, `📢 ${bot.username}: ${response}`);
                });
            }
        } catch (err) {
            console.error('Ошибка при проверке событий:', err);
        }
    }, CONFIG.EVENT_CHECK_INTERVAL);

    state.eventIntervals.set(bot.username, {
        interval: eventInterval,
        stop: () => { isChecking = false; }
    });

    ctx.reply(`🔔 Бот ${bot.username} начал проверку событий. Ответы будут приходить сюда.`);
}

function stopEventChecking(bot) {
    if (state.eventIntervals.has(bot.username)) {
        state.eventIntervals.get(bot.username).stop();
        state.eventIntervals.delete(bot.username);
    }
    
    if (state.eventSubscribers.has(bot.username)) {
        state.eventSubscribers.delete(bot.username);
    }
}

// Инициализация Telegram бота
function initTelegramBot() {
    state.tgBot = new Telegraf(CONFIG.TELEGRAM_TOKEN);

    // Команда /start
    state.tgBot.command('start', (ctx) => {
        const args = ctx.message.text.split(' ');
        if (args.length < 2) {
            return ctx.reply('Используйте /start <пароль> для авторизации');
        }
        
        const password = args[1];
        const userId = ctx.from.id;
        
        // Перезагружаем данные перед проверкой
        state.authorizedUsers = loadAuthorizedUsers();
        state.adminUsers = loadAdmins();
        
        if (password === CONFIG.BOT_PASSWORD) {
            state.authorizedUsers[userId] = {
                username: ctx.from.username || ctx.from.first_name,
                authorizedAt: new Date().toISOString()
            };
            saveAuthorizedUsers();
            logAction(userId, ctx.from.username, 'auth', 'success');
            ctx.reply('✅ Вы авторизованы! Используйте /help для списка команд');
        }
        else if (password === CONFIG.ADMIN_PASSWORD) {
            state.authorizedUsers[userId] = {
                username: ctx.from.username || ctx.from.first_name,
                authorizedAt: new Date().toISOString()
            };
            state.adminUsers.add(userId);
            saveAuthorizedUsers();
            saveAdmins();
            logAction(userId, ctx.from.username, 'auth', 'admin_success');
            ctx.reply('👑 Вы авторизованы как администратор! Используйте /help для списка команд');
        } 
        else {
            logAction(userId, ctx.from.username, 'auth', 'failed');
            ctx.reply('❌ Неверный пароль');
        }
    });

    // Команда /ask
    state.tgBot.command('ask', async (ctx) => {
        const question = ctx.message.text.split(' ').slice(1).join(' ');
        if (!question) return ctx.reply('Напишите вопрос: /ask <текст>');

        ctx.reply('🤖 Думаю...');
        try {
            const answer = await askDeepSeek(question);
            ctx.reply(`💡 Ответ DeepSeek:\n${answer}`);
        } catch (error) {
            console.error('Ошибка DeepSeek:', error);
            ctx.reply(`❌ Ошибка: ${error.message}`);
        }
    });

    // Команда /ds
    state.tgBot.command('ds', async (ctx) => {
        const args = ctx.message.text.split(' ').slice(1);
        if (args.length === 0) return ctx.reply('Использование: /ds <вопрос> [параметры]');

        let question = args.join(' ');
        let parameters = {};

        const tempMatch = question.match(/temp[=:](\d+\.?\d*)/);
        if (tempMatch) {
            parameters.temperature = parseFloat(tempMatch[1]);
            question = question.replace(tempMatch[0], '').trim();
        }

        const maxLenMatch = question.match(/maxtokens[=:](\d+)/);
        if (maxLenMatch) {
            parameters.max_tokens = parseInt(maxLenMatch[1]);
            question = question.replace(maxLenMatch[0], '').trim();
        }

        if (!question) return ctx.reply('Укажите вопрос после параметров');

        // Используем контекст пользователя Telegram
        const username = ctx.from.username || `tg_${ctx.from.id}`;
        updateChatMemory(username, question, false);

        ctx.reply('🤖 DeepSeek обрабатывает запрос...');
        
        try {
            const answer = await askDeepSeek(question, parameters, username);
            
            // Сохраняем ответ в память
            updateChatMemory(username, answer, true);
            
            ctx.reply(`💡 DeepSeek ответ:\n${answer}`);
        } catch (error) {
            ctx.reply(`❌ Ошибка DeepSeek: ${error.message}`);
        }
    });

    // Команда /dsreset
    state.tgBot.command('dsreset', (ctx) => {
        resetDeepSeekSession(ctx.from.id);
        ctx.reply('✅ Сессия DeepSeek сброшена');
    });

    // Команда /chat
    state.tgBot.command('chat', async (ctx) => {
        const args = ctx.message.text.split(' ').slice(1);
        if (args.length < 2) return ctx.reply('Использование: /chat <бот> <сообщение>');

        const [botName, ...messageParts] = args;
        const message = messageParts.join(' ');

        let targetBot = null;
        for (const [userId, bots] of state.userBots) {
            if (bots.has(botName)) {
                targetBot = bots.get(botName);
                break;
            }
        }

        if (!targetBot) return ctx.reply(`❌ Бот "${botName}" не найден!`);

        try {
            const response = await askDeepSeek(message, {
                temperature: 0.8,
                max_tokens: 50
            });
            targetBot.chat(response);
            ctx.reply(`💬 ${botName} через DeepSeek: "${response}"`);
        } catch (error) {
            console.error('Ошибка DeepSeek:', error);
            ctx.reply(`❌ Ошибка: ${error.message}`);
        }
    });

    // Команда /mine
    state.tgBot.command('mine', async ctx => {
        const userId = ctx.from.id;
        if (!state.authorizedUsers[userId]) return ctx.reply('❌ Доступ запрещен');

        const args = ctx.message.text.split(' ').slice(1);
        if (args.length < 3) return ctx.reply('Использование: /mine <ник-бота> <название-блока> <количество>');

        const [botUsername, blockName, countStr] = args;
        const count = parseInt(countStr);

        if (isNaN(count)) return ctx.reply('❌ Укажите корректное количество блоков');
        if (count < 1) return ctx.reply('❌ Количество блоков должно быть больше 0');

        const userBots = getUserBots(userId);
        const bot = userBots.get(botUsername);

        if (!bot) return ctx.reply(`❌ Бот с ником ${botUsername} не найден или не запущен`);

        if (state.farmingTasks.has(botUsername)) {
            state.farmingTasks.get(botUsername).stop();
            state.farmingTasks.delete(botUsername);
        }
        if (state.attackTasks.has(botUsername)) {
            state.attackTasks.get(botUsername).stop();
            state.attackTasks.delete(botUsername);
        }
        if (state.defendTasks.has(botUsername)) {
            state.defendTasks.get(botUsername).stop();
            state.defendTasks.delete(botUsername);
        }

        ctx.reply(`⛏️ Бот ${bot.username} начинает добычу ${count} блоков ${blockName}...`);

        try {
            const success = await mineBlock(bot, blockName, count);
            ctx.reply(success ? 
                `✅ Бот ${bot.username} завершил добычу блоков ${blockName}` : 
                `❌ Бот ${bot.username} не смог добыть блоки ${blockName}`);
        } catch (err) {
            ctx.reply(`❌ Ошибка при добыче: ${err.message}`);
        }
    });

    // Команда /stopmine
    state.tgBot.command('stopmine', ctx => {
        const userId = ctx.from.id;
        if (!state.authorizedUsers[userId]) return ctx.reply('❌ Доступ запрещен');

        const [_, botUsername] = ctx.message.text.split(' ');
        if (!botUsername) return ctx.reply('Укажите ник бота: /stopmine <ник>');

        let bot = null;
        for (const [userId, userBots] of state.userBots) {
            if (userBots.has(botUsername)) {
                bot = userBots.get(botUsername);
                break;
            }
        }

        if (!bot) return ctx.reply(`❌ Бот с ником ${botUsername} не найден`);

        stopMine(bot);
        ctx.reply(`⛏️ Добыча остановлена для бота ${botUsername}`);
    });

    // Применение мидлвари авторизации
    state.tgBot.use(authMiddleware);

    // Команда /pvp
    state.tgBot.command('pvp', ctx => {
        const userId = ctx.from.id;
        if (!state.adminUsers.has(userId)) {
            return ctx.reply('❌ Эта команда доступна только администраторам');
        }

        const args = ctx.message.text.split(' ').slice(1);
        if (args.length < 2) {
            return ctx.reply('Использование: /pvp <ник-бота> <старт/стоп>');
        }

        const [botUsername, action] = args;
        let bot = null;

        for (const [userId, userBots] of state.userBots) {
            if (userBots.has(botUsername)) {
                bot = userBots.get(botUsername);
                break;
            }
        }

        if (!bot) {
            return ctx.reply(`❌ Бот с ником ${botUsername} не найден или не запущен`);
        }

        if (action === 'старт') {
            startPvP(bot);
            ctx.reply(`⚔️ Бот ${bot.username} начал PvP режим`);
        } 
        else if (action === 'стоп') {
            stopPvP(bot);
            ctx.reply(`🛑 Бот ${bot.username} прекратил PvP`);
        } 
        else {
            ctx.reply('Неизвестное действие. Используйте "старт" или "стоп"');
        }
    });

    // Команда /temate
    state.tgBot.command('temate', ctx => {
        const userId = ctx.from.id;
        if (!state.authorizedUsers[userId]) return ctx.reply('❌ Доступ запрещен');
        if (!state.adminUsers.has(userId)) return ctx.reply('❌ Эта команда доступна только администраторам');

        const args = ctx.message.text.split(' ').slice(1);
        if (args.length < 3) return ctx.reply('Использование: /temate <ник-бота> <добавить/удалить> <ник>');

        const [botUsername, action, teammate] = args;

        let bot = null;
        for (const [userId, userBots] of state.userBots) {
            if (userBots.has(botUsername)) {
                bot = userBots.get(botUsername);
                break;
            }
        }

        if (!bot) return ctx.reply(`❌ Бот с ником ${botUsername} не найден или не запущен`);

        if (action === 'добавить') {
            addPvPTeammate(bot, teammate);
            ctx.reply(`✅ Игрок ${teammate} добавлен в список союзников для бота ${botUsername}`);
        } else if (action === 'удалить') {
            removePvPTeammate(bot, teammate);
            ctx.reply(`✅ Игрок ${teammate} удален из списка союзников для бота ${botUsername}`);
        } else {
            ctx.reply('Неизвестное действие. Используйте "добавить" или "удалить"');
        }
    });

    // Обработчик интерактивного инвентаря
    state.tgBot.action(/inv_action_(.+)_(.+)_(.+)/, async (ctx) => {
        const [, botUsername, action, data] = ctx.match;
        await handleInventoryAction(ctx, botUsername, action, data);
    });

     // Команда /help
    state.tgBot.command('help', (ctx) => {
        const userId = ctx.from.id;
        const isAdmin = state.adminUsers.has(userId);

        let helpMessage = `
🤖 Доступные команды:

👥 **Обычные команды:**
/start <пароль> - Авторизация
/events <бот> [стоп] - Проверка событий на сервере
/ask <вопрос> - Задать вопрос DeepSeek
/chat <бот> <сообщение> - Чат через DeepSeek
/ds <вопрос> - Вопрос к DeepSeek (расширенный)
/dsreset - Сбросить сессию DeepSeek

👑 **Админские команды:**`;

        if (isAdmin) {
            helpMessage += `
/newbot <сервер> <ник> [версия] - Создать бота
/startbot <ник> - Запустить бота
/stopbot <ник> - Остановить бота
/deletebot <ник> - Удалить бота
/listbots - Список ботов
/chest <бот> <x> <y> <z> <слот>
/goto <бот> <игрок> - Подойти к игроку
/mine <бот> <блок> <количество> - Добыть блоки
/stopmine <бот> - Остановить добычу
/command <бот> <команда> - Выполнить команду
/status <бот> - Статус бота
/say <бот> <сообщение> - Написать в чат
/whisper <бот> <игрок> <сообщение> - Шепнуть игроку
/screen <бот> - Скриншот того что видит бот
/inventory <бот> - Показать инвентарь
/farm <бот> <растение> - Автофермерство
/stopfarm <бот> - Остановить фермерство
/attack <бот> <цель> - Атаковать игрока
/stopattack <бот> - Остановить атаку
/defend <бот> - Защита от мобов
/stopdefend <бот> - Остановить защиту
/tpa <бот> <цель> - Запрос телепортации
/tpaccept <бот> <отправитель> - Принять запрос
/craft <бот> <рецепт> - Скрафтить предмет
/recipes - Список рецептов
/autocraft <бот> <рецепт> - Автокрафт
/pvp <бот> старт/стоп - PvP
/temate <бот> <цель> - Не атаковать
/stopautocraft <бот> - Остановить автокрафт`;
        } else {
            helpMessage += `
            
❌ Остальные команды доступны только администраторам.`;
        }

        ctx.reply(helpMessage);
    });

    // Команда /chest
    state.tgBot.command('chest', async (ctx) => {
        const args = ctx.message.text.split(' ').slice(1);

        if (args.length < 2) {
            return ctx.reply('Использование:\n/chest <бот> <слот> - для открытого сундука\n/chest <бот> <x> <y> <z> <слот> - для сундука по координатам');
        }

        let botName, slotSelector, position = null;

        if (args.length === 2) {
            [botName, slotSelector] = args;
        } else if (args.length === 5) {
            [botName, x, y, z, slotSelector] = args;
            try {
                position = new Vec3(parseInt(x), parseInt(y), parseInt(z));
            } catch (e) {
                return ctx.reply('❌ Неверные координаты. Используйте целые числа');
            }
        } else {
            return ctx.reply('Неверный формат команды. Используйте:\n/chest <бот> <слот>\nили\n/chest <бот> <x> <y> <z> <слот>');
        }

        let targetBot = null;
        for (const [userId, bots] of state.userBots) {
            if (bots.has(botName)) {
                targetBot = bots.get(botName);
                break;
            }
        }

        if (!targetBot) {
            return ctx.reply(`❌ Бот ${botName} не найден!`);
        }

        if (!targetBot._client || typeof targetBot._client.chat !== 'function') {
            return ctx.reply(`❌ Бот ${botName} не подключен к серверу`);
        }

        try {
            ctx.reply(`🛒 Бот ${botName} пытается взаимодействовать с контейнером...`);

            if (!slotSelector.includes(':')) {
                return ctx.reply('❌ Неверный формат слота. Используйте "строка:столбец" (например: 2:4)');
            }

            const success = await interactWithContainer(targetBot, position, slotSelector);

            if (success) {
                ctx.reply(`✅ Бот ${botName} успешно выполнил действие с контейнером`);
            } else {
                ctx.reply(`❌ Не удалось взаимодействовать с контейнером`);
            }
        } catch (err) {
            console.error('Ошибка в команде /chest:', err);
            ctx.reply(`⚠️ Произошла ошибка: ${err.message}`);
        }
    });

    // Команда /newbot
    state.tgBot.command('newbot', async (ctx) => {
        const userId = ctx.from.id;
        if (!isAuthorized(ctx)) return;

        const args = ctx.message.text.split(' ').slice(1);
        if (args.length < 2) return ctx.reply('Использование: /newbot <сервер> <ник> [версия]');

        const [server, username, version = CONFIG.DEFAULT_VERSION] = args;
        const userBots = getUserBots(userId);

        if (!state.adminUsers.has(userId) && userBots.size >= CONFIG.MAX_BOTS_PER_USER) {
            return ctx.reply(`❌ Вы не можете иметь более ${CONFIG.MAX_BOTS_PER_USER} ботов`);
        }

        try {
            const bot = createMinecraftBot(server, username, version, userId);

            if (!state.botConfigs.has(userId)) {
                state.botConfigs.set(userId, new Map());
            }
            state.botConfigs.get(userId).set(username, { server, version, username });
            saveBotConfigs();

            userBots.set(username, bot);
            ctx.reply(`✅ Бот создан:\nНик: ${username}\nСервер: ${server}`);
        } catch (err) {
            ctx.reply(`❌ Ошибка: ${err.message}`);
        }
    });

    // Команда /startbot
    state.tgBot.command('startbot', ctx => {
        const userId = ctx.from.id;
        if (!state.authorizedUsers[userId]) return ctx.reply('❌ Доступ запрещен');

        const [_, username] = ctx.message.text.split(' ');
        if (!username) return ctx.reply('Укажите ник бота: /startbot <ник>');

        const userBots = getUserBots(userId);
        const botConfigs = state.botConfigs.get(userId);

        if (!botConfigs || !botConfigs.has(username)) {
            return ctx.reply('❌ Бот с таким ником не найден');
        }

        if (userBots.has(username)) {
            return ctx.reply('ℹ️ Этот бот уже запущен');
        }

        try {
            const config = botConfigs.get(username);
            const bot = createMinecraftBot(config.server, config.username, config.version, userId);
            userBots.set(username, bot);
            ctx.reply(`✅ Бот ${username} запущен на сервере ${config.server}`);
        } catch (err) {
            ctx.reply(`❌ Ошибка запуска: ${err.message}`);
        }
    });

    // Команда /stopbot
    state.tgBot.command('stopbot', ctx => {
        const userId = ctx.from.id;
        if (!state.authorizedUsers[userId]) return ctx.reply('❌ Доступ запрещен');

        const [_, username] = ctx.message.text.split(' ');
        if (!username) return ctx.reply('Укажите ник бота: /stopbot <ник>');

        const userBots = getUserBots(userId);
        const bot = userBots.get(username);

        if (!bot) {
            return ctx.reply(`❌ Бот с ником ${username} не найден или уже остановлен`);
        }

        if (state.miningTasks.has(username)) {
            state.miningTasks.get(username).stop();
            state.miningTasks.delete(username);
        }
        if (state.farmingTasks.has(username)) {
            state.farmingTasks.get(username).stop();
            state.farmingTasks.delete(username);
        }
        if (state.attackTasks.has(username)) {
            state.attackTasks.get(username).stop();
            state.attackTasks.delete(username);
        }
        if (state.defendTasks.has(username)) {
            state.defendTasks.get(username).stop();
            state.defendTasks.delete(username);
        }
        if (state.autoCraftTasks.has(username)) {
            state.autoCraftTasks.get(username).stop();
            state.autoCraftTasks.delete(username);
        }
        stopItemCollection(bot);
        stopEventChecking(bot);

        bot.end();
        userBots.delete(username);
        ctx.reply(`🔴 Бот ${username} остановлен`);
    });

    // Команда /deletebot
    state.tgBot.command('deletebot', ctx => {
        const userId = ctx.from.id;
        if (!state.authorizedUsers[userId]) return ctx.reply('❌ Доступ запрещен');

        const [_, username] = ctx.message.text.split(' ');
        if (!username) return ctx.reply('Укажите ник бота: /deletebot <ник>');

        const userBots = getUserBots(userId);
        const botConfigs = state.botConfigs.get(userId);

        if (!botConfigs || !botConfigs.has(username)) {
            return ctx.reply('❌ Бот с таким ником не найден');
        }

        if (userBots.has(username)) {
            if (state.miningTasks.has(username)) {
                state.miningTasks.get(username).stop();
                state.miningTasks.delete(username);
            }
            if (state.farmingTasks.has(username)) {
                state.farmingTasks.get(username).stop();
                state.farmingTasks.delete(username);
            }
            if (state.attackTasks.has(username)) {
                state.attackTasks.get(username).stop();
                state.attackTasks.delete(username);
            }
            if (state.defendTasks.has(username)) {
                state.defendTasks.get(username).stop();
                state.defendTasks.delete(username);
            }
            if (state.autoCraftTasks.has(username)) {
                state.autoCraftTasks.get(username).stop();
                state.autoCraftTasks.delete(username);
            }
            const bot = userBots.get(username);
            stopItemCollection(bot);
            stopEventChecking(bot);
            bot.end();
            userBots.delete(username);
        }

        botConfigs.delete(username);
        saveBotConfigs();
        ctx.reply(`✅ Бот ${username} полностью удален`);
    });

    // Команда /listbots
    state.tgBot.command('listbots', ctx => {
        const userId = ctx.from.id;
        if (!state.authorizedUsers[userId]) return ctx.reply('❌ Доступ запрещен');

        const botConfigs = state.botConfigs.get(userId);
        if (!botConfigs || botConfigs.size === 0) return ctx.reply('У вас нет созданных ботов');

        const userBots = getUserBots(userId);

        let message = '🤖 Ваши боты:\n';
        botConfigs.forEach((config, username) => {
            const status = userBots.has(username) ? '🟢 (запущен)' : '🔴 (остановлен)';
            const mining = state.miningTasks.has(username) ? ' ⛏️(добывает)' : '';
            const farming = state.farmingTasks.has(username) ? ' 🌱(фермерство)' : '';
            const attacking = state.attackTasks.has(username) ? ' ⚔️(атака)' : '';
            const defending = state.defendTasks.has(username) ? ' 🛡️(защита)' : '';
            const crafting = state.autoCraftTasks.has(username) ? ' 🔨(крафт)' : '';
            const events = state.eventIntervals.has(username) ? ' 🔔(события)' : '';
            const admin = state.adminUsers.has(userId) ? ' 👑(админ)' : '';
            message += `- ${username} на ${config.server} ${status}${mining}${farming}${attacking}${defending}${crafting}${events}${admin}\n`;
        });

        ctx.reply(message);
    });

    // Команда /goto
    state.tgBot.command('goto', async ctx => {
        const userId = ctx.from.id;
        if (!state.authorizedUsers[userId]) return ctx.reply('❌ Доступ запрещен');

        const args = ctx.message.text.split(' ').slice(1);
        if (args.length < 2) return ctx.reply('Использование: /goto <ник-бота> <ник-игрока>');

        const [botUsername, targetUsername] = args;
        const userBots = getUserBots(userId);
        const bot = userBots.get(botUsername);

        if (!bot) return ctx.reply(`❌ Бот с ником ${botUsername} не найден или не запущен`);

        if (state.miningTasks.has(botUsername)) {
            state.miningTasks.get(botUsername).stop();
            state.miningTasks.delete(botUsername);
        }
        if (state.farmingTasks.has(botUsername)) {
            state.farmingTasks.get(botUsername).stop();
            state.farmingTasks.delete(botUsername);
        }
        if (state.attackTasks.has(botUsername)) {
            state.attackTasks.get(botUsername).stop();
            state.attackTasks.delete(botUsername);
        }
        if (state.defendTasks.has(botUsername)) {
            state.defendTasks.get(botUsername).stop();
            state.defendTasks.delete(botUsername);
        }

        ctx.reply(`🔄 Бот ${bot.username} идет к игроку ${targetUsername}...`);

        const success = await gotoPlayer(bot, targetUsername);
        ctx.reply(success ? 
            `✅ Бот ${bot.username} дошел до игрока ${targetUsername}` : 
            `❌ Бот ${bot.username} не смог найти игрока ${targetUsername}`);
    });

    // Команда /command
    state.tgBot.command('command', ctx => {
        const userId = ctx.from.id;
        if (!state.authorizedUsers[userId]) return ctx.reply('❌ Доступ запрещен');

        const args = ctx.message.text.split(' ').slice(1);
        if (args.length < 2) return ctx.reply('Использование: /command <ник-бота> <команда>');

        const [botUsername, ...commandParts] = args;
        const command = commandParts.join(' ');

        const userBots = getUserBots(userId);
        const bot = userBots.get(botUsername);

        if (!bot) return ctx.reply(`❌ Бот с ником ${botUsername} не найден или не запущен`);

        bot.chat(command);
        logToFile(CONFIG.CHAT_LOG_FILE, `[${bot.username}] CMD: ${command}`);
        ctx.reply(`📩 Команда отправлена боту ${bot.username}: ${command}`);
    });

    // Команда /status
    state.tgBot.command('status', ctx => {
        const userId = ctx.from.id;
        if (!state.authorizedUsers[userId]) return ctx.reply('❌ Доступ запрещен');

        const [_, botUsername] = ctx.message.text.split(' ');
        if (!botUsername) return ctx.reply('Укажите ник бота: /status <ник>');

        const userBots = getUserBots(userId);
        const bot = userBots.get(botUsername);

        if (!bot) return ctx.reply(`❌ Бот с ником ${botUsername} не найден или не запущен`);

        const health = bot.health ? `${bot.health.toFixed(1)}❤️` : 'Неизвестно';
        const position = bot.entity?.position 
            ? `${Math.floor(bot.entity.position.x)} ${Math.floor(bot.entity.position.y)} ${Math.floor(bot.entity.position.z)}` 
            : 'Неизвестно';
        const mining = state.miningTasks.has(botUsername) ? '⛏️ Добывает' : '🚫 Не добывает';
        const farming = state.farmingTasks.has(botUsername) ? '🌱 Фермерство' : '🚫 Не фермерствует';
        const attacking = state.attackTasks.has(botUsername) ? '⚔️ Атакует' : '🚫 Не атакует';
        const defending = state.defendTasks.has(botUsername) ? '🛡️ Защищается' : '🚫 Не защищается';
        const crafting = state.autoCraftTasks.has(botUsername) ? '🔨 Автокрафт' : '🚫 Не крафтит';
        const events = state.eventIntervals.has(botUsername) ? '🔔 Проверяет события' : '🚫 Не проверяет события';
        const admin = state.adminUsers.has(userId) ? '👑 Администратор' : '👤 Обычный пользователь';

        ctx.reply(`
🤖 Статус бота:
🟢 Ник: ${bot.username}
🌐 Сервер: ${bot.server}
❤️ Здоровье: ${health}
📍 Позиция: ${position}
${mining}
${farming}
${attacking}
${defending}
${crafting}
${events}
${admin}
        `);
    });

    // Команда /say
    state.tgBot.command('say', ctx => {
        const userId = ctx.from.id;
        if (!state.authorizedUsers[userId]) return ctx.reply('❌ Доступ запрещен');

        const args = ctx.message.text.split(' ').slice(1);
        if (args.length < 2) return ctx.reply('Использование: /say <ник-бота> <сообщение>');

        const [botUsername, ...messageParts] = args;
        const message = messageParts.join(' ');

        const userBots = getUserBots(userId);
        const bot = userBots.get(botUsername);

        if (!bot) return ctx.reply(`❌ Бот с ником ${botUsername} не найден или не запущен`);

        bot.chat(message);
        logToFile(CONFIG.CHAT_LOG_FILE, `[${bot.username}] SAY: ${message}`);
        ctx.reply(`💬 Бот ${bot.username} написал в чат: "${message}"`);
    });

    // Команда /whisper
    state.tgBot.command('whisper', ctx => {
        const userId = ctx.from.id;
        if (!state.authorizedUsers[userId]) return ctx.reply('❌ Доступ запрещен');

        const args = ctx.message.text.split(' ').slice(1);
        if (args.length < 3) return ctx.reply('Использование: /whisper <бот> <игрок> <сообщение>');

        const [botUsername, targetPlayer, ...messageParts] = args;
        const message = messageParts.join(' ');

        const userBots = getUserBots(userId);
        const bot = userBots.get(botUsername);

        if (!bot) return ctx.reply(`❌ Бот с ником ${botUsername} не найден или не запущен`);

        bot.chat(`/w ${targetPlayer} ${message}`);
        logToFile(CONFIG.CHAT_LOG_FILE, `[${bot.username}] WHISPER to ${targetPlayer}: ${message}`);
        ctx.reply(`🔮 Бот ${bot.username} шепчет ${targetPlayer}: "${message}"`);
    });

    // Команда /inventory
    state.tgBot.command('inventory', ctx => {
        const userId = ctx.from.id;
        if (!state.authorizedUsers[userId]) return ctx.reply('❌ Доступ запрещен');
        if (!state.adminUsers.has(userId)) return ctx.reply('❌ Эта команда доступна только администраторам');

        const [_, botUsername] = ctx.message.text.split(' ');
        if (!botUsername) return ctx.reply('Укажите ник бота: /inventory <ник>');

        let bot = null;
        for (const [userId, userBots] of state.userBots) {
            if (userBots.has(botUsername)) {
                bot = userBots.get(botUsername);
                break;
            }
        }

        if (!bot) return ctx.reply(`❌ Бот с ником ${botUsername} не найден или не запущен`);

        showInventory(ctx, bot);
    });

    // Команда /farm
    state.tgBot.command('farm', async (ctx) => {
        const args = ctx.message.text.split(' ').slice(1);
        if (args.length < 2) return ctx.reply('Использование: /farm <бот> <растение>');

        const [botName, cropName] = args;

        let bot = null;
        for (const [userId, userBots] of state.userBots) {
            if (userBots.has(botName)) {
                bot = userBots.get(botName);
                break;
            }
        }

        if (!bot) return ctx.reply(`❌ Бot ${botName} не найден!`);

        const supportedCrops = ['wheat', 'carrots', 'potatoes', 'beetroots', 'nether_wart'];
        if (!supportedCrops.includes(cropName)) {
            return ctx.reply(`❌ Неподдерживаемое растение. Доступно: ${supportedCrops.join(', ')}`);
        }

        try {
            ctx.reply(`🌱 Бот ${botName} начинает фермерство ${cropName}...`);

            if (cropName === 'nether_wart') {
                await farmNetherWart(bot);
            } else {
                await farmCrop(bot, cropName);
            }

            ctx.reply(`✅ Бот ${botName} успешно начал фермерство ${cropName}`);
        } catch (err) {
            ctx.reply(`❌ Ошибка: ${err.message}`);
        }
    });

    // Команда /stopfarm
    state.tgBot.command('stopfarm', ctx => {
        const userId = ctx.from.id;
        if (!state.authorizedUsers[userId]) return ctx.reply('❌ Доступ запрещен');
        if (!state.adminUsers.has(userId)) return ctx.reply('❌ Эта команда доступна только администраторам');

        const [_, botUsername] = ctx.message.text.split(' ');
        if (!botUsername) return ctx.reply('Укажите ник бота: /stopfarm <ник>');

        if (state.farmingTasks.has(botUsername)) {
            state.farmingTasks.get(botUsername).stop();
            state.farmingTasks.delete(botUsername);
            ctx.reply(`✅ Фермерство остановлено для бота ${botUsername}`);
        } else {
            ctx.reply(`ℹ️ Бот ${botUsername} не занимается фермерством`);
        }
    });

// Команда /attack
state.tgBot.command('attack', ctx => {
    const userId = ctx.from.id;
    if (!state.authorizedUsers[userId]) return ctx.reply('❌ Доступ запрещен');
    if (!state.adminUsers.has(userId)) return ctx.reply('❌ Эта команда доступна только администраторам');

    const args = ctx.message.text.split(' ').slice(1);
    if (args.length < 2) return ctx.reply('Использование: /attack <ник-бота> <ник-игрока>');

    const [botUsername, targetUsername] = args;

    let bot = null;
    for (const [userId, userBots] of state.userBots) {
        if (userBots.has(botUsername)) {
            bot = userBots.get(botUsername);
            break;
        }
    }

    if (!bot) return ctx.reply(`❌ Бот с ником ${botUsername} не найден или не запущен`);

    // Останавливаем другие задачи
    if (state.miningTasks.has(botUsername)) {
        state.miningTasks.get(botUsername).stop();
        state.miningTasks.delete(botUsername);
    }
    if (state.farmingTasks.has(botUsername)) {
        state.farmingTasks.get(botUsername).stop();
        state.farmingTasks.delete(botUsername);
    }
    if (state.defendTasks.has(botUsername)) {
        state.defendTasks.get(botUsername).stop();
        state.defendTasks.delete(botUsername);
    }

    startAttack(bot, targetUsername);
    ctx.reply(`⚔️ Бот ${bot.username} начал атаковать ${targetUsername}\n👁️ Бот будет следить за целью головой и бежать за ней`);
});

    // Команда /stopattack
    state.tgBot.command('stopattack', ctx => {
        const userId = ctx.from.id;
        if (!state.authorizedUsers[userId]) return ctx.reply('❌ Доступ запрещен');
        if (!state.adminUsers.has(userId)) return ctx.reply('❌ Эта команда доступна только администраторам');

        const [_, botUsername] = ctx.message.text.split(' ');
        if (!botUsername) return ctx.reply('Укажите ник бота: /stopattack <ник>');

        let bot = null;
        for (const [userId, userBots] of state.userBots) {
            if (userBots.has(botUsername)) {
                bot = userBots.get(botUsername);
                break;
            }
        }

        if (!bot) return ctx.reply(`❌ Бот с ником ${botUsername} не найден или не запущен`);

        stopAttack(bot);
        ctx.reply(`🛑 Бот ${bot.username} прекратил атаку`);
    });

    // Команда /defend
    state.tgBot.command('defend', ctx => {
        const userId = ctx.from.id;
        if (!state.authorizedUsers[userId]) return ctx.reply('❌ Доступ запрещен');
        if (!state.adminUsers.has(userId)) return ctx.reply('❌ Эта команда доступна только администраторам');

        const [_, botUsername] = ctx.message.text.split(' ');
        if (!botUsername) return ctx.reply('Укажите ник бота: /defend <ник>');

        let bot = null;
        for (const [userId, userBots] of state.userBots) {
            if (userBots.has(botUsername)) {
                bot = userBots.get(botUsername);
                break;
            }
        }

        if (!bot) return ctx.reply(`❌ Бот с ником ${botUsername} не найден или не запущен`);

        if (state.miningTasks.has(botUsername)) {
            state.miningTasks.get(botUsername).stop();
            state.miningTasks.delete(botUsername);
        }
        if (state.farmingTasks.has(botUsername)) {
            state.farmingTasks.get(botUsername).stop();
            state.farmingTasks.delete(botUsername);
        }
        if (state.attackTasks.has(botUsername)) {
            state.attackTasks.get(botUsername).stop();
            state.attackTasks.delete(botUsername);
        }

        startDefend(bot);
        ctx.reply(`🛡️ Бот ${bot.username} начал защищаться от мобов`);
    });

    // Команда /stopdefend
    state.tgBot.command('stopdefend', ctx => {
        const userId = ctx.from.id;
        if (!state.authorizedUsers[userId]) return ctx.reply('❌ Доступ запрещен');
        if (!state.adminUsers.has(userId)) return ctx.reply('❌ Эта команда доступна только администраторам');

        const [_, botUsername] = ctx.message.text.split(' ');
        if (!botUsername) return ctx.reply('Укажите ник бота: /stopdefend <ник>');

        let bot = null;
        for (const [userId, userBots] of state.userBots) {
            if (userBots.has(botUsername)) {
                bot = userBots.get(botUsername);
                break;
            }
        }

        if (!bot) return ctx.reply(`❌ Бот с ником ${botUsername} не найден или не запущен`);

        stopDefend(bot);
        ctx.reply(`🛑 Бот ${bot.username} прекратил защиту`);
    });

    // Команда /tpa
    state.tgBot.command('tpa', ctx => {
        const userId = ctx.from.id;
        if (!state.authorizedUsers[userId]) return ctx.reply('❌ Доступ запрещен');
        if (!state.adminUsers.has(userId)) return ctx.reply('❌ Эта команда доступна только администраторам');

        const args = ctx.message.text.split(' ').slice(1);
        if (args.length < 2) return ctx.reply('Использование: /tpa <бот> <цель>');

        const [botUsername, targetUsername] = args;

        let bot = null;
        for (const [userId, userBots] of state.userBots) {
            if (userBots.has(botUsername)) {
                bot = userBots.get(botUsername);
                break;
            }
        }

        if (!bot) return ctx.reply(`❌ Бот с ником ${botUsername} не найден или не запущен`);

        sendTpaRequest(bot, targetUsername);
        ctx.reply(`🌀 Бот ${bot.username} отправил запрос на телепортацию к ${targetUsername}`);
    });

    // Команда /tpaccept
    state.tgBot.command('tpaccept', ctx => {
        const userId = ctx.from.id;
        if (!state.authorizedUsers[userId]) return ctx.reply('❌ Доступ запрещен');
        if (!state.adminUsers.has(userId)) return ctx.reply('❌ Эта команда доступна только администраторам');

        const args = ctx.message.text.split(' ').slice(1);
        if (args.length < 2) return ctx.reply('Использование: /tpaccept <бот> <ник-отправителя>');

        const [botUsername, fromBotName] = args;

        let bot = null;
        for (const [userId, userBots] of state.userBots) {
            if (userBots.has(botUsername)) {
                bot = userBots.get(botUsername);
                break;
            }
        }

        if (!bot) return ctx.reply(`❌ Бот с ником ${botUsername} не найден или не запущен`);

        const success = acceptTpaRequest(bot, fromBotName);
        ctx.reply(success ? 
            `✅ Бот ${bot.username} принял запрос на телепортацию от ${fromBotName}` : 
            `❌ Не найден запрос на телепортацию от ${fromBotName}`);
    });

    // Команда /craft
    state.tgBot.command('craft', async ctx => {
        const userId = ctx.from.id;
        if (!state.authorizedUsers[userId]) return ctx.reply('❌ Доступ запрещен');
        if (!state.adminUsers.has(userId)) return ctx.reply('❌ Эта команда доступна только администраторам');

        const args = ctx.message.text.split(' ').slice(1);
        if (args.length < 2) return ctx.reply('Использование: /craft <ник-бота> <рецепт>');

        const [botUsername, recipeName] = args;

        let bot = null;
        for (const [userId, userBots] of state.userBots) {
            if (userBots.has(botUsername)) {
                bot = userBots.get(botUsername);
                break;
            }
        }

        if (!bot) return ctx.reply(`❌ Бот с ником ${botUsername} не найден или не запущен`);

        ctx.reply(`🔨 Бот ${bot.username} пытается скрафтить ${recipeName}...`);
        const success = await craftItem(bot, recipeName);
        ctx.reply(success ? 
            `✅ Бот ${bot.username} успешно скрафтил ${recipeName}` : 
            `❌ Бот ${bot.username} не смог скрафтить ${recipeName}`);
    });

    // Команда /recipes
    state.tgBot.command('recipes', ctx => {
        const userId = ctx.from.id;
        if (!state.authorizedUsers[userId]) return ctx.reply('❌ Доступ запрещен');
        if (!state.adminUsers.has(userId)) return ctx.reply('❌ Эта команда доступна только администраторам');

        let message = '📜 Доступные рецепты:\n';
        Object.keys(state.craftingRecipes).forEach(recipe => {
            message += `- ${recipe}\n`;
        });

        ctx.reply(message);
    });

    // Команда /autocraft
    state.tgBot.command('autocraft', ctx => {
        const userId = ctx.from.id;
        if (!state.authorizedUsers[userId]) return ctx.reply('❌ Доступ запрещен');
        if (!state.adminUsers.has(userId)) return ctx.reply('❌ Эта команда доступна только администраторам');

        const args = ctx.message.text.split(' ').slice(1);
        if (args.length < 2) return ctx.reply('Использование: /autocraft <ник-бота> <рецепт>');

        const [botUsername, recipeName] = args;

        let bot = null;
        for (const [userId, userBots] of state.userBots) {
            if (userBots.has(botUsername)) {
                bot = userBots.get(botUsername);
                break;
            }
        }

        if (!bot) return ctx.reply(`❌ Бот с ником ${botUsername} не найден или не запущен`);

        if (state.miningTasks.has(botUsername)) {
            state.miningTasks.get(botUsername).stop();
            state.miningTasks.delete(botUsername);
        }
        if (state.farmingTasks.has(botUsername)) {
            state.farmingTasks.get(botUsername).stop();
            state.farmingTasks.delete(botUsername);
        }
        if (state.attackTasks.has(botUsername)) {
            state.attackTasks.get(botUsername).stop();
            state.attackTasks.delete(botUsername);
        }
        if (state.defendTasks.has(botUsername)) {
            state.defendTasks.get(botUsername).stop();
            state.defendTasks.delete(botUsername);
        }

        startAutoCraft(bot, recipeName);
        ctx.reply(`🔨 Бот ${bot.username} начал автоматический крафт ${recipeName}`);
    });

    // Команда /stopautocraft
    state.tgBot.command('stopautocraft', ctx => {
        const userId = ctx.from.id;
        if (!state.authorizedUsers[userId]) return ctx.reply('❌ Доступ запрещен');
        if (!state.adminUsers.has(userId)) return ctx.reply('❌ Эта команда доступна только администраторам');

        const [_, botUsername] = ctx.message.text.split(' ');
        if (!botUsername) return ctx.reply('Укажите ник бота: /stopautocraft <ник>');

        let bot = null;
        for (const [userId, userBots] of state.userBots) {
            if (userBots.has(botUsername)) {
                bot = userBots.get(botUsername);
                break;
            }
        }

        if (!bot) return ctx.reply(`❌ Бот с ником ${botUsername} не найден или не запущен`);

        stopAutoCraft(bot);
        ctx.reply(`🛑 Бот ${bot.username} прекратил автоматический крафт`);
    });

    // Команда /screen
    state.tgBot.command('screen', async (ctx) => {
        try {
            const [_, botUsername, action, blockType] = ctx.message.text.split(' ');
            if (!botUsername) return ctx.reply('Использование:\n/screen <ник> [dig <блок>|look]');

            const bot = [...state.userBots.values()]
                .find(bots => bots.has(botUsername))?.get(botUsername);
            if (!bot) return ctx.reply(`❌ Бот ${botUsername} не найден`);

            const canvas = createCanvas(800, 600);
            prismarineViewer(bot, {
                output: canvas,
                width: 800,
                height: 600,
                firstPerson: true,
                viewDistance: 4,
                port: null
            });

            await new Promise(resolve => setTimeout(resolve, 3000));

            let actionResult = '';
            if (action === 'dig' && blockType) {
                const block = bot.findBlock({
                    matching: block => block.name.includes(blockType),
                    maxDistance: 10
                });
                
                if (block) {
                    await bot.dig(block);
                    actionResult = `✅ Сломал ${block.name}`;
                } else {
                    actionResult = `❌ ${blockType} не найден рядом`;
                }
            } 
            else if (action === 'look') {
                const yaw = Math.random() * Math.PI * 2;
                const pitch = Math.random() * Math.PI - Math.PI/2;
                bot.look(yaw, pitch);
                actionResult = '👀 Осматриваюсь вокруг';
            }

            const pos = bot.entity.position;
            const coords = `${Math.floor(pos.x)} ${Math.floor(pos.y)} ${Math.floor(pos.z)}`;

            await ctx.replyWithPhoto(
                { source: canvas.toBuffer('image/png') },
                {
                    caption: `👀 ${botUsername}\n📍 ${coords}\n${actionResult}`
                }
            );

        } catch (err) {
            console.error('Ошибка:', err);
            ctx.reply('❌ Ошибка: ' + err.message);
        }
    });

    // Запуск бота
    state.tgBot.launch();
}

// Инициализация
initDirectories();
initTelegramBot();

process.once('SIGINT', () => {
    console.log('Остановка ботов...');
    state.userBots.forEach((userBots) => {
        userBots.forEach((bot) => {
            stopMine(bot);
            stopItemCollection(bot);
            clearHumanLikeBehavior(bot);
            stopEventChecking(bot);
            bot.end();
        });
    });
    saveBotConfigs();
    saveAdmins();
    saveAuthorizedUsers();
    console.log('Все данные сохранены');
    process.exit();
});

state.tgBot.catch((err, ctx) => {
    console.error('Ошибка в боте:', err);
    ctx.reply('❌ Произошла ошибка при обработке команды');
});