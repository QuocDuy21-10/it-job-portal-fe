import { act, fireEvent, render, screen } from "@testing-library/react";
import { useSelector } from "react-redux";
import { JobApplyActions } from "./job-apply-actions";

const mockOpenModal = jest.fn();
const mockToggleSaveJob = jest.fn();
let isAuthenticated = false;
let isSaved = false;
let isHydrated = true;

jest.mock("react-redux", () => ({
  useSelector: jest.fn(),
  useDispatch: jest.fn(),
  useStore: jest.fn(),
}));

jest.mock("@/hooks/use-i18n", () => ({
  useI18n: () => ({
    t: (key: string) =>
      ({
        "jobDetailPage.actions.applyNow": "Apply now",
        "jobDetailPage.actions.saveJob": "Save job",
        "jobDetailPage.actions.saved": "Saved",
      })[key] ?? key,
  }),
}));

jest.mock("@/features/job/hooks/use-job-favorite", () => ({
  useJobFavorite: () => ({
    isSaved,
    toggleSaveJob: mockToggleSaveJob,
    isLoading: false,
    isHydrated,
  }),
}));

jest.mock("@/features/auth/redux/auth.slice", () => ({
  selectIsAuthenticated: jest.fn(),
}));

jest.mock("@/contexts/auth-modal-context", () => ({
  useAuthModal: () => ({ openModal: mockOpenModal }),
}));

jest.mock("@/components/modals/apply-modal", () => ({
  __esModule: true,
  default: ({ isOpen }: { isOpen: boolean }) => (
    <div data-testid="apply-modal">{isOpen ? "open" : "closed"}</div>
  ),
}));

const renderActions = (deadlineLabel: string | null = null) =>
  render(
    <JobApplyActions
      companyId="company-1"
      jobId="job-1"
      jobTitle="Frontend Engineer"
      deadlineLabel={deadlineLabel}
    />
  );

describe("JobApplyActions", () => {
  beforeEach(() => {
    isAuthenticated = false;
    isSaved = false;
    isHydrated = true;
    mockOpenModal.mockReset();
    mockToggleSaveJob.mockReset();
    (useSelector as unknown as jest.Mock).mockImplementation(
      () => isAuthenticated
    );
  });

  it("renders the actions twice: sidebar card and mobile bar", () => {
    const { container } = renderActions();

    expect(screen.getAllByRole("button", { name: "Apply now" })).toHaveLength(
      2
    );
    expect(container.querySelector(".job-apply-bar")).not.toBeNull();
  });

  it("asks guests to sign in, then opens the apply modal", () => {
    renderActions();

    fireEvent.click(screen.getAllByRole("button", { name: "Apply now" })[1]);

    expect(mockOpenModal).toHaveBeenCalledWith(
      "signin",
      expect.objectContaining({ onSuccess: expect.any(Function) })
    );
    act(() => {
      (mockOpenModal.mock.calls[0][1] as { onSuccess: () => void }).onSuccess();
    });
    expect(screen.getByTestId("apply-modal")).toHaveTextContent("open");
  });

  it("opens the apply modal at once for signed-in users", () => {
    isAuthenticated = true;
    renderActions();

    fireEvent.click(screen.getAllByRole("button", { name: "Apply now" })[0]);

    expect(mockOpenModal).not.toHaveBeenCalled();
    expect(screen.getByTestId("apply-modal")).toHaveTextContent("open");
  });

  it("disables saving until favorites are hydrated", () => {
    isHydrated = false;
    renderActions();

    for (const button of screen.getAllByRole("button", { name: "Save job" })) {
      expect(button).toBeDisabled();
    }
  });

  it("marks a saved job as pressed and shows the deadline", () => {
    isSaved = true;
    renderActions("Hạn nộp: 05/12/2026 · còn 6 ngày");

    for (const button of screen.getAllByRole("button", { name: "Saved" })) {
      expect(button).toHaveAttribute("aria-pressed", "true");
    }
    expect(
      screen.getByText("Hạn nộp: 05/12/2026 · còn 6 ngày")
    ).toBeInTheDocument();
  });
});
