import Joi from "joi";

class UserModel {
    public id?: string;
    public firstName?: string;
    public lastName?: string;
    public email?: string;
    public password?: string;
    public role?: "user";

    public constructor(user: UserModel) {
        this.id = user.id;
        this.firstName = user.firstName;
        this.lastName = user.lastName;
        this.email = user.email;
        this.password = user.password;
        this.role = user.role;
    }
}

/**
 * Validates a user registration payload.
 * @param user The user payload to validate.
 * @returns The validation result object.
 */
export function validateUser(user: UserModel) {
    const schema = Joi.object({
        id: Joi.string().optional(),
        firstName: Joi.string().trim().min(2).max(50).required(),
        lastName: Joi.string().trim().min(2).max(50).required(),
        email: Joi.string().trim().email().required(),
        password: Joi.string().trim().min(4).max(255).required(),
        role: Joi.string().valid("admin", "user").optional()
    });

    return schema.validate(user);
}

export default UserModel;
