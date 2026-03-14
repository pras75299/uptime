function getAuthorizedParties() {
  const configured = process.env.CLERK_AUTHORIZED_PARTIES;

  if (!configured) {
    return ["http://localhost:3000"];
  }

  return configured
    .split(",")
    .map((party) => party.trim())
    .filter(Boolean);
}

export const CLERK_SECRET_KEY = process.env.CLERK_SECRET_KEY;
export const CLERK_JWT_KEY = process.env.CLERK_JWT_KEY;
export const CLERK_AUTHORIZED_PARTIES = getAuthorizedParties();

export function hasClerkVerificationConfig() {
  return Boolean(CLERK_SECRET_KEY || CLERK_JWT_KEY);
}
