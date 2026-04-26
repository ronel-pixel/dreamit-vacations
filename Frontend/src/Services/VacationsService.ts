import axios from "axios";
import { VacationModel } from "../Models/VacationModel";
import { appConfig } from "../Utils/AppConfig";

export type VacationFilter = "all" | "likes" | "active" | "future";

type VacationsResult = {
    vacations: VacationModel[];
    totalCount: number;
};

type LikesReportItem = { destination: string; likes: number };

class VacationsService {
    private readonly vacationsUrl = appConfig.vacationsUrl;
    private vacationsCache: VacationModel[] | null = null;

    /**
     * Fetches vacations page with backend pagination and filter params.
     * @param page Requested page number.
     * @param limit Number of cards per page.
     * @param filter Active filter key.
     */
    public async getVacations(page: number, limit: number = 9, filter: VacationFilter): Promise<VacationsResult> {
        const response = await axios.get(this.vacationsUrl, {
            params: { page, limit, pageSize: limit, sortBy: "startDate", order: "asc", filter }
        });
        return this.normalizeResponse(response.data);
    }

    /**
     * Gets one vacation by id.
     * @param id Vacation id.
     */
    public async getVacationById(id: number): Promise<VacationModel> {
        const cached = this.getCachedVacationById(id);
        if (cached) return cached;
        const response = await axios.get(`${this.vacationsUrl}/${id}`);
        const vacation = this.normalizeVacation(response.data);
        this.upsertCachedVacation(vacation);
        return vacation;
    }

    /**
     * Gets one vacation from local cache if available.
     * @param id Vacation id.
     */
    public getCachedVacationById(id: number): VacationModel | null {
        return this.vacationsCache?.find(v => v.id === id) ?? null;
    }

    /**
     * Fetches all vacations and keeps them cached for instant UX.
     * @param forceRefresh If true, bypasses current cache.
     */
    public async getAllVacationsCached(forceRefresh: boolean = false): Promise<VacationModel[]> {
        if (!forceRefresh && this.vacationsCache) return [...this.vacationsCache];

        const batchSize = 200;
        const first = await this.getVacations(1, batchSize, "all");
        let merged = [...first.vacations];
        const total = first.totalCount || merged.length;
        let page = 2;

        while (merged.length < total) {
            const next = await this.getVacations(page, batchSize, "all");
            if (!next.vacations.length) break;
            merged = [...merged, ...next.vacations];
            page++;
        }

        const unique = Array.from(new Map(merged.map(v => [v.id, v])).values());
        this.vacationsCache = unique;
        return [...unique];
    }

    /**
     * Replaces vacations cache with updated values.
     * @param vacations Vacations list to store.
     */
    public setVacationsCache(vacations: VacationModel[]): void {
        this.vacationsCache = [...vacations];
    }

    /**
     * Sends explicit like/unlike command.
     * @param vacationId Vacation id.
     * @param shouldLike Desired liked state.
     */
    public async setLikeStatus(vacationId: number, shouldLike: boolean): Promise<void> {
        const url = `${this.vacationsUrl}/${vacationId}/likes`;
        if (shouldLike) await axios.post(url);
        else await axios.delete(url);
    }

    /**
     * Creates a vacation with optional image upload.
     * @param vacation Vacation data.
     */
    public async addVacation(vacation: VacationModel): Promise<void> {
        const data = this.createVacationFormData(vacation, true);
        await axios.post(this.vacationsUrl, data);
    }

    /**
     * Updates a vacation with optional new image.
     * @param vacation Vacation data.
     */
    public async updateVacation(vacation: VacationModel): Promise<void> {
        const data = this.createVacationFormData(vacation, false);
        await axios.put(`${this.vacationsUrl}/${vacation.id}`, data);
    }

    /**
     * Adds or removes like for a vacation.
     * @param vacation Vacation to toggle like state for.
     */
    public async toggleLike(vacation: VacationModel): Promise<void> {
        const url = `${this.vacationsUrl}/${vacation.id}/likes`;
        if (vacation.isLiked) await axios.delete(url);
        else await axios.post(url);
    }

