import { driver } from "../db/neo4j.js";


function toNumber(value: unknown): number {
  if (typeof value === "number") {
    return value;
  }

  if (
    value &&
    typeof value === "object" &&
    "low" in value &&
    typeof (value as { low: unknown }).low === "number"
  ) {
    return (value as { low: number }).low;
  }

  return Number(value);
}

export async function getDevelopers() {
  const session = driver.session();

  try {
    const result = await session.run(`
      MATCH (d:Developer)
      RETURN
        d.id AS id,
        d.name AS name,
        d.email AS email,
        d.experienceYears AS experienceYears
      ORDER BY d.name
    `);

    return result.records.map((record) => ({
      id: record.get("id"),
      name: record.get("name"),
      email: record.get("email"),
      experienceYears: record.get("experienceYears"),
    }));
  } finally {
    await session.close();
  }
}

export async function getDeveloperById(developerId: string) {
  const session = driver.session();

  try {
    const result = await session.run(
      `
      MATCH (d:Developer {id: $developerId})

      OPTIONAL MATCH (d)-[:HAS_SKILL]->(s:Skill)

      OPTIONAL MATCH (d)-[:WORKED_ON]->(p:Project)
      OPTIONAL MATCH (p)-[:BUILT_FOR]->(c:Company)

      RETURN
        d.id AS id,
        d.name AS name,
        d.email AS email,
        d.experienceYears AS experienceYears,

        collect(DISTINCT {
          id: s.id,
          name: s.name,
          category: s.category
        }) AS skills,

        collect(DISTINCT {
          id: p.id,
          name: p.name,
          description: p.description,
          company: c.name
        }) AS projects
      `,
      {
        developerId,
      }
    );

    if (result.records.length === 0) {
      return null;
    }

    const record = result.records[0];

    return {
      id: record.get("id"),
      name: record.get("name"),
      email: record.get("email"),
      experienceYears: record.get("experienceYears"),
      skills: record.get("skills"),
      projects: record.get("projects"),
    };
  } finally {
    await session.close();
  }
}

export async function getDeveloperRecommendations(
  developerId: string
) {
  const session = driver.session();

  try {
    const result = await session.run(
      `
      MATCH (d:Developer {id: $developerId})
            -[:HAS_SKILL]->(s:Skill)
            <-[:REQUIRES]-
            (j:Job)

      WITH
        d,
        j,
        collect(DISTINCT s.name) AS matchingSkills

      MATCH (j)-[:REQUIRES]->(requiredSkill:Skill)

      OPTIONAL MATCH (d)-[:WORKED_ON]->(p:Project)
                     -[:BUILT_FOR]->(c:Company)
                     -[:POSTED]->(j)

      WITH
        j,
        matchingSkills,
        count(DISTINCT requiredSkill) AS totalRequiredSkills,
        collect(DISTINCT {
          project: p.name,
          company: c.name
        }) AS connections

      RETURN
        j.id AS id,
        j.title AS title,
        j.description AS description,
        j.location AS location,
        j.employmentType AS employmentType,
        matchingSkills,
        size(matchingSkills) AS matchingSkillCount,
        totalRequiredSkills,
        round(
          100.0 * size(matchingSkills) / totalRequiredSkills
        ) AS matchScore,
        connections

      ORDER BY matchScore DESC, j.title ASC
      `,
      {
        developerId,
      }
    );

    return result.records.map((record) => ({
    id: record.get("id"),
    title: record.get("title"),
    description: record.get("description"),
    location: record.get("location"),
    employmentType: record.get("employmentType"),

    matchingSkills: record.get("matchingSkills"),

    matchingSkillCount: toNumber(
        record.get("matchingSkillCount")
    ),

    totalRequiredSkills: toNumber(
        record.get("totalRequiredSkills")
    ),

    matchScore: toNumber(
        record.get("matchScore")
    ),

    connections: record.get("connections"),
    }));
  } finally {
    await session.close();
  }
}