import { dal } from "../2-utils/dal";
import { ValidationError } from "../3-models/client-errors";
import aiService from "./AiService";

type McpResponse = {
    answer: string;
    intent: string;
    data: unknown;
};

/**
 * Maps a user question to a supported intent using AI and safe fallback rules.
 * @param question User question in natural language.
 * @returns Intent keyword.
 */
async function resolveIntent(question: string): Promise<"active_count" | "total_likes" | "top_liked" | "unknown"> {
    const aiIntent = await aiService.interpretIntent(question);
    if (aiIntent !== "unknown") return aiIntent;

    const normalized = question.toLowerCase();
    if (normalized.includes("active")) return "active_count";
    if (normalized.includes("like") && normalized.includes("total")) return "total_likes";
    if (normalized.includes("most liked") || normalized.includes("top liked")) return "top_liked";
    return "unknown";
}

/**
 * Executes database analytics based on a natural-language question and returns a natural answer.
 * @param question The user analytics question.
 * @returns Natural-language answer with query metadata.
 */
async function answerQuestion(question: string): Promise<McpResponse> {
    if (!question || !question.trim()) {
        throw new ValidationError("Question is required.");
    }

    const intent = await resolveIntent(question);

    if (intent === "active_count") {
        const sql = `
            SELECT COUNT(*) AS activeCount
            FROM vacations
            WHERE CURDATE() BETWEEN start_date AND end_date
        `;
        const rows = await dal.execute(sql) as any[];
        const activeCount = Number(rows[0]?.activeCount ?? 0);
        return {
            intent,
            data: { activeCount },
            answer: `There are currently ${activeCount} active vacations.`
        };
    }

    if (intent === "total_likes") {
        const sql = "SELECT COUNT(*) AS totalLikes FROM likes";
        const rows = await dal.execute(sql) as any[];
        const totalLikes = Number(rows[0]?.totalLikes ?? 0);
        return {
            intent,
            data: { totalLikes },
            answer: `The system currently has ${totalLikes} total likes.`
        };
    }

    if (intent === "top_liked") {
        const sql = `
            SELECT V.destination, COUNT(L.vacation_id) AS likesCount
            FROM vacations AS V
            LEFT JOIN likes AS L ON V.id = L.vacation_id
            GROUP BY V.id, V.destination
            ORDER BY likesCount DESC, V.destination ASC
            LIMIT 1
        `;
        const rows = await dal.execute(sql) as any[];
        const top = rows[0];
        if (!top) {
            return {
                intent,
                data: { destination: null, likesCount: 0 },
                answer: "No vacations were found yet."
            };
        }

        return {
            intent,
            data: { destination: top.destination, likesCount: Number(top.likesCount) },
            answer: `The top liked vacation is ${top.destination} with ${top.likesCount} likes.`
        };
    }

    return {
        intent,
        data: null,
        answer: "I could not map that question to a supported database query. Try asking about active vacations, total likes, or most liked vacation."
    };
}

export default {
    answerQuestion
};
