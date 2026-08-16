import { driver } from "../db/neo4j.js";

export async function getJobs() {
  const session = driver.session();

  try {
    const result = await session.run(`
      MATCH (c:Company)-[:POSTED]->(j:Job)
      OPTIONAL MATCH (j)-[:REQUIRES]->(s:Skill)

      RETURN
        j.id AS id,
        j.title AS title,
        j.description AS description,
        j.location AS location,
        j.employmentType AS employmentType,
        c.id AS companyId,
        c.name AS company,
        collect(DISTINCT s.name) AS requiredSkills

      ORDER BY j.title
    `);

    return result.records.map((record) => ({
      id: record.get("id"),
      title: record.get("title"),
      description: record.get("description"),
      location: record.get("location"),
      employmentType: record.get("employmentType"),
      companyId: record.get("companyId"),
      company: record.get("company"),
      requiredSkills: record.get("requiredSkills"),
    }));
  } finally {
    await session.close();
  }
}