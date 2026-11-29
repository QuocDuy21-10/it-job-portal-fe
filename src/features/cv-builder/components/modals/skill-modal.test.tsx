import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import SkillModal from "./skill-modal";

jest.mock("@/hooks/use-i18n", () => ({
  useI18n: () => ({ t: (key: string) => key }),
}));

describe("SkillModal level select", () => {
  const onSubmit = jest.fn();

  beforeAll(() => {
    Element.prototype.scrollIntoView = jest.fn();
    Element.prototype.hasPointerCapture = jest.fn(() => false);
  });
  beforeEach(() => onSubmit.mockClear());

  const open = () =>
    render(
      <SkillModal
        isOpen
        mode="edit"
        initialData={{ name: "React", level: "Expert" }}
        onClose={() => {}}
        onSubmit={onSubmit}
      />
    );
  const save = () =>
    fireEvent.click(screen.getByText("cv.skills.updateButton"));
  const trigger = () =>
    screen.getByRole("combobox", { name: "cv.skills.levelLabel" });

  it("keeps the saved level", async () => {
    open();
    expect(trigger()).toHaveTextContent("Expert");
    save();

    await waitFor(() =>
      expect(onSubmit).toHaveBeenCalledWith({ name: "React", level: "Expert" })
    );
  });

  it("submits the level picked from the shared select", async () => {
    open();
    fireEvent.keyDown(trigger(), { key: "Enter" });
    fireEvent.keyDown(screen.getByRole("option", { name: "Advanced" }), {
      key: "Enter",
    });
    save();

    await waitFor(() =>
      expect(onSubmit).toHaveBeenCalledWith({
        name: "React",
        level: "Advanced",
      })
    );
  });
});
