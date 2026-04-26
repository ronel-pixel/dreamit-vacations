import dotenv from "dotenv";

dotenv.config({ quiet: true });

class AppConfig {
    public readonly isDevelopment = process.env.ENVIRONMENT === "development";
    public readonly isProduction = process.env.ENVIRONMENT === "production";
    public readonly port = Number(process.env.PORT);
    public readonly mysqlHost = process.env.DB_HOST || process.env.MYSQL_HOST || "db";
    public readonly mysqlUser = process.env.MYSQL_USER;
    public readonly mysqlPassword = process.env.MYSQL_PASSWORD;
    public readonly mysqlDatabase = process.env.MYSQL_DATABASE;
    public readonly jwtSecret = process.env.JWT_SECRET || "dev-only-change-me";
    public readonly mysqlPort = Number(process.env.MYSQL_PORT) || 3306;
    public readonly openAiApiKey = process.env.OPENAI_API_KEY || "";
}

export const appConfig = new AppConfig();
