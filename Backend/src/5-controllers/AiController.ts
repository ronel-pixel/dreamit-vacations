import express, { NextFunction, Request, Response, Router } from "express";
import { ValidationError } from "../3-models/client-errors";
import { StatusCode } from "../3-models/enums";
import aiService from "../4-services/AiService";
import mcpService from "../4-services/McpService";
import verifyAuth from "../6-middleware/verify-auth";

class AiController {
    public readonly router: Router = express.Router();

    /**
     * Registers AI and MCP routes.
     */
    public constructor() {
        this.router.post("/api/ai/recommend", verifyAuth.isLoggedIn, this.getRecommendation);
        this.router.post("/api/mcp", verifyAuth.isLoggedIn, this.askMcp);
    }

    /**
     * Returns an AI itinerary recommendation for a destination.
     * @param request Express request containing destination.
     * @param response Express response containing recommendation.
     * @param next Express next function for error flow.
     */
    private async getRecommendation(request: Request, response: Response, next: NextFunction): Promise<void> {
        try {
            const destination = request.body.destination as string;
            const recommendation = await aiService.getRecommendation(destination);
            response.status(StatusCode.OK).json({ destination, recommendation });
        }
        catch (err: any) {
            next(err);
        }
    }

    /**
     * Returns a natural-language analytics answer from MCP service.
     * @param request Express request containing question.
     * @param response Express response containing MCP answer.
     * @param next Express next function for error flow.
     */
    private async askMcp(request: Request, response: Response, next: NextFunction): Promise<void> {
        try {
            const question = request.body.question as string;
            if (!question || !question.trim()) {
                throw new ValidationError("Question is required.");
            }

            const result = await mcpService.answerQuestion(question);
            response.status(StatusCode.OK).json(result);
        }
        catch (err: any) {
            next(err);
        }
    }
}

export const aiController = new AiController();
