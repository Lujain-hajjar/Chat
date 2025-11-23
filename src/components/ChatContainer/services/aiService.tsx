const DEEPSEEK_API_KEY = "sk-d8b75dd83d8b4440b49e4668a8179055";
const DEEPSEEK_API_URL = "https://api.deepseek.com/v1/chat/completions";

interface CacheItem {
  response: string;
  timestamp: number;
}

interface Message {
  role: string;
  content: string;
}

interface AIServiceOptions {
  useCache?: boolean;
  stream?: boolean;
  temperature?: number;
  maxTokens?: number;
  topP?: number;
}

interface ServiceStats {
  isOnline: boolean;
  cacheSize: number;
  retryCount: number;
  maxRetries: number;
}

const requestCache = new Map<string, CacheItem>();
const CACHE_DURATION = 5 * 60 * 1000;

const FALLBACK_RESPONSES = {
  general: [
    "I understand you're asking about \"{message}\". I'm currently experiencing technical difficulties with my AI service, but I'd be happy to help you once it's restored.",
    'Thanks for your message: "{message}". My AI capabilities are temporarily unavailable, but I appreciate you reaching out!',
    'I received your question about "{message}". While my AI service is being updated, feel free to ask me anything else!',
    'Your message: "{message}" - I\'m currently optimizing my AI responses. Please try again in a moment!',
  ],
  greeting: [
    "Hello! I'd love to chat with you, but my AI service is temporarily unavailable. Please try again shortly!",
    "Hi there! I'm currently updating my conversation abilities. Check back in a few minutes!",
    "Greetings! My AI features are being optimized right now. I'll be back to full capacity soon!",
  ],
  technical: [
    'I\'m experiencing some technical difficulties with my AI service at the moment. Your message about "{message}" has been noted.',
    'The AI service is temporarily down. I\'ve recorded your query about "{message}" and will address it when service is restored.',
    'Technical maintenance in progress. Your input on "{message}" is important and will be processed shortly.',
  ],
};

class AIService {
  private isOnline: boolean;
  private retryCount: number;
  private maxRetries: number;

  constructor() {
    this.isOnline = true;
    this.retryCount = 0;
    this.maxRetries = 3;
  }

  generateCacheKey(messages: Message[]): string {
    return messages.map((msg) => `${msg.role}:${msg.content}`).join("|");
  }

  getCachedResponse(messages: Message[]): string | null {
    const cacheKey = this.generateCacheKey(messages);
    const cached = requestCache.get(cacheKey);

    if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
      console.log("Returning cached AI response");
      return cached.response;
    }

