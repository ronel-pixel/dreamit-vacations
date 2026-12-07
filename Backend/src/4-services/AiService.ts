import OpenAI from "openai";
import { appConfig } from "../2-utils/app-config";
import { ValidationError } from "../3-models/client-errors";

/**
 * Generates a short travel itinerary recommendation for a destination.
 * @param destination The destination requested by the user.
 * @returns A natural-language itinerary recommendation.
 */
async function getRecommendation(destination: string): Promise<string> {
    if (!destination || !destination.trim()) {
        throw new ValidationError("Destination is required.");
    }

    if (!appConfig.openAiApiKey) {
        throw new ValidationError("OPENAI_API_KEY is missing in environment configuration.");
    }

    const openai = new OpenAI({ apiKey: appConfig.openAiApiKey, maxRetries: 0 });
    const completion = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
            {
                role: "system",
                content: "You are a helpful travel assistant. Respond in concise plain text."
            },
            {
                role: "user",
                content: `Build a practical 2-day itinerary for ${destination.trim().slice(0, 100)}. Include top attractions, food suggestions, and one budgeting tip.`
            }
        ],
        max_completion_tokens: 500,
        temperature: 0.7
    });

    const text = completion.choices[0]?.message?.content?.trim();
    if (!text) {
        throw new ValidationError("No recommendation was generated.");
    }

    return text;
}

/**
 * Interprets a natural-language analytics question into a query intent.
 * @param question The user question in natural language.
 * @returns Intent key identifying which SQL query to run.
 */
async function interpretIntent(question: string): Promise<"active_count" | "total_likes" | "top_liked" | "unknown"> {
    if (!appConfig.openAiApiKey) return "unknown";

    const openai = new OpenAI({ apiKey: appConfig.openAiApiKey, maxRetries: 0 });
    const completion = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
            {
                role: "system",
                content: "Classify the user question to one keyword only: active_count, total_likes, top_liked, unknown."
            },
            {
                role: "user",
                content: question.slice(0, 500)
            }
        ],
        max_completion_tokens: 16,
        temperature: 0
    });

    const intent = completion.choices[0]?.message?.content?.trim().toLowerCase();
    if (intent === "active_count" || intent === "total_likes" || intent === "top_liked") return intent;
    return "unknown";
}

export default {
    getRecommendation,
    interpretIntent
};
