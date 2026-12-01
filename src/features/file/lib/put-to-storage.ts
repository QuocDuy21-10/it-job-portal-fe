import { env } from "@/shared/config/env";
import type { UploadIntent } from "../redux/file.api";

/**
 * Sends the file straight to R2 with the presigned URL. Plain fetch on purpose: the axios
 * instance would attach the bearer token, which must never reach the storage host.
 */
export async function putToStorage(
  intent: UploadIntent,
  file: File
): Promise<void> {
  if (
    env.UPLOAD_ORIGIN &&
    new URL(intent.uploadUrl).origin !== env.UPLOAD_ORIGIN
  ) {
    throw new Error("Unexpected upload host");
  }
  const response = await fetch(intent.uploadUrl, {
    method: "PUT",
    body: file,
    headers: intent.headers,
    credentials: "omit",
    // Optional call: browsers without AbortSignal.timeout upload with no deadline.
    signal: AbortSignal.timeout?.(intent.expiresInSeconds * 1000),
  });
  if (!response.ok) {
    throw new Error(`Upload to storage failed (${response.status})`);
  }
}
