/**
 * Validates that a text field is not empty.
 * @param value Field value to validate.
 * @param fieldName User-facing field name.
 */
export function requireField(value: string | undefined, fieldName: string): void {
    if (!value?.trim()) throw new Error(`${fieldName} is required.`);
}

/**
 * Validates email format.
 * @param email Email to validate.
 */
export function validateEmail(email: string | undefined): void {
    requireField(email, "Email");
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email!.trim())) throw new Error("Please enter a valid email address.");
}

/**
 * Validates password minimum length.
 * @param password Password to validate.
 */
export function validatePassword(password: string | undefined): void {
    requireField(password, "Password");
    if (password!.length < 4) throw new Error("Password must contain at least 4 characters.");
}
