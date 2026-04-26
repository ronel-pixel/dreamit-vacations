import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { v4 as uuid } from "uuid";
import { appConfig } from "../2-utils/app-config";
import { dal } from "../2-utils/dal";
import CredentialsModel, { validateCredentials } from "../3-models/CredentialsModel";
import { UnauthorizedError, ValidationError } from "../3-models/client-errors";
import UserModel, { validateUser } from "../3-models/UserModel";

type AuthTokenPayload = {
    id: string;
    email: string;
    role: string;
};

type AuthUser = {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    role: string;
};

type AuthSuccessResponse = {
    token: string;
    user: AuthUser;
};

/**
 * Creates a signed JWT for a given authenticated user.
 * @param user The authenticated user object.
 * @returns Signed JWT string.
 */
function createToken(user: { id: string; email: string; role: string }): string {
    const payload: AuthTokenPayload = {
        id: user.id,
        email: user.email,
        role: user.role
    };

    return jwt.sign(payload, appConfig.jwtSecret, { expiresIn: "8h" });
}

/**
 * Registers a new user and returns a JWT.
 * @param userModel The registration payload.
 * @returns Authentication token for the newly registered user.
 */
async function register(userModel: UserModel): Promise<AuthSuccessResponse> {
    const errors = validateUser(userModel).error;
    if (errors) throw new ValidationError(errors.message);

    const sql = "SELECT id FROM users WHERE email = ?";
    const users = await dal.execute(sql, [userModel.email!]) as any[];
    if (users.length > 0) throw new ValidationError("Email already exists.");

    const hashedPassword = await bcrypt.hash(userModel.password!, 10);
    const userId = uuid();
    const role = userModel.role ?? "user";

    const insertSql = `
        INSERT INTO users (id, first_name, last_name, email, password, role)
        VALUES (?, ?, ?, ?, ?, ?)
    `;

    await dal.execute(insertSql, [
        userId,
        userModel.firstName!,
        userModel.lastName!,
        userModel.email!,
        hashedPassword,
        role
    ]);

    return {
        token: createToken({ id: userId, email: userModel.email!, role }),
        user: {
            id: userId,
            firstName: userModel.firstName!,
            lastName: userModel.lastName!,
            email: userModel.email!,
            role
        }
    };
}

/**
 * Logs in an existing user and returns a JWT.
 * @param credentialsModel The login payload.
 * @returns Authentication token for the logged-in user.
 */
async function login(credentialsModel: CredentialsModel): Promise<AuthSuccessResponse> {
    const errors = validateCredentials(credentialsModel).error;
    if (errors) throw new ValidationError(errors.message);

    const sql = `
        SELECT id, first_name AS firstName, last_name AS lastName, email, password, role
        FROM users
        WHERE email = ?
    `;

    const users = await dal.execute(sql, [credentialsModel.email!]) as any[];
    const user = users[0];
    if (!user) throw new UnauthorizedError("Invalid email or password.");

    const isPasswordMatch = await bcrypt.compare(credentialsModel.password!, user.password);
    if (!isPasswordMatch) throw new UnauthorizedError("Invalid email or password.");

    return {
        token: createToken({ id: user.id, email: user.email, role: user.role }),
        user: {
            id: user.id,
            firstName: user.firstName,
            lastName: user.lastName,
            email: user.email,
            role: user.role
        }
    };
}

export default {
    register,
    login
};
