// Server-only: next.config.ts and the middleware. Never import it from client code, so the
// secret never reaches the browser bundle. Relative import: next.config.ts has no "@/" alias.
import { ADMIN_LOGIN_PATH_PATTERN } from "../constants/admin-login";

const FORMAT_HINT =
  'one path segment of 16-64 lowercase letters, digits or dashes with at least one digit, e.g. the output of: echo "/$(openssl rand -hex 12)"';

/** Build-time check: required in production, optional in development and tests. */
export function parseAdminLoginPath(
  value: string | undefined,
  nodeEnv: string | undefined
): string | undefined {
  const path = value?.trim() || undefined;

  if (!path) {
    if (nodeEnv === "production") {
      throw new Error(
        `Invalid environment configuration:\nADMIN_LOGIN_PATH is required in production (${FORMAT_HINT})`
      );
    }
    return undefined;
  }

  if (!ADMIN_LOGIN_PATH_PATTERN.test(path)) {
    throw new Error(
      `Invalid environment configuration:\nADMIN_LOGIN_PATH must be ${FORMAT_HINT}`
    );
  }

  return path;
}

/** Request-time read for the middleware: the build already validated the value, so a bad one counts as unset. */
export function readAdminLoginPath(): string | undefined {
  const path = process.env.ADMIN_LOGIN_PATH?.trim();

  return path && ADMIN_LOGIN_PATH_PATTERN.test(path) ? path : undefined;
}
