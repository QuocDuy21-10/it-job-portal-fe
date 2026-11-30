import { act, renderHook } from "@testing-library/react";
import { toast } from "sonner";
import { useFileOperations } from "./use-file";
import { putToStorage } from "@/features/file/lib/put-to-storage";

const mockCreateIntent = jest.fn();
const mockComplete = jest.fn();

jest.mock("sonner", () => ({
  toast: { success: jest.fn(), error: jest.fn() },
}));
jest.mock("@/hooks/use-i18n", () => ({
  useI18n: () => ({ t: (key: string) => key }),
}));
jest.mock("@/features/file/lib/put-to-storage", () => ({
  putToStorage: jest.fn(),
}));
jest.mock("@/features/file/redux/file.api", () => ({
  useCreateUploadIntentMutation: () => [
    (arg: unknown) => ({ unwrap: () => mockCreateIntent(arg) }),
  ],
  useCompleteUploadMutation: () => [
    (arg: unknown) => ({ unwrap: () => mockComplete(arg) }),
  ],
  useDeleteFileMutation: () => [jest.fn()],
}));

const mockPut = putToStorage as jest.Mock;
const file = new File([new Uint8Array([1, 2, 3])], "logo.png", {
  type: "image/png",
});
const intent = {
  uploadId: "id-1",
  uploadUrl: "https://r2.example/x",
  headers: { "Content-Type": "image/png" },
  expiresInSeconds: 300,
};

const upload = async (purpose?: "cover") => {
  const { result } = renderHook(() => useFileOperations());
  let name: string | null = "untouched";
  await act(async () => {
    name = await result.current.handleUpload(file, "company", purpose);
  });
  return { name, result };
};

describe("useFileOperations", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.spyOn(console, "error").mockImplementation(() => {});
    mockCreateIntent.mockResolvedValue({ data: intent });
    mockPut.mockResolvedValue(undefined);
    mockComplete.mockResolvedValue({ data: { fileName: "abc.webp" } });
  });

  afterEach(() => jest.restoreAllMocks());

  it("runs intent, PUT and complete, then returns the stored file name", async () => {
    const { name, result } = await upload("cover");

    expect(mockCreateIntent).toHaveBeenCalledWith({
      folderType: "company",
      purpose: "cover",
      contentType: "image/png",
      size: 3,
      originalName: "logo.png",
    });
    expect(mockPut).toHaveBeenCalledWith(intent, file);
    expect(mockComplete).toHaveBeenCalledWith({ uploadId: "id-1" });
    expect(name).toBe("abc.webp");
    expect(toast.success).toHaveBeenCalled();
    expect(result.current.isUploading).toBe(false);
  });

  it("shows the backend message and returns null when completion fails", async () => {
    mockComplete.mockRejectedValue({ data: { message: "Bad file" } });

    const { name, result } = await upload();

    expect(name).toBeNull();
    expect(toast.error).toHaveBeenCalledWith("Bad file");
    expect(result.current.isUploading).toBe(false);
  });

  it("does not complete an upload whose PUT failed", async () => {
    mockPut.mockRejectedValue(new Error("Upload to storage failed (403)"));

    const { name } = await upload();

    expect(name).toBeNull();
    expect(mockComplete).not.toHaveBeenCalled();
    expect(toast.error).toHaveBeenCalledWith("fileUpload.toasts.error");
  });
});
