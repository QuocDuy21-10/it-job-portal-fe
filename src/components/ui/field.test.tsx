import { fireEvent, render, screen } from "@testing-library/react";
import { Combobox } from "@/components/combo-box";
import { DatePicker } from "@/components/date-picker";
import { MultiSelect } from "@/components/multi-select";
import { Input } from "./input";
import { SearchBar } from "./search-bar";
import { Select, SelectTrigger } from "./select";
import { Textarea } from "./textarea";

jest.mock("next-intl", () => ({ useLocale: () => "en" }));
jest.mock("@/hooks/use-i18n", () => ({
  useI18n: () => ({ t: (key: string) => key }),
}));

// A focus ring on top of the border reads as two borders.
const RING =
  /(?:^|\s)focus(?:-visible)?:ring(?:-offset)?(?:-[1-9]\d*)?(?=\s|$)/;

describe("field focus", () => {
  it.each([
    ["Input", <Input key="f" data-testid="field" />, "textbox"],
    ["Textarea", <Textarea key="f" />, "textbox"],
    [
      "SelectTrigger",
      <Select key="f">
        <SelectTrigger />
      </Select>,
      "combobox",
    ],
    [
      "Combobox",
      <Combobox key="f" options={[]} onChange={() => {}} />,
      "combobox",
    ],
    [
      "MultiSelect",
      <MultiSelect key="f" options={[]} value={[]} onChange={() => {}} />,
      "combobox",
    ],
    ["DatePicker", <DatePicker key="f" onChange={() => {}} />, "button"],
    [
      "SearchBar",
      <SearchBar key="f" value="" onSearch={() => {}} placeholder="Find" />,
      "searchbox",
    ],
  ])("%s draws one primary border and no ring", (_name, field, role) => {
    render(field);
    const { className } = screen.getByRole(role);

    expect(className).toContain("focus-visible:border-primary");
    expect(className).not.toMatch(RING);
  });

  it("highlights command options with the brand colour", () => {
    render(
      <Combobox
        options={[{ label: "One", value: "1" }]}
        value="1"
        onChange={() => {}}
      />
    );
    Element.prototype.scrollIntoView = jest.fn();
    global.ResizeObserver = class {
      observe() {}
      unobserve() {}
      disconnect() {}
    };
    fireEvent.click(screen.getByRole("combobox"));
    const { className } = screen.getByRole("option");

    expect(className).toContain("data-[selected=true]:bg-primary-subtle");
    expect(className).toContain("text-link");
    expect(className).not.toContain("bg-accent");
  });
});
