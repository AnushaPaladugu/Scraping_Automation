import { Router } from "express";
import { AuthController } from "../controllers/auth.controller";

const router = Router();

router.get("/auth/status", AuthController.getStatus);
router.get("/auth/google", AuthController.initiateGoogleAuth);
router.get("/auth/google/callback", AuthController.handleGoogleCallback);
router.get("/auth/me", AuthController.getMe);
router.post("/auth/logout", AuthController.logout);

export default router;
