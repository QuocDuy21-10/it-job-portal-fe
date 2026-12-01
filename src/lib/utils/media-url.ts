import { env } from "@/shared/config/env";

export type MediaFolder = "avatar" | "company" | "banner";

/** Public URL of an uploaded image; mirrors the backend key `images/{folder}/{file}`. */
export const mediaUrl = (folder: MediaFolder, fileName: string): string =>
  `${env.MEDIA_URL}/images/${folder}/${encodeURIComponent(fileName)}`;
