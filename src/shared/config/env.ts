import { z } from "zod";
import { DEV_API_URL, DEV_SITE_URL } from "./env-defaults";

// Skip zod's `Function("")` probe: the CSP has no 'unsafe-eval' in production.
z.config({ jitless: true });

const toUrl = (value: string): URL | null => {
  try {
    return new URL(value);
  } catch {
    return null;
  }
};

// Accepts only http(s) origins; normalizes to `url.origin` (no trailing slash).
const origin = (name: string) =>
  z
    .url(`${name} must be a valid URL`)
    .refine(
      (value) => /^https?:\/\//i.test(value),
      `${name} must start with http:// or https://`
    )
    .refine((value) => {
      const url = toUrl(value);
      return !!url && url.pathname === "/" && !url.search && !url.hash;
    }, `${name} must be an origin only (no path, query or hash), e.g. https://api.example.com`)
    .transform((value) => new URL(value).origin);

export type RawEnv = {
  NEXT_PUBLIC_API_URL?: string;
  NEXT_PUBLIC_SITE_URL?: string;
  NEXT_PUBLIC_GOOGLE_CLIENT_ID?: string;
  NEXT_PUBLIC_CONTACT_EMAIL?: string;
  NEXT_PUBLIC_MEDIA_URL?: string;
  NEXT_PUBLIC_UPLOAD_ORIGIN?: string;
};

const blankToUndefined = (value?: string) => value?.trim() || undefined;

const schema = z.object({
  NEXT_PUBLIC_API_URL: origin("NEXT_PUBLIC_API_URL"),
  NEXT_PUBLIC_SITE_URL: origin("NEXT_PUBLIC_SITE_URL"),
  NEXT_PUBLIC_GOOGLE_CLIENT_ID: z.string().optional(),
  NEXT_PUBLIC_CONTACT_EMAIL: z
    .email("NEXT_PUBLIC_CONTACT_EMAIL must be an email address")
    .optional(),
  NEXT_PUBLIC_MEDIA_URL: origin("NEXT_PUBLIC_MEDIA_URL").optional(),
  NEXT_PUBLIC_UPLOAD_ORIGIN: origin("NEXT_PUBLIC_UPLOAD_ORIGIN").optional(),
});

export function parseEnv(source: RawEnv, nodeEnv: string | undefined) {
  const isProduction = nodeEnv === "production";

  const result = schema.safeParse({
    NEXT_PUBLIC_API_URL:
      blankToUndefined(source.NEXT_PUBLIC_API_URL) ??
      (isProduction ? undefined : DEV_API_URL),
    NEXT_PUBLIC_SITE_URL:
      blankToUndefined(source.NEXT_PUBLIC_SITE_URL) ??
      (isProduction ? undefined : DEV_SITE_URL),
    NEXT_PUBLIC_GOOGLE_CLIENT_ID: blankToUndefined(
      source.NEXT_PUBLIC_GOOGLE_CLIENT_ID
    ),
    NEXT_PUBLIC_CONTACT_EMAIL: blankToUndefined(
      source.NEXT_PUBLIC_CONTACT_EMAIL
    ),
    NEXT_PUBLIC_MEDIA_URL: blankToUndefined(source.NEXT_PUBLIC_MEDIA_URL),
    NEXT_PUBLIC_UPLOAD_ORIGIN: blankToUndefined(
      source.NEXT_PUBLIC_UPLOAD_ORIGIN
    ),
  });

  if (!result.success) {
    throw new Error(
      `Invalid environment configuration:\n${z.prettifyError(result.error)}`
    );
  }

  if (isProduction && !result.data.NEXT_PUBLIC_UPLOAD_ORIGIN) {
    throw new Error(
      "Invalid environment configuration:\nNEXT_PUBLIC_UPLOAD_ORIGIN is required in production (the R2 uploads bucket origin the browser sends files to)"
    );
  }

  return {
    API_URL: result.data.NEXT_PUBLIC_API_URL,
    SITE_URL: result.data.NEXT_PUBLIC_SITE_URL,
    GOOGLE_CLIENT_ID: result.data.NEXT_PUBLIC_GOOGLE_CLIENT_ID,
    CONTACT_EMAIL: result.data.NEXT_PUBLIC_CONTACT_EMAIL,
    // Images live on R2 behind their own domain; unset means the API origin still serves /images.
    MEDIA_URL:
      result.data.NEXT_PUBLIC_MEDIA_URL ?? result.data.NEXT_PUBLIC_API_URL,
    UPLOAD_ORIGIN: result.data.NEXT_PUBLIC_UPLOAD_ORIGIN,
  };
}

// Each NEXT_PUBLIC_* must be referenced by its full name so Next.js inlines it into the client bundle.
export const env = parseEnv(
  {
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
    NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
    NEXT_PUBLIC_GOOGLE_CLIENT_ID: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID,
    NEXT_PUBLIC_CONTACT_EMAIL: process.env.NEXT_PUBLIC_CONTACT_EMAIL,
    NEXT_PUBLIC_MEDIA_URL: process.env.NEXT_PUBLIC_MEDIA_URL,
    NEXT_PUBLIC_UPLOAD_ORIGIN: process.env.NEXT_PUBLIC_UPLOAD_ORIGIN,
  },
  process.env.NODE_ENV
);
