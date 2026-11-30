import { act, renderHook } from "@testing-library/react";
import { useCV } from "@/features/cv-builder/hooks/use-cv";
import {
  useLazyGetMyCVProfileQuery,
  useUpsertCVProfileMutation,
} from "@/features/cv-builder/redux/cv-profile.api";
import { UpsertCVProfileRequest } from "@/features/cv-builder/schemas/cv-profile.schema";

const mockUploadImage = jest.fn();

jest.mock("@/hooks/use-file", () => ({
  useFileOperations: () => ({
    uploadImage: mockUploadImage,
    isUploading: false,
  }),
}));

jest.mock("@/features/cv-builder/redux/cv-profile.api", () => ({
  useLazyGetMyCVProfileQuery: jest.fn(),
  useUpsertCVProfileMutation: jest.fn(),
}));

const mockUseLazyGetMyCVProfileQuery = useLazyGetMyCVProfileQuery as jest.Mock;
const mockUseUpsertCVProfileMutation = useUpsertCVProfileMutation as jest.Mock;

const draftProfile = {
  isDraft: true,
  userId: "user-1",
  personalInfo: {
    fullName: "Nguyen Van A",
    title: "",
    avatar: "https://example.com/avatar.jpg",
    phone: "",
    email: "user@example.com",
    birthday: "",
    gender: "",
    address: "",
    personalLink: "",
    bio: "",
  },
  education: [],
  experience: [],
  skills: [],
  languages: [],
  projects: [],
  certificates: [],
  awards: [],
  isActive: true,
};

describe("useCV", () => {
  const triggerGetMyCVProfile = jest.fn();
  const upsert = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();

    mockUseLazyGetMyCVProfileQuery.mockReturnValue([
      triggerGetMyCVProfile,
      {
        data: undefined,
        isLoading: false,
        isFetching: false,
      },
    ]);

    mockUseUpsertCVProfileMutation.mockReturnValue([
      upsert,
      { isLoading: false },
    ]);
  });

  it("returns draft CV profile data from /cv-profiles/me", async () => {
    triggerGetMyCVProfile.mockReturnValue({
      unwrap: jest.fn().mockResolvedValue({
        data: draftProfile,
      }),
    });

    const { result } = renderHook(() => useCV());

    await expect(result.current.fetchMyCVProfile()).resolves.toEqual(
      draftProfile
    );
    expect(triggerGetMyCVProfile).toHaveBeenCalledWith(undefined, false);
    expect(triggerGetMyCVProfile).toHaveBeenCalledTimes(1);
    expect(result.current.error).toBeNull();
  });

  it("sets an error when /cv-profiles/me fetch fails", async () => {
    triggerGetMyCVProfile.mockReturnValue({
      unwrap: jest.fn().mockRejectedValue({
        data: {
          message: "Unable to load CV",
        },
      }),
    });

    const { result } = renderHook(() => useCV());

    await act(async () => {
      await expect(result.current.fetchMyCVProfile()).resolves.toBeNull();
    });

    expect(result.current.error).toBe("Unable to load CV");
  });

  it("uploads the new avatar first and saves its URL in the CV", async () => {
    const request: UpsertCVProfileRequest = {
      personalInfo: {
        fullName: "Nguyen Van A",
        phone: "0123456789",
        email: "user@example.com",
        gender: "male",
      },
      education: [],
      experience: [],
      skills: [],
      languages: [],
      projects: [],
      certificates: [],
      awards: [],
    };
    const avatar = new File(["avatar"], "avatar.png", { type: "image/png" });
    const url = "https://media.example.com/images/avatar/new.jpg";
    mockUploadImage.mockResolvedValue({ url });

    upsert.mockReturnValue({
      unwrap: jest.fn().mockResolvedValue({
        data: {
          ...draftProfile,
          _id: "cv-1",
          isDraft: undefined,
          personalInfo: request.personalInfo,
        },
      }),
    });

    const { result } = renderHook(() => useCV());

    await expect(
      result.current.upsertCV(request, avatar)
    ).resolves.toMatchObject({
      _id: "cv-1",
    });
    expect(mockUploadImage).toHaveBeenCalledWith(avatar, "avatar");
    expect(upsert).toHaveBeenCalledWith({
      data: {
        ...request,
        personalInfo: { ...request.personalInfo, avatar: url },
      },
    });
  });

  it("does not save the CV when the avatar upload fails", async () => {
    mockUploadImage.mockRejectedValue({ data: { message: "Bad avatar" } });
    const { result } = renderHook(() => useCV());
    let saved: unknown = "untouched";

    await act(async () => {
      saved = await result.current.upsertCV(
        { personalInfo: {} } as UpsertCVProfileRequest,
        new File(["avatar"], "avatar.png", { type: "image/png" })
      );
    });

    expect(saved).toBeNull();
    expect(upsert).not.toHaveBeenCalled();
    expect(result.current.error).toBe("Bad avatar");
  });
});
