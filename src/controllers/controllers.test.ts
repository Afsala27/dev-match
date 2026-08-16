import {
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

const {
  mockGetDevelopers,
  mockGetDeveloperById,
  mockGetDeveloperRecommendations,
  mockGetJobs,
} = vi.hoisted(() => ({
  mockGetDevelopers: vi.fn(),
  mockGetDeveloperById: vi.fn(),
  mockGetDeveloperRecommendations: vi.fn(),
  mockGetJobs: vi.fn(),
}));

vi.mock("../services/developerService.js", () => ({
  getDevelopers: mockGetDevelopers,
  getDeveloperById: mockGetDeveloperById,
  getDeveloperRecommendations:
    mockGetDeveloperRecommendations,
}));

vi.mock("../services/jobService.js", () => ({
  getJobs: mockGetJobs,
}));

import {
  getDevelopersController,
  getDeveloperByIdController,
  getDeveloperRecommendationsController,
} from "./developerController.js";

import { getJobsController } from "./jobController.js";

function createMockResponse() {
  const res = {
    status: vi.fn(),
    json: vi.fn(),
  };

  res.status.mockReturnValue(res);
  res.json.mockReturnValue(res);

  return res;
}

describe("developerController", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("getDevelopersController", () => {
    it("returns developers with status 200", async () => {
      const developers = [
        {
          id: "dev-001",
          name: "Alex",
          email: "alex@example.com",
          experienceYears: 3,
        },
      ];

      mockGetDevelopers.mockResolvedValue(
        developers
      );

      const req = {};
      const res = createMockResponse();

      await getDevelopersController(
        req as any,
        res as any
      );

      expect(mockGetDevelopers).toHaveBeenCalledTimes(
        1
      );

      expect(res.json).toHaveBeenCalledWith({
        data: developers,
      });

      expect(res.status).not.toHaveBeenCalled();
    });

    it("returns 500 when fetching developers fails", async () => {
      mockGetDevelopers.mockRejectedValue(
        new Error("Database error")
      );

      const req = {};
      const res = createMockResponse();

      await getDevelopersController(
        req as any,
        res as any
      );

      expect(res.status).toHaveBeenCalledWith(500);

      expect(res.json).toHaveBeenCalledWith({
        message: "Failed to fetch developers",
      });
    });
  });

  describe("getDeveloperByIdController", () => {
    it("returns a developer with status 200", async () => {
      const developer = {
        id: "dev-001",
        name: "Alex",
        email: "alex@example.com",
        experienceYears: 3,
        skills: [],
        projects: [],
      };

      mockGetDeveloperById.mockResolvedValue(
        developer
      );

      const req = {
        params: {
          id: "dev-001",
        },
      };

      const res = createMockResponse();

      await getDeveloperByIdController(
        req as any,
        res as any
      );

      expect(
        mockGetDeveloperById
      ).toHaveBeenCalledWith("dev-001");

      expect(res.json).toHaveBeenCalledWith({
        data: developer,
      });

      expect(res.status).not.toHaveBeenCalled();
    });

    it("returns 404 when developer does not exist", async () => {
      mockGetDeveloperById.mockResolvedValue(null);

      const req = {
        params: {
          id: "unknown-developer",
        },
      };

      const res = createMockResponse();

      await getDeveloperByIdController(
        req as any,
        res as any
      );

      expect(
        mockGetDeveloperById
      ).toHaveBeenCalledWith(
        "unknown-developer"
      );

      expect(res.status).toHaveBeenCalledWith(404);

      expect(res.json).toHaveBeenCalledWith({
        message: "Developer not found",
      });
    });

    it("returns 500 when fetching developer fails", async () => {
      mockGetDeveloperById.mockRejectedValue(
        new Error("Database error")
      );

      const req = {
        params: {
          id: "dev-001",
        },
      };

      const res = createMockResponse();

      await getDeveloperByIdController(
        req as any,
        res as any
      );

      expect(res.status).toHaveBeenCalledWith(500);

      expect(res.json).toHaveBeenCalledWith({
        message: "Failed to fetch developer",
      });
    });
  });

  describe(
    "getDeveloperRecommendationsController",
    () => {
      it("returns recommendations with status 200", async () => {
        const recommendations = [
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
            ],
            matchingSkillCount: 2,
            totalRequiredSkills: 3,
            matchScore: 67,
            connections: [],
          },
        ];

        mockGetDeveloperRecommendations.mockResolvedValue(
          recommendations
        );

        const req = {
          params: {
            id: "dev-001",
          },
        };

        const res = createMockResponse();

        await getDeveloperRecommendationsController(
          req as any,
          res as any
        );

        expect(
          mockGetDeveloperRecommendations
        ).toHaveBeenCalledWith("dev-001");

        expect(res.json).toHaveBeenCalledWith({
          data: recommendations,
        });

        expect(res.status).not.toHaveBeenCalled();
      });

      it("returns 500 when fetching recommendations fails", async () => {
        mockGetDeveloperRecommendations.mockRejectedValue(
          new Error("Database error")
        );

        const req = {
          params: {
            id: "dev-001",
          },
        };

        const res = createMockResponse();

        await getDeveloperRecommendationsController(
          req as any,
          res as any
        );

        expect(res.status).toHaveBeenCalledWith(
          500
        );

        expect(res.json).toHaveBeenCalledWith({
          message:
            "Failed to fetch developer recommendations",
        });
      });
    }
  );
});

describe("jobController", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("getJobsController", () => {
    it("returns jobs with status 200", async () => {
      const jobs = [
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
      ];

      mockGetJobs.mockResolvedValue(jobs);

      const req = {};
      const res = createMockResponse();

      await getJobsController(
        req as any,
        res as any
      );

      expect(mockGetJobs).toHaveBeenCalledTimes(1);

      expect(res.json).toHaveBeenCalledWith({
        data: jobs,
      });

      expect(res.status).not.toHaveBeenCalled();
    });

    it("returns 500 when fetching jobs fails", async () => {
      mockGetJobs.mockRejectedValue(
        new Error("Database error")
      );

      const req = {};
      const res = createMockResponse();

      await getJobsController(
        req as any,
        res as any
      );

      expect(res.status).toHaveBeenCalledWith(500);

      expect(res.json).toHaveBeenCalledWith({
        message: "Failed to fetch jobs",
      });
    });
  });
});