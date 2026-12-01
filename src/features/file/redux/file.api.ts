import { baseApi } from "@/lib/redux/api";
import { ApiResponse } from "@/shared/base/api-response.base";

/** Which image preset the backend applies to a company upload. */
export type ImagePurpose = "logo" | "cover";

export interface UploadIntent {
  uploadId: string;
  uploadUrl: string;
  headers: Record<string, string>;
  expiresInSeconds: number;
}

export interface UploadedFile {
  fileName: string;
  originalName: string;
  mimeType: string;
  size: number;
  folderType: string;
  url: string;
}

export const fileApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    createUploadIntent: builder.mutation<
      ApiResponse<UploadIntent>,
      {
        folderType: string;
        purpose?: ImagePurpose;
        contentType: string;
        size: number;
        originalName?: string;
      }
    >({
      query: (body) => ({
        url: "/files/upload-intents",
        method: "POST",
        data: body,
      }),
    }),
    completeUpload: builder.mutation<
      ApiResponse<UploadedFile>,
      { uploadId: string }
    >({
      query: ({ uploadId }) => ({
        url: `/files/upload-intents/${encodeURIComponent(uploadId)}/complete`,
        method: "POST",
      }),
    }),
    deleteFile: builder.mutation<
      ApiResponse<{ deleted: boolean }>,
      { fileName: string; folderType: string }
    >({
      query: ({ fileName, folderType }) => ({
        url: "/files/remove",
        method: "DELETE",
        data: { fileName, folderType },
      }),
    }),
  }),
});

export const {
  useCreateUploadIntentMutation,
  useCompleteUploadMutation,
  useDeleteFileMutation,
} = fileApi;
