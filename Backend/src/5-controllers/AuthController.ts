import express, { NextFunction, Request, Response, Router } from "express";
import { StatusCode } from "../3-models/enums";
import CredentialsModel from "../3-models/CredentialsModel";
import UserModel from "../3-models/UserModel";
import authService from "../4-services/AuthService";

class AuthController {
    public readonly router: Router = express.Router();

    /**
     * Normalizes registration payload field names from the client.
     * @param body Raw request body.
     * @returns Normalized registration payload.
     */
    private normalizeRegisterPayload = (body: any): UserModel => {
        return new UserModel({
            firstName: body.firstName ?? body.userFirstName,
            lastName: body.lastName ?? body.userLastName,
            email: body.email ?? body.userEmail,
            password: body.password ?? body.userPassword,
            role: body.role
        } as UserModel);
    };

    /**
     * Normalizes login payload field names from the client.
     * @param body Raw request body.
     * @returns Normalized credentials payload.
     */
    private normalizeLoginPayload = (body: any): CredentialsModel => {
        return new CredentialsModel({
            email: body.email ?? body.userEmail,
            password: body.password ?? body.userPassword
        } as CredentialsModel);
    };

    /**
     * Registers auth routes.
     */
    public constructor() {
        this.router.post("/api/auth/register", this.register);
        this.router.post("/api/auth/login", this.login);
    }

    /**
     * Handles user registration.
     * @param request Express request containing user payload.
     * @param response Express response used to return token.
     * @param next Express next function for error flow.
     */
    private register = async (request: Request, response: Response, next: NextFunction): Promise<void> => {
        try {
            const userModel = this.normalizeRegisterPayload(request.body);
            const authResult = await authService.register(userModel);
            response.status(StatusCode.Created).json(authResult);
        }
        catch (err: any) {
            next(err);
        }
    };

    /**
     * Handles user login.
     * @param request Express request containing credentials payload.
     * @param response Express response used to return token.
     * @param next Express next function for error flow.
     */
    private login = async (request: Request, response: Response, next: NextFunction): Promise<void> => {
        try {
            const credentialsModel = this.normalizeLoginPayload(request.body);
            const authResult = await authService.login(credentialsModel);
            response.status(StatusCode.OK).json(authResult);
        }
        catch (err: any) {
            next(err);
        }
    };
}

export const authController = new AuthController();
