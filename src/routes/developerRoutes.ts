import { Router } from "express";

import {
  getDevelopersController,
  getDeveloperByIdController,
  getDeveloperRecommendationsController
} from "../controllers/developerController.js";

const router = Router();

router.get("/", getDevelopersController);
router.get("/:id/recommendations", getDeveloperRecommendationsController);
router.get("/:id", getDeveloperByIdController);

export default router;