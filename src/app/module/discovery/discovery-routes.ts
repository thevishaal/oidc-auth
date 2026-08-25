import { Router } from "express";

import { DiscoveryController } from "./discovery-controller.js";

const router: Router = Router();

router.get("/openid-configuration", DiscoveryController.getDiscoveryJSON);
router.get("/o/jwks.json", DiscoveryController.getPublicJwks);

export default router;
