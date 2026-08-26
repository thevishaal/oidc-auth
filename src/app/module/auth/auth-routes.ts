import { Router } from "express";
import { AuthController } from "./auth-controller.js";
import { restrictMiddleware } from "../../common/middleware/authenticate-middleware.js";

const router: Router = Router();

router.post("/sign-up", AuthController.signUp);
router.post("/sign-in", AuthController.signIn);
router.get("/verify-email", AuthController.verifyEmail);
router.post("/verification", AuthController.generateEmailVerificationLink);
router.post("/forgot-password", AuthController.forgotPassword);
router.patch("/reset-password", AuthController.resetPassword);

router.patch(
  "/change-password",
  restrictMiddleware(),
  AuthController.changePassword,
);
router.get("/profile", restrictMiddleware(), AuthController.me);
router.delete(
  "/delete-account",
  restrictMiddleware(),
  AuthController.deleteUser,
);
router.post("/logout", restrictMiddleware(), AuthController.logout);

export default router;
