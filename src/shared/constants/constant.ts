import { env } from "@/shared/config/env";

export const API_BASE_URL = `${env.API_URL}/api/v1`;
/** Backend origin: socket.io and CV file links. Images use mediaUrl() instead. */
export const API_ORIGIN = env.API_URL;
