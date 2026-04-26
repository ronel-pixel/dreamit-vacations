import cors from "cors";
import express from "express";
import path from "path";
import { appConfig } from "./2-utils/app-config";
import { controller } from "./5-controllers/controller";
import { errorsMiddleware } from "./6-middleware/errors-middleware";

class App {

    /**
     * Starts the express server and middleware pipeline.
     */
    public start(): void {
        try {
            const server = express();
            server.use(cors({
                origin: true,
                credentials: true,
                allowedHeaders: ["Content-Type", "Authorization"],
                exposedHeaders: ["Authorization"]
            }));
            server.use(express.json());
            server.use("/api/images", express.static(path.join(__dirname, "1-assets", "images")));
            server.use(controller.router);
            server.use(errorsMiddleware.routeNotFound);
            server.use(errorsMiddleware.catchAll);
            server.listen(appConfig.port, () => console.log("Listening on http://localhost:" + appConfig.port));
        }
        catch (err: any) {
            console.error(err);
        }
    }
}

const app = new App();
app.start();
