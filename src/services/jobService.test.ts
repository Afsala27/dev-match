import { beforeEach, describe, expect, it, vi } from "vitest";

const mockRun = vi.fn();
const mockClose = vi.fn();

vi.mock("../db/neo4j.js", () => ({
  driver: {
    session: () => ({
      run: mockRun,
      close: mockClose,
    }),
  },
}));

import { getJobs } from "./jobService.js";

describe("jobService", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    mockClose.mockResolvedValue(undefined);
  });

  describe("getJobs", () => {
    it("returns jobs with their required skills", async () => {
      const records = [
        {
          get: vi.fn((key: string) => {
            const values: Record<string, unknown> = {
              id: "job-001",
              title: "Backend Engineer",
              description:
                "Build scalable backend services.",
              location: "Bangalore",
              employmentType: "Full-time",
              companyId: "company-002",
              company: "RideFlow",
              requiredSkills: [
                "Node.js",
                "PostgreSQL",
                "Redis",
                "AWS",
              ],
            };

            return values[key];
          }),
        },
        {
          get: vi.fn((key: string) => {
            const values: Record<string, unknown> = {
              id: "job-002",
              title: "Senior Node.js Developer",
              description:
                "Develop high-performance Node.js services.",
              location: "Bangalore",
              employmentType: "Full-time",
              companyId: "company-001",
              company: "CloudScale",
              requiredSkills: [
                "Node.js",
                "TypeScript",
                "AWS",
              ],
            };

            return values[key];
          }),
        },
      ];

      mockRun.mockResolvedValue({
        records,
      });

      const result = await getJobs();

      expect(result).toEqual([
        {
          id: "job-001",
          title: "Backend Engineer",
          description:
            "Build scalable backend services.",
          location: "Bangalore",
          employmentType: "Full-time",
          companyId: "company-002",
          company: "RideFlow",
          requiredSkills: [
            "Node.js",
            "PostgreSQL",
            "Redis",
            "AWS",
          ],
        },
        {
          id: "job-002",
          title: "Senior Node.js Developer",
          description:
            "Develop high-performance Node.js services.",
          location: "Bangalore",
          employmentType: "Full-time",
          companyId: "company-001",
          company: "CloudScale",
          requiredSkills: [
            "Node.js",
            "TypeScript",
            "AWS",
          ],
        },
      ]);

      expect(mockRun).toHaveBeenCalledTimes(1);
      expect(mockClose).toHaveBeenCalledTimes(1);
    });

    it("returns an empty array when there are no jobs", async () => {
      mockRun.mockResolvedValue({
        records: [],
      });

      const result = await getJobs();

      expect(result).toEqual([]);

      expect(mockRun).toHaveBeenCalledTimes(1);
      expect(mockClose).toHaveBeenCalledTimes(1);
    });

    it("closes the Neo4j session when the query fails", async () => {
      const error = new Error(
        "Neo4j query failed"
      );

      mockRun.mockRejectedValue(error);

      await expect(getJobs()).rejects.toThrow(
        "Neo4j query failed"
      );

      expect(mockClose).toHaveBeenCalledTimes(1);
    });
  });
});