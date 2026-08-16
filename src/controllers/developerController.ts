import { Request, Response } from "express";
import {
  getDevelopers,
  getDeveloperById,
  getDeveloperRecommendations
} from "../services/developerService.js";

export async function getDevelopersController(
  _req: Request,
  res: Response
) {
  try {
    const developers = await getDevelopers();

    res.json({
      data: developers,
    });
  } catch (error) {
    console.error("Failed to fetch developers:", error);

    res.status(500).json({
      message: "Failed to fetch developers",
    });
  }
}

export async function getDeveloperByIdController(
  req: Request<{ id: string }>,
  res: Response
) {
  try {
    const developer = await getDeveloperById(req.params.id);

    if (!developer) {
      return res.status(404).json({
        message: "Developer not found",
      });
    }

    res.json({
      data: developer,
    });
  } catch (error) {
    console.error("Failed to fetch developer:", error);

    res.status(500).json({
      message: "Failed to fetch developer",
    });
  }
}

export async function getDeveloperRecommendationsController(
  req: Request<{ id: string }>,
  res: Response
) {
  try {
    const recommendations = await getDeveloperRecommendations(
      req.params.id
    );

    res.json({
      data: recommendations,
    });
  } catch (error) {
    console.error(
      "Failed to fetch developer recommendations:",
      error
    );

    res.status(500).json({
      message: "Failed to fetch developer recommendations",
    });
  }
}