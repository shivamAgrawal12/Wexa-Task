import neo4j, { Driver, Session } from "neo4j-driver";
import { config } from "./config";

let driver: Driver | null = null;

export function getDriver(): Driver {
  if (!driver) {
    driver = neo4j.driver(
      config.cognodb.uri,
      neo4j.auth.basic(config.cognodb.username, config.cognodb.password),
      {
        maxConnectionPoolSize: 20,
        connectionAcquisitionTimeout: 10_000,
      }
    );
  }
  return driver;
}

/** Verifies the driver can actually reach CognoDB. Used at boot and for a health route. **/
export async function verifyConnectivity(): Promise<{ ok: boolean; error?: string }> {
  try {
    await getDriver().verifyConnectivity();
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : String(err) };
  }
}

/** Runs a callback with a fresh session and guarantees it is closed afterwards. **/
export async function withSession<T>(
  work: (session: Session) => Promise<T>
): Promise<T> {
  const session = getDriver().session();
  try {
    return await work(session);
  } finally {
    await session.close();
  }
}

export async function closeDriver(): Promise<void> {
  if (driver) {
    await driver.close();
    driver = null;
  }
}
