const API_BASE_URL = "http://localhost:3000/api";

export interface Developer {
  id: string;
  name: string;
  email: string;
  experienceYears: number;
}

interface DevelopersResponse {
  data: Developer[];
}

export async function getDevelopers(): Promise<Developer[]> {
  const response = await fetch(`${API_BASE_URL}/developers`);

  if (!response.ok) {
    throw new Error("Failed to fetch developers");
  }

  const result: DevelopersResponse = await response.json();

  return result.data;
}

export interface Recommendation {
  id: string;
  title: string;
  description: string;
  location: string;
  employmentType: string;
  matchingSkills: string[];
  matchingSkillCount: number;
  totalRequiredSkills: number;
  matchScore: number;
  connections: {
    project: string;
    company: string;
  }[];
}

interface RecommendationsResponse {
  data: Recommendation[];
}

export async function getDeveloperRecommendations(
  developerId: string
): Promise<Recommendation[]> {
  const response = await fetch(
    `${API_BASE_URL}/developers/${developerId}/recommendations`
  );

  if (!response.ok) {
    throw new Error("Failed to fetch recommendations");
  }

  const result: RecommendationsResponse =
    await response.json();

  return result.data;
}

export interface Skill {
  id: string;
  name: string;
  category: string;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  company: string;
}

export interface Developer {
  id: string;
  name: string;
  email: string;
  experienceYears: number;
  skills?: Skill[];
  projects?: Project[];
}

interface DeveloperResponse {
  data: Developer;
}

export async function getDeveloperById(
  developerId: string
): Promise<Developer> {
  const response = await fetch(
    `${API_BASE_URL}/developers/${developerId}`
  );

  if (!response.ok) {
    throw new Error("Failed to fetch developer");
  }

  const result: DeveloperResponse =
    await response.json();

  return result.data;
}

export interface Job {
  id: string;
  title: string;
  description: string;
  location: string;
  employmentType: string;
  companyId: string;
  company: string;
  requiredSkills: string[];
}

interface JobsResponse {
  data: Job[];
}

export async function getJobs(): Promise<Job[]> {
  const response = await fetch(`${API_BASE_URL}/jobs`);

  if (!response.ok) {
    throw new Error("Failed to fetch jobs");
  }

  const result: JobsResponse = await response.json();

  return result.data;
}