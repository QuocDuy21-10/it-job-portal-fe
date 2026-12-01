import { useState } from "react";
import { toast } from "sonner";
import {
  ImagePurpose,
  UploadedFile,
  useCompleteUploadMutation,
  useCreateUploadIntentMutation,
  useDeleteFileMutation,
} from "@/features/file/redux/file.api";
import { putToStorage } from "@/features/file/lib/put-to-storage";
import { useI18n } from "@/hooks/use-i18n";

export function useFileOperations() {
  const { t } = useI18n();
  const [createIntent] = useCreateUploadIntentMutation();
  const [completeUpload] = useCompleteUploadMutation();
  const [deleteFile] = useDeleteFileMutation();
  const [isUploading, setIsUploading] = useState(false);

  /** Intent, PUT to storage, completion. No toasts; throws on failure. */
  const uploadImage = async (
    file: File,
    folderType: string,
    purpose?: ImagePurpose
  ): Promise<UploadedFile> => {
    setIsUploading(true);
    try {
      const intent = await createIntent({
        folderType,
        purpose,
        contentType: file.type,
        size: file.size,
        originalName: file.name,
      }).unwrap();
      if (!intent.data) {
        throw new Error(intent.message || "Upload intent response is empty");
      }
      await putToStorage(intent.data, file);
      const done = await completeUpload({
        uploadId: intent.data.uploadId,
      }).unwrap();
      if (!done.data?.fileName) {
        throw new Error(done.message || "Upload response missing file name");
      }
      return done.data;
    } finally {
      setIsUploading(false);
    }
  };

  const handleUpload = async (
    file: File,
    folderType: string,
    purpose?: ImagePurpose
  ) => {
    try {
      const uploaded = await uploadImage(file, folderType, purpose);
      toast.success(t("fileUpload.toasts.success"));
      return uploaded.fileName;
    } catch (error: any) {
      console.error("Upload file error:", error);
      const errorMessage = error?.data?.message || t("fileUpload.toasts.error");
      toast.error(errorMessage);
      return null;
    }
  };

  const handleDelete = (fileName: string, folderType: string): void => {
    if (!fileName) return;
    deleteFile({ fileName, folderType }).catch((error) => {
      console.error("Delete file error:", error);
    });
  };

  return {
    isUploading,
    isMutating: isUploading,
    uploadImage,
    handleUpload,
    handleDelete,
  };
}
