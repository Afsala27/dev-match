import dotenv from "dotenv";
import neo4j from "neo4j-driver";

import {
  skills,
  developers,
  companies,
  projects,
  jobs,
} from "./seedData.js";

dotenv.config();

const uri = process.env.COGNODB_URI;
const username = process.env.COGNODB_USERNAME;
const password = process.env.COGNODB_PASSWORD;

if (!uri || !username || !password) {
  throw new Error("CognoDB environment variables are missing");
}

const driver = neo4j.driver(
  uri,
  neo4j.auth.basic(username, password)
);

async function seed() {
  const session = driver.session();

  try {
    console.log("Clearing existing graph...");

    await session.run(`
      MATCH (n)
      DETACH DELETE n
    `);

    // --------------------------------------------------
    // Skills
    // --------------------------------------------------

    console.log("Creating skills...");

    for (const skill of skills) {
      await session.run(
        `
        CREATE (s:Skill {
          id: $id,
          name: $name,
          category: $category
        })
        `,
        skill
      );
    }

    // --------------------------------------------------
    // Developers
    // --------------------------------------------------

    console.log("Creating developers...");

    for (const developer of developers) {
      await session.run(
        `
        CREATE (d:Developer {
          id: $id,
          name: $name,
          email: $email,
          experienceYears: $experienceYears
        })
        `,
        {
          id: developer.id,
          name: developer.name,
          email: developer.email,
          experienceYears: developer.experienceYears,
        }
      );
    }

    // --------------------------------------------------
    // Developer -> Skill
    // --------------------------------------------------

    console.log("Creating developer skill relationships...");

    for (const developer of developers) {
      for (const skillId of developer.skills) {
        await session.run(
          `
          MATCH (d:Developer {id: $developerId})
          MATCH (s:Skill {id: $skillId})

          CREATE (d)-[:HAS_SKILL]->(s)
          `,
          {
            developerId: developer.id,
            skillId,
          }
        );
      }
    }

    // --------------------------------------------------
    // Companies
    // --------------------------------------------------

    console.log("Creating companies...");

    for (const company of companies) {
      await session.run(
        `
        CREATE (c:Company {
          id: $id,
          name: $name,
          industry: $industry,
          location: $location
        })
        `,
        company
      );
    }

    // --------------------------------------------------
    // Projects
    // --------------------------------------------------

    console.log("Creating projects...");

    for (const project of projects) {
      await session.run(
        `
        MATCH (d:Developer {id: $developerId})
        MATCH (c:Company {id: $companyId})

        CREATE (p:Project {
          id: $id,
          name: $name,
          description: $description
        })

        CREATE (d)-[:WORKED_ON]->(p)
        CREATE (p)-[:BUILT_FOR]->(c)
        `,
        {
          id: project.id,
          name: project.name,
          description: project.description,
          developerId: project.developerId,
          companyId: project.companyId,
        }
      );

      for (const skillId of project.skills) {
        await session.run(
          `
          MATCH (p:Project {id: $projectId})
          MATCH (s:Skill {id: $skillId})

          CREATE (p)-[:USES_SKILL]->(s)
          `,
          {
            projectId: project.id,
            skillId,
          }
        );
      }
    }

    // --------------------------------------------------
    // Jobs
    // --------------------------------------------------

    console.log("Creating jobs...");

    for (const job of jobs) {
      await session.run(
        `
        MATCH (c:Company {id: $companyId})

        CREATE (j:Job {
          id: $id,
          title: $title,
          description: $description,
          location: $location,
          employmentType: $employmentType
        })

        CREATE (c)-[:POSTED]->(j)
        `,
        {
          id: job.id,
          title: job.title,
          description: job.description,
          location: job.location,
          employmentType: job.employmentType,
          companyId: job.companyId,
        }
      );

      for (const skillId of job.skills) {
        await session.run(
          `
          MATCH (j:Job {id: $jobId})
          MATCH (s:Skill {id: $skillId})

          CREATE (j)-[:REQUIRES]->(s)
          `,
          {
            jobId: job.id,
            skillId,
          }
        );
      }
    }

    console.log("\nSeed completed successfully.");
    console.log(`Skills: ${skills.length}`);
    console.log(`Developers: ${developers.length}`);
    console.log(`Companies: ${companies.length}`);
    console.log(`Projects: ${projects.length}`);
    console.log(`Jobs: ${jobs.length}`);
  } catch (error) {
    console.error("Seed failed:", error);
    throw error;
  } finally {
    await session.close();
    await driver.close();
  }
}

seed()
  .then(() => {
    process.exit(0);
  })
  .catch(() => {
    process.exit(1);
  });