import { Router } from "express";
import { ClientController } from "./client-controller.js";
import { restrictMiddleware } from "../../common/middleware/authenticate-middleware.js";

const router: Router = Router();

router.post("/", restrictMiddleware(), ClientController.createClient);

export default router;
