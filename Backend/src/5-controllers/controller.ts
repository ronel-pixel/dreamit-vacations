import express, { Request, Response, Router } from "express";
import { aiController } from "./AiController";
import { authController } from "./AuthController";
import { vacationController } from "./VacationController";

class Controller {

    public router: Router = express.Router();

    /**
     * Registers application controllers under one router.
     */
    public constructor() {
        this.router.use(authController.router);
        this.router.use(vacationController.router);
        this.router.use(aiController.router);
    }

}

export const controller = new Controller();
