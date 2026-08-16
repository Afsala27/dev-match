import { Request, Response } from "express";
import { getJobs } from "../services/jobService.js";

export async function getJobsController(
  _req: Request,
  res: Response
) {
  try {
    const jobs = await getJobs();

    res.json({
      data: jobs,
    });
  } catch (error) {
    console.error("Failed to fetch jobs:", error);

    res.status(500).json({
      message: "Failed to fetch jobs",
    });
  }
}