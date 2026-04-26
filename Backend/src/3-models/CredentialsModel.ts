import Joi from "joi";

class CredentialsModel {
    public email?: string;
    public password?: string;

    public constructor(credentials: CredentialsModel) {
        this.email = credentials.email;
        this.password = credentials.password;
    }
}

/**
 * Validates a login credentials payload.
 * @param credentials The login payload to validate.
 * @returns The validation result object.
 */
export function validateCredentials(credentials: CredentialsModel) {
    const schema = Joi.object({
        email: Joi.string().trim().email().required(),
        password: Joi.string().trim().min(4).max(255).required()
    });

    return schema.validate(credentials);
}

export default CredentialsModel;
