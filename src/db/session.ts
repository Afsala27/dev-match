import { driver } from "./neo4j.js";

export async function executeQuery<T = unknown>(
  query: string,
  parameters: Record<string, unknown> = {}
) {
  const session = driver.session();

  try {
    const result = await session.run(query, parameters);

    return result.records as T[];
  } finally {
    await session.close();
  }
}