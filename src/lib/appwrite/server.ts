import { Client, Account, Users, Databases } from "node-appwrite";

function getRequiredEnv(name: string): string {
  const value = process.env[name]?.trim();

  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }

  return value;
}

function getServerKey(): string {
  const rawValue = process.env.APPWRITE_SERVER_KEY;
  const normalized = rawValue?.replace(/["'\s;]/g, "") ?? "";

  if (!normalized) {
    throw new Error(
      "Missing Appwrite server key. Check APPWRITE_SERVER_KEY in .env.local."
    );
  }

  return normalized;
}

const ENDPOINT = getRequiredEnv("NEXT_PUBLIC_APPWRITE_ENDPOINT");
const PROJECT_ID = getRequiredEnv("NEXT_PUBLIC_APPWRITE_PROJECT_ID");

export function createAdminClient() {
  const client = new Client()
    .setEndpoint(ENDPOINT)
    .setProject(PROJECT_ID)
    .setKey(getServerKey());

  return {
    users: new Users(client),
    databases: new Databases(client),
  };
}

export function createSessionClient(jwt: string) {
  const client = new Client()
    .setEndpoint(ENDPOINT)
    .setProject(PROJECT_ID)
    .setJWT(jwt);

  return {
    account: new Account(client),
    databases: new Databases(client),
  };
}