    this.cleanCache();
    return null;
  }

  cacheResponse(messages: Message[], response: string): void {
    const cacheKey = this.generateCacheKey(messages);
    requestCache.set(cacheKey, {
      response,
      timestamp: Date.now(),
    });
  }

  cleanCache(): void {
    const now = Date.now();
    for (const [key, value] of requestCache.entries()) {
      if (now - value.timestamp > CACHE_DURATION) {
        requestCache.delete(key);
      }
    }
  }

  analyzeMessageType(message: string): "greeting" | "technical" | "general" {
    const greetings = [
      "hello",
      "hi",
      "hey",
      "greetings",
      "good morning",
      "good afternoon",
    ];
    const technicalTerms = [
      "error",
      "bug",
      "fix",
      "technical",
      "problem",
      "issue",
      "not working",
    ];

    const lowerMessage = message.toLowerCase();

    if (greetings.some((greet) => lowerMessage.includes(greet))) {
      return "greeting";
    } else if (technicalTerms.some((term) => lowerMessage.includes(term))) {
      return "technical";
    }

    return "general";
  }

  getFallbackResponse(message: string): string {
    const messageType = this.analyzeMessageType(message);
    const responses =
      FALLBACK_RESPONSES[messageType] || FALLBACK_RESPONSES.general;
    const selectedResponse =
      responses[Math.floor(Math.random() * responses.length)];

    return selectedResponse.replace("{message}", message);
  }

  async sendMessageToAI(
    message: string,
    conversationHistory: Message[] = [],
    options: AIServiceOptions = {}
  ): Promise<string> {
    const {
      useCache = true,
      stream = false,
      temperature = 0.7,
      maxTokens = 1000,
      topP = 0.9,
    } = options;

    try {
      console.log("🔄 Sending message to DeepSeek AI...", {
        messageLength: message.length,
        historyLength: conversationHistory.length,
        useCache,
        stream,
      });

      const allMessages: Message[] = [
        {
          role: "system",
          content:
            "You are a helpful AI assistant. Respond in a friendly and conversational manner. Keep responses clear and concise. Respond in the same language as the user's message.",
        },
        ...conversationHistory,
        {
          role: "user",
          content: message,
        },
      ];

      if (useCache) {
        const cachedResponse = this.getCachedResponse(allMessages);
        if (cachedResponse) {
          return cachedResponse;
        }
      }

      const requestBody = {
        model: "deepseek-chat",
        messages: allMessages,
        stream: stream,
        temperature: Math.max(0.1, Math.min(1.0, temperature)),
        max_tokens: Math.max(50, Math.min(4000, maxTokens)),
        top_p: Math.max(0.1, Math.min(1.0, topP)),
      };

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 30000); // 30 ثانية timeout

      const response = await fetch(DEEPSEEK_API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${DEEPSEEK_API_KEY}`,
          "User-Agent": "ChatApp/1.0.0",
        },
        body: JSON.stringify(requestBody),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        console.error("❌ DeepSeek API error:", {
          status: response.status,
          statusText: response.statusText,
          error: errorData,
        });

        if (response.status >= 500 && this.retryCount < this.maxRetries) {
          this.retryCount++;
          console.log(
            `🔄 Retrying request (${this.retryCount}/${this.maxRetries})...`
          );
          await this.delay(1000 * this.retryCount); // زيادة التأخير مع كل محاولة
          return this.sendMessageToAI(message, conversationHistory, options);
        }

        throw new Error(
          `AI API error: ${response.status} - ${response.statusText}`
        );
      }

      const data = await response.json();
      console.log("✅ DeepSeek response received:", {
        responseLength: data.choices?.[0]?.message?.content?.length,
        usage: data.usage,
      });

      this.retryCount = 0;

      if (data.choices && data.choices.length > 0 && data.choices[0].message) {
        const aiResponse = data.choices[0].message.content;

        if (useCache) {
          this.cacheResponse(allMessages, aiResponse);
        }

        return aiResponse;
      } else {
        throw new Error("No valid response from AI");
      }
    } catch (error) {
      console.error("💥 Error calling DeepSeek AI:", error);

      if (error instanceof Error && error.name === "AbortError") {
        console.error(
          "Request timeout - AI service is taking too long to respond"
        );
      }

      this.retryCount++;

      if (this.retryCount >= this.maxRetries) {
        console.log("🔄 Falling back to cached response");
        return this.getFallbackResponse(message);
      }

      throw error;
    }
  }

  delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  getServiceStats(): ServiceStats {
    return {
      isOnline: this.isOnline,
      cacheSize: requestCache.size,
      retryCount: this.retryCount,
      maxRetries: this.maxRetries,
    };
  }

  clearCache(): void {
    requestCache.clear();
    console.log("🧹 AI response cache cleared");
  }
}

const aiService = new AIService();

export const sendMessageToAI = (
  message: string,
  conversationHistory: Message[] = [],
  options: AIServiceOptions = {}
): Promise<string> => {
  return aiService.sendMessageToAI(message, conversationHistory, options);
};

export const getFallbackResponse = (message: string): string => {
  return aiService.getFallbackResponse(message);
};

export const getAIServiceStats = (): ServiceStats => {
  return aiService.getServiceStats();
};

export const clearAICache = (): void => {
  return aiService.clearCache();
};

export default aiService;
