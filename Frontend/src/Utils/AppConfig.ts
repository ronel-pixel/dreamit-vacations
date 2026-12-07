class AppConfig {
    public readonly serverUrl = (import.meta.env.VITE_API_BASE_URL || "http://localhost:4000/api").replace(/\/$/, "");

    public vacationImageUrl(imageName: string): string {
        if (/^https?:\/\//i.test(imageName)) return imageName;
        return `${this.serverUrl}/images/${encodeURIComponent(imageName)}`;
    }
    public readonly registerUrl = `${this.serverUrl}/auth/register`;
    public readonly loginUrl = `${this.serverUrl}/auth/login`;
    public readonly vacationsUrl = `${this.serverUrl}/vacations`;
    public readonly likesReportUrl = `${this.serverUrl}/vacations-reports/likes`;
    public readonly csvReportUrl = `${this.serverUrl}/vacations-reports/csv`;
    public readonly aiRecommendUrl = `${this.serverUrl}/ai/recommend`;
    public readonly mcpUrl = `${this.serverUrl}/mcp`;
}

export const appConfig = new AppConfig(); // Singleton