    /**
     * Deletes vacation by id.
     * @param id Vacation id.
     */
    public async deleteVacation(id: number): Promise<void> {
        await axios.delete(`${this.vacationsUrl}/${id}`);
        if (this.vacationsCache) this.vacationsCache = this.vacationsCache.filter(v => v.id !== id);
    }

    /**
     * Fetches likes report for admin chart.
     */
    public async getLikesReport(): Promise<LikesReportItem[]> {
        const response = await axios.get(appConfig.likesReportUrl);
        const data = response.data?.items ?? response.data?.report ?? response.data?.data ?? response.data;
        return (Array.isArray(data) ? data : []).map(item => ({
            destination: item.destination ?? item.name ?? "Unknown",
            likes: Number(item.likes ?? item.likesCount ?? 0)
        }));
    }

    /**
     * Downloads vacations report as CSV using blob response.
     */
    public async downloadCsvReport(): Promise<void> {
        const response = await axios.get(appConfig.csvReportUrl, { responseType: "blob" });
        const blob = new Blob([response.data], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "vacations-report.csv";
        a.click();
        URL.revokeObjectURL(url);
    }

    /**
     * Requests an AI recommendation plan for a destination.
     * @param destination Target destination.
     */
    public async getAiRecommendation(destination: string): Promise<string> {
        const response = await axios.post(appConfig.aiRecommendUrl, { destination });
        return response.data?.plan ?? response.data?.answer ?? response.data?.message ?? String(response.data ?? "");
    }

    /**
     * Sends a database question to MCP endpoint.
     * @param question The user question.
     */
    public async askMcp(question: string): Promise<string> {
        const response = await axios.post(appConfig.mcpUrl, { question });
        return response.data?.answer ?? response.data?.message ?? String(response.data ?? "");
    }

    /**
     * Extracts vacations list and total count from variable backend shapes.
     * @param payload Raw backend response.
     */
    private normalizeResponse(payload: any): VacationsResult {
        const vacations =
            payload?.items ??
            payload?.vacations ??
            payload?.data?.items ??
            payload?.data?.vacations ??
            payload?.data ??
            payload;

        const totalCount =
            payload?.totalCount ??
            payload?.total ??
            payload?.count ??
            payload?.data?.totalCount ??
            payload?.data?.total ??
            (Array.isArray(vacations) ? vacations.length : 0);

        return {
            vacations: (Array.isArray(vacations) ? vacations : []).sort((a, b) => (a.startDate ?? "").localeCompare(b.startDate ?? "")),
            totalCount: Number(totalCount) || 0
        };
    }

    /**
     * Extracts a vacation object from variable backend shapes.
     * @param payload Raw backend response.
     */
    private normalizeVacation(payload: any): VacationModel {
        return payload?.vacation ?? payload?.data?.vacation ?? payload?.data ?? payload;
    }

    /**
     * Inserts or updates one vacation entry in cache.
     * @param vacation Vacation item to store.
     */
    private upsertCachedVacation(vacation: VacationModel): void {
        if (!vacation?.id) return;
        if (!this.vacationsCache) {
            this.vacationsCache = [vacation];
            return;
        }
        const index = this.vacationsCache.findIndex(v => v.id === vacation.id);
        if (index === -1) this.vacationsCache.push(vacation);
        else this.vacationsCache[index] = vacation;
    }

    /**
     * Builds multipart form payload for vacation create/update.
     * @param vacation Vacation payload.
     * @param includeImageRequired Whether image is mandatory.
     */
    private createVacationFormData(vacation: VacationModel, includeImageRequired: boolean): FormData {
        const data = new FormData();
        if (vacation.destination) data.append("destination", vacation.destination);
        if (vacation.description) data.append("description", vacation.description);
        if (vacation.startDate) data.append("startDate", vacation.startDate);
        if (vacation.endDate) data.append("endDate", vacation.endDate);
        data.append("price", String(vacation.price ?? ""));
        if (vacation.bookingUrl) data.append("bookingUrl", vacation.bookingUrl);
        if (vacation.category) data.append("category", vacation.category);
        if (vacation.image) data.append("image", vacation.image);
        else if (includeImageRequired) throw new Error("Image is required.");
        return data;
    }
}

export const vacationsService = new VacationsService();
