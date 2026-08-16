import { Router } from "express";
import { getJobsController } from "../controllers/jobController.js";

const router = Router();

router.get("/", getJobsController);

export default router;