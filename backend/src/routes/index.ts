import { Router } from "express";
import authRoutes from "./auth.routes";
import companyRoutes from "./company.routes";
import scrapeRoutes from "./scrape.routes";
import jobRoutes from "./job.routes";
import logRoutes from "./log.routes";
import { requireAuth } from "../middleware/auth.middleware";

const router = Router();

// Public authentication endpoints
router.use("/", authRoutes);

// Protected application endpoints
router.use("/", requireAuth, companyRoutes);
router.use("/", requireAuth, scrapeRoutes);
router.use("/", requireAuth, jobRoutes);
router.use("/", requireAuth, logRoutes);

export default router;
