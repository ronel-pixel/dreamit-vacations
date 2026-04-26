class AppConfig {
    public readonly serverUrl = "http://localhost:4000/api";
    public readonly registerUrl = `${this.serverUrl}/auth/register`;
    public readonly loginUrl = `${this.serverUrl}/auth/login`;
    public readonly vacationsUrl = `${this.serverUrl}/vacations`;
    public readonly likesReportUrl = `${this.serverUrl}/vacations-reports/likes`;
    public readonly csvReportUrl = `${this.serverUrl}/vacations-reports/csv`;
    public readonly aiRecommendUrl = `${this.serverUrl}/ai/recommend`;
    public readonly mcpUrl = `${this.serverUrl}/mcp`;
}

export const appConfig = new AppConfig(); // Singleton
