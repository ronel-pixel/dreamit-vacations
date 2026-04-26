import { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { appConfig } from "../2-utils/app-config";
import { ForbiddenError, UnauthorizedError } from "../3-models/client-errors";

type AuthPayload = {
    id: string;
    email: string;
    role: string;
};

/**
 * Extracts and verifies JWT token from Authorization header.
 * @param request The current request.
 * @returns Decoded JWT payload.
 */
function verifyToken(request: Request): AuthPayload {
    const header = request.header("authorization");
    if (!header || !header.startsWith("Bearer ")) {
        throw new UnauthorizedError("Missing or invalid Authorization header.");
    }

    const token = header.substring(7);
    const payload = jwt.verify(token, appConfig.jwtSecret) as AuthPayload;
    return payload;
}

/**
 * Ensures request contains a valid logged-in JWT token.
 * @param request Incoming request object.
 * @param response Outgoing response object.
 * @param next Express next middleware function.
 */
function isLoggedIn(request: Request, response: Response, next: NextFunction): void {
    const payload = verifyToken(request);
    (request as any).user = payload;
    next();
}

/**
 * Ensures request contains a valid admin JWT token.
 * @param request Incoming request object.
 * @param response Outgoing response object.
 * @param next Express next middleware function.
 */
function isAdmin(request: Request, response: Response, next: NextFunction): void {
    const user = (request as any).user as AuthPayload | undefined;
    if (!user) {
        throw new UnauthorizedError("User is not authenticated.");
    }

    if (user.role !== "admin") {
        throw new ForbiddenError("Only admins can perform this action.");
    }

    next();
}

export default {
    isLoggedIn,
    isAdmin
};
