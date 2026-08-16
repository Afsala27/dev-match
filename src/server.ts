import dotenv from "dotenv";

dotenv.config();

import express from "express";
import cors from "cors";
import { driver } from "./db/neo4j.js";
import developerRoutes from "./routes/developerRoutes.js";
import jobRoutes from "./routes/jobRoutes.js";

const app = express();

app.use(cors());
app.use(express.json());


app.use("/api/developers", developerRoutes);
app.use("/api/jobs", jobRoutes);
app.get("/health", async (_req, res) => {
  try {
    const session = driver.session();

    const result = await session.run(
      "RETURN 'CognoDB connection successful' AS message"
    );

    await session.close();

    res.json({
      status: "ok",
      message: result.records[0].get("message"),
    });
  } catch (error) {
    console.error("Database connection failed:", error);

    res.status(500).json({
      status: "error",
      message: "Database connection failed",
    });
  }
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`DevMatch API running on port ${PORT}`);
});