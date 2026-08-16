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

import {
  getDevelopers,
  getDeveloperById,
  getDeveloperRecommendations,
} from "./developerService.js";

describe("developerService", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    mockClose.mockResolvedValue(undefined);
  });

  describe("getDevelopers", () => {
    it("returns developers from Neo4j", async () => {
      const records = [
        {
          get: vi.fn((key: string) => {
            const values: Record<string, unknown> = {
              id: "dev-001",
              name: "Alex",
              email: "alex@example.com",
              experienceYears: 3,
            };

            return values[key];
          }),
        },
        {
          get: vi.fn((key: string) => {
            const values: Record<string, unknown> = {
              id: "dev-002",
              name: "Sarah",
              email: "sarah@example.com",
              experienceYears: 5,
            };

            return values[key];
          }),
        },
      ];

      mockRun.mockResolvedValue({
        records,
      });

      const result = await getDevelopers();

      expect(result).toEqual([
        {
          id: "dev-001",
          name: "Alex",
          email: "alex@example.com",
          experienceYears: 3,
        },
        {
          id: "dev-002",
          name: "Sarah",
          email: "sarah@example.com",
          experienceYears: 5,
        },
      ]);

      expect(mockRun).toHaveBeenCalledTimes(1);
      expect(mockClose).toHaveBeenCalledTimes(1);
    });
  });

  describe("getDeveloperById", () => {
    it("returns a developer with skills and projects", async () => {
      const records = [
        {
          get: vi.fn((key: string) => {
            const values: Record<string, unknown> = {
              id: "dev-001",
              name: "Alex",
              email: "alex@example.com",
              experienceYears: 3,

              skills: [
                {
                  id: "skill-001",
                  name: "Node.js",
                  category: "Backend",
                },
                {
                  id: "skill-004",
                  name: "PostgreSQL",
                  category: "Database",
                },
              ],

              projects: [
                {
                  id: "project-001",
                  name: "Ride Management Platform",
                  description:
                    "Backend platform for managing rides, drivers and bookings.",
                  company: "RideFlow",
                },
              ],
            };

            return values[key];
          }),
        },
      ];

      mockRun.mockResolvedValue({
        records,
      });

      const result = await getDeveloperById(
        "dev-001"
      );

      expect(result).toEqual({
        id: "dev-001",
        name: "Alex",
        email: "alex@example.com",
        experienceYears: 3,

        skills: [
          {
            id: "skill-001",
            name: "Node.js",
            category: "Backend",
          },
          {
            id: "skill-004",
            name: "PostgreSQL",
            category: "Database",
          },
        ],

        projects: [
          {
            id: "project-001",
            name: "Ride Management Platform",
            description:
              "Backend platform for managing rides, drivers and bookings.",
            company: "RideFlow",
          },
        ],
      });

      expect(mockRun).toHaveBeenCalledTimes(1);
      expect(mockClose).toHaveBeenCalledTimes(1);
    });

    it("returns null when the developer does not exist", async () => {
      mockRun.mockResolvedValue({
        records: [],
      });

      const result = await getDeveloperById(
        "unknown-developer"
      );

      expect(result).toBeNull();

      expect(mockRun).toHaveBeenCalledTimes(1);
      expect(mockClose).toHaveBeenCalledTimes(1);
    });
  });

  describe("getDeveloperRecommendations", () => {
    it("returns recommendations with converted numeric values", async () => {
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

              matchingSkills: [
                "Node.js",
                "PostgreSQL",
                "Redis",
                "AWS",
              ],

              matchingSkillCount: {
                low: 4,
                high: 0,
              },

              totalRequiredSkills: {
                low: 4,
                high: 0,
              },

              matchScore: {
                low: 100,
                high: 0,
              },

              connections: [
                {
                  project:
                    "Ride Management Platform",
                  company: "RideFlow",
                },
              ],
            };

            return values[key];
          }),
        },
      ];

      mockRun.mockResolvedValue({
        records,
      });

      const result =
        await getDeveloperRecommendations(
          "dev-001"
        );

      expect(result).toEqual([
        {
          id: "job-001",
          title: "Backend Engineer",
          description:
            "Build scalable backend services.",
          location: "Bangalore",
          employmentType: "Full-time",

          matchingSkills: [
            "Node.js",
            "PostgreSQL",
            "Redis",
            "AWS",
          ],

          matchingSkillCount: 4,
          totalRequiredSkills: 4,
          matchScore: 100,

          connections: [
            {
              project:
                "Ride Management Platform",
              company: "RideFlow",
            },
          ],
        },
      ]);

      expect(mockRun).toHaveBeenCalledTimes(1);
      expect(mockClose).toHaveBeenCalledTimes(1);
    });

    it("returns an empty array when there are no recommendations", async () => {
      mockRun.mockResolvedValue({
        records: [],
      });

      const result =
        await getDeveloperRecommendations(
          "dev-001"
        );

      expect(result).toEqual([]);

      expect(mockRun).toHaveBeenCalledTimes(1);
      expect(mockClose).toHaveBeenCalledTimes(1);
    });

    it("closes the Neo4j session when the query fails", async () => {
      const error = new Error(
        "Neo4j query failed"
      );

      mockRun.mockRejectedValue(error);

      await expect(
        getDeveloperRecommendations("dev-001")
      ).rejects.toThrow("Neo4j query failed");

      expect(mockClose).toHaveBeenCalledTimes(1);
    });
  });
});