import axios from "axios";
import { CredentialsModel } from "../Models/CredentialsModel";
import { UserModel } from "../Models/UserModel";
import { appConfig } from "../Utils/AppConfig";
import { validateEmail, validatePassword } from "../Utils/AuthValidation";

type AuthResponse = {
    token: string;
    user: UserModel;
};

class AuthService {
    private readonly registerUrl = appConfig.registerUrl;
    private readonly loginUrl = appConfig.loginUrl;
    private readonly storageTokenKey = "enclave-token";
    private readonly storageUserKey = "enclave-user";

    /**
     * Initializes auth service state from persisted storage.
     */
    public constructor() {
        const token = this.getToken();
        if (token) this.setAuthorizationHeader(token);
    }

    /**
     * Registers a new user and stores the authenticated session.
     * @param user The user data to register.
     * @returns The authenticated user from the backend.
     */
    public async register(user: UserModel): Promise<UserModel> {
        validateEmail(user.email);
        validatePassword(user.password);

        try {
            console.log("[AuthService.register] POST", this.registerUrl, {
                ...user,
                password: user.password ? "***" : undefined
            });
            const response = await axios.post<AuthResponse>(this.registerUrl, user);
            console.log("[AuthService.register] Response:", response.data);
            this.persistSession(response.data.token, response.data.user);
            return response.data.user;
        }
        catch (err: any) {
            if (err?.response?.status === 409) {
                throw new Error("Email already taken.");
            }

            throw err;
        }
    }

    /**
     * Logs in an existing user and stores the authenticated session.
     * @param credentials Email and password.
     * @returns The authenticated user from the backend.
     */
    public async login(credentials: CredentialsModel): Promise<UserModel> {
        validateEmail(credentials.email);
        validatePassword(credentials.password);

        try {
            console.log("[AuthService.login] POST", this.loginUrl, {
                ...credentials,
                password: credentials.password ? "***" : undefined
            });
            const response = await axios.post<AuthResponse>(this.loginUrl, credentials);
            console.log("[AuthService.login] Response:", response.data);
            this.persistSession(response.data.token, response.data.user);
            return response.data.user;
        }
        catch (err: any) {
            if (err?.response?.status === 401) {
                throw new Error("Invalid credentials.");
            }

            throw err;
        }
    }

    /**
     * Clears the local authenticated session.
     */
    public logout(): void {
        localStorage.removeItem(this.storageTokenKey);
        localStorage.removeItem(this.storageUserKey);
        this.clearAuthorizationHeader();
    }

    /**
     * Gets the currently stored JWT token.
     * @returns The persisted JWT token or null if missing.
     */
    public getToken(): string | null {
        return localStorage.getItem(this.storageTokenKey);
    }

    /**
     * Gets the currently stored user.
     * @returns The persisted user or null if missing/invalid.
     */
    public getUser(): UserModel | null {
        const rawUser = localStorage.getItem(this.storageUserKey);
        if (!rawUser) return null;

        try {
            return JSON.parse(rawUser) as UserModel;
        }
        catch {
            localStorage.removeItem(this.storageUserKey);
            return null;
        }
    }

    /**
     * Checks whether a user session currently exists.
     * @returns True when both token and user are present.
     */
    public isAuthenticated(): boolean {
        return !!this.getToken() && !!this.getUser();
    }

    /**
     * Saves token and user to local storage.
     * @param token The JWT token returned by backend.
     * @param user The authenticated user returned by backend.
     */
    private persistSession(token: string, user: UserModel): void {
        localStorage.setItem(this.storageTokenKey, token);
        localStorage.setItem(this.storageUserKey, JSON.stringify(user));
        this.setAuthorizationHeader(token);
        console.log("[AuthService] Session persisted:", {
            tokenStorageKey: this.storageTokenKey,
            userStorageKey: this.storageUserKey,
            authorizationHeaderSet: true
        });
    }

    /**
     * Sets axios default authorization header for protected requests.
     * @param token The JWT token to send on requests.
     */
    private setAuthorizationHeader(token: string): void {
        axios.defaults.headers.common.Authorization = `Bearer ${token}`;
    }

    /**
     * Removes axios default authorization header.
     */
    private clearAuthorizationHeader(): void {
        delete axios.defaults.headers.common.Authorization;
    }

}

export const authService = new AuthService();
