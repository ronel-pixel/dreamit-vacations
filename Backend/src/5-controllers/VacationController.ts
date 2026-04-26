import express, { NextFunction, Request, Response, Router } from "express";
import multer from "multer";
import path from "path";
import { StatusCode } from "../3-models/enums";
import VacationModel from "../3-models/VacationModel";
import vacationService from "../4-services/VacationService";
import verifyAuth from "../6-middleware/verify-auth";

const imagesDirectory = path.join(__dirname, "..", "1-assets", "images");

const storage = multer.diskStorage({
    destination: imagesDirectory,
    filename: (_request, file, callback) => {
        const extension = path.extname(file.originalname);
        const fileName = `${Date.now()}-${Math.round(Math.random() * 1e9)}${extension}`;
        callback(null, fileName);
    }
});

const upload = multer({ storage });

class VacationController {
    public readonly router: Router = express.Router();

    /**
     * Registers vacation routes.
     */
    public constructor() {
        this.router.get("/api/vacations", verifyAuth.isLoggedIn, this.getAllVacations);
        this.router.get("/api/vacations/:id", verifyAuth.isLoggedIn, this.getOneVacation);
        this.router.post("/api/vacations", verifyAuth.isLoggedIn, verifyAuth.isAdmin, upload.single("image"), this.addVacation);
        this.router.put("/api/vacations/:id", verifyAuth.isLoggedIn, verifyAuth.isAdmin, upload.single("image"), this.updateVacation);
        this.router.delete("/api/vacations/:id", verifyAuth.isLoggedIn, verifyAuth.isAdmin, this.deleteVacation);
        this.router.post("/api/vacations/:id/likes", verifyAuth.isLoggedIn, this.addLike);
        this.router.delete("/api/vacations/:id/likes", verifyAuth.isLoggedIn, this.removeLike);
        this.router.get("/api/vacations-reports/likes", verifyAuth.isLoggedIn, verifyAuth.isAdmin, this.getLikesReport);
        this.router.get("/api/vacations-reports/csv", verifyAuth.isLoggedIn, verifyAuth.isAdmin, this.getLikesReportCsv);
    }

    /**
     * Returns paginated vacations for logged-in user.
     * @param request Express request object.
     * @param response Express response object.
     * @param next Express next function for error flow.
     */
    private async getAllVacations(request: Request, response: Response, next: NextFunction): Promise<void> {
        try {
            const auth = (request as any).user as { id: string };
            const page = Number(request.query.page ?? 1);
            const pageSize = Number(request.query.limit ?? request.query.pageSize ?? 9);
            const safePage = Number.isFinite(page) && page > 0 ? page : 1;
            const safePageSize = Number.isFinite(pageSize) && pageSize > 0 ? pageSize : 9;
            const offset = (safePage - 1) * safePageSize;
            const result = await vacationService.getAllVacations(auth.id, offset, safePageSize);
            response.status(StatusCode.OK).json(result);
        }
        catch (err: any) {
            next(err);
        }
    }

    /**
     * Returns one vacation by id.
     * @param request Express request object.
     * @param response Express response object.
     * @param next Express next function for error flow.
     */
    private async getOneVacation(request: Request, response: Response, next: NextFunction): Promise<void> {
        try {
            const auth = (request as any).user as { id: string };
            const vacationId = Number(request.params.id);
            const vacation = await vacationService.getOneVacation(auth.id, vacationId);
            response.status(StatusCode.OK).json(vacation);
        }
        catch (err: any) {
            next(err);
        }
    }

    /**
     * Creates a new vacation with optional image upload.
     * @param request Express request object.
     * @param response Express response object.
     * @param next Express next function for error flow.
     */
    private async addVacation(request: Request, response: Response, next: NextFunction): Promise<void> {
        try {
            const vacationModel = new VacationModel(request.body);
            if (request.file) vacationModel.imageName = request.file.filename;
            const addedVacation = await vacationService.addVacation(vacationModel);
            response.status(StatusCode.Created).json(addedVacation);
        }
        catch (err: any) {
            next(err);
        }
    }

    /**
     * Updates an existing vacation with optional image upload.
     * @param request Express request object.
     * @param response Express response object.
     * @param next Express next function for error flow.
     */
    private async updateVacation(request: Request, response: Response, next: NextFunction): Promise<void> {
        try {
            const vacationModel = new VacationModel(request.body);
            vacationModel.id = Number(request.params.id);
            if (request.file) vacationModel.imageName = request.file.filename;
            const updatedVacation = await vacationService.updateVacation(vacationModel);
            response.status(StatusCode.OK).json(updatedVacation);
        }
        catch (err: any) {
            next(err);
        }
    }

    /**
     * Deletes one vacation by id.
     * @param request Express request object.
     * @param response Express response object.
     * @param next Express next function for error flow.
     */
    private async deleteVacation(request: Request, response: Response, next: NextFunction): Promise<void> {
        try {
            const vacationId = Number(request.params.id);
            await vacationService.deleteVacation(vacationId);
            response.sendStatus(StatusCode.NoContent);
        }
        catch (err: any) {
            next(err);
        }
    }

    /**
     * Adds a like for one vacation by logged-in user.
     * @param request Express request object.
     * @param response Express response object.
     * @param next Express next function for error flow.
     */
    private async addLike(request: Request, response: Response, next: NextFunction): Promise<void> {
        try {
            const auth = (request as any).user as { id: string };
            const vacationId = Number(request.params.id);
            await vacationService.addLike(auth.id, vacationId);
            response.sendStatus(StatusCode.NoContent);
        }
        catch (err: any) {
            next(err);
        }
    }

    /**
     * Removes a like for one vacation by logged-in user.
     * @param request Express request object.
     * @param response Express response object.
     * @param next Express next function for error flow.
     */
    private async removeLike(request: Request, response: Response, next: NextFunction): Promise<void> {
        try {
            const auth = (request as any).user as { id: string };
            const vacationId = Number(request.params.id);
            await vacationService.removeLike(auth.id, vacationId);
            response.sendStatus(StatusCode.NoContent);
        }
        catch (err: any) {
            next(err);
        }
    }

    /**
     * Returns aggregated likes report.
     * @param request Express request object.
     * @param response Express response object.
     * @param next Express next function for error flow.
     */
    private async getLikesReport(request: Request, response: Response, next: NextFunction): Promise<void> {
        try {
            const report = await vacationService.getLikesReport();
            response.status(StatusCode.OK).json(report);
        }
        catch (err: any) {
            next(err);
        }
    }

    /**
     * Returns likes report as downloadable CSV file.
     * @param request Express request object.
     * @param response Express response object.
     * @param next Express next function for error flow.
     */
    private async getLikesReportCsv(request: Request, response: Response, next: NextFunction): Promise<void> {
        try {
            const report = await vacationService.getLikesReport();
            const csvHeader = "Destination,LikesCount";
            const csvRows = report.map(item => {
                const destination = `"${String(item.destination).replace(/"/g, "\"\"")}"`;
                return `${destination},${item.likesCount}`;
            });
            const csv = [csvHeader, ...csvRows].join("\n");

            response.setHeader("Content-Type", "text/csv");
            response.setHeader("Content-Disposition", "attachment; filename=\"vacations-likes-report.csv\"");
            response.status(StatusCode.OK).send(csv);
        }
        catch (err: any) {
            next(err);
        }
    }
}

export const vacationController = new VacationController();
