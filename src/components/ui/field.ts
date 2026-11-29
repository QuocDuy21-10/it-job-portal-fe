// Fields mark focus with one primary border; a ring on top reads as two borders (DESIGN.md).
// "!" keeps an invalid field red while focused or open.
export const fieldFocus =
  "focus-visible:border-primary focus-visible:outline-none data-[state=open]:border-primary aria-[invalid=true]:!border-error";
