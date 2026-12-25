// @vitest-environment jsdom
import "../support/dom";
import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ModuleExplorer } from "@/features/modules/components/ModuleExplorer";
import { FeatureBuilder } from "@/features/features/components/FeatureBuilder";
import { StackBuilderPreview } from "@/features/stack-builder/components/StackBuilderPreview";
import { useStackBuilderStore } from "@/features/stack-builder/store/stackBuilderStore";
import { Modal } from "@/shared/components/ui/Modal";

const store = () => useStackBuilderStore.getState();
const radio = (group: string, option: string) =>
  within(screen.getByRole("radiogroup", { name: group })).getByRole("radio", {
    name: option,
  });

beforeEach(() => store().applyPreset("fullstack-react"));

describe("stack builder", () => {
  const renderBuilder = () =>
    render(<StackBuilderPreview heading="h1" />, { wrapper: MemoryRouter });

  it("keeps every reachable stack valid", async () => {
    store().applyPreset("fullstack-angular");
    store().setFrontendState("None");
    expect(store().config.frontend.state).toBe("NgRx");

    store().setBackendOrm("Dapper");
    expect(store().config.backend.auth).toBe("None");
    store().setFrontendState("None");
    expect(store().config.frontend.state).toBe("None");

    store().setProjectType("backend");
    store().setBackendPresentation("MVC");
    store().setProjectType("fullstack");
    expect(store().config.backend.presentation).toBe("Controllers");
    expect(store().validation.isValid).toBe(true);
  });

  it("drops shadcn/ui when Bootstrap is chosen", () => {
    store().setFrontendUi("shadcn/ui");
    expect(store().validation.isValid).toBe(true);
    store().setFrontendStyling("Bootstrap");
    expect(store().config.frontend.ui).not.toBe("shadcn/ui");
    expect(store().validation.isValid).toBe(true);
  });

  it("moves through options with the arrow keys", async () => {
    const user = userEvent.setup();
    renderBuilder();
    radio("Framework", "React 19").focus();
    await user.keyboard("{ArrowRight}");
    expect(document.activeElement).toBe(radio("Framework", "Angular"));
    expect(store().config.frontend.framework).toBe("Angular");
  });

  it("explains unavailable options and does not select them", async () => {
    const user = userEvent.setup();
    renderBuilder();
    const mvc = screen.getByRole("radio", { name: "MVC" });
    expect(mvc.getAttribute("aria-disabled")).toBe("true");
    const reason = document.getElementById(mvc.getAttribute("aria-describedby")!.split(" ").at(-1)!);
    expect(reason?.textContent).toContain("Full Stack");
    await user.click(mvc);
    expect(store().config.backend.presentation).toBe("Controllers");
  });

  it("switches previews with the arrow keys", async () => {
    const user = userEvent.setup();
    renderBuilder();
    screen.getByRole("tab", { name: "Architecture" }).focus();
    await user.keyboard("{End}");
    expect(screen.getByRole("tab", { name: "CLI" }).getAttribute("aria-selected")).toBe("true");
    expect(screen.getByRole("tabpanel").textContent).toContain("npx flatron nexus-app");
  });
});

describe("module explorer", () => {
  it("shows requirements, packages and the database change", async () => {
    render(<ModuleExplorer />, { wrapper: MemoryRouter });
    const details = screen.getByRole("complementary", { name: "Authentication details" });
    expect(details.textContent).toContain("EF Core or EF Core + Dapper");
    expect(details.textContent).toContain("NgRx, when the frontend is Angular");
    expect(details.textContent).toContain("System.IdentityModel.Tokens.Jwt");
    expect(details.textContent).toContain("Changes the database schema");
  });

  it("gives the CLI's reason when a module does not fit the stack", async () => {
    store().applyPreset("backend-api");
    store().setBackendPresentation("MVC");
    render(<ModuleExplorer />, { wrapper: MemoryRouter });
    await userEvent.click(screen.getByRole("button", { name: /^Audit Trail/ }));
    const details = screen.getByRole("complementary", { name: "Audit Trail details" });
    expect(details.textContent).toContain('The current project uses "mvc"');
  });

  it("filters by text", async () => {
    render(<ModuleExplorer />, { wrapper: MemoryRouter });
    await userEvent.type(screen.getByRole("searchbox", { name: "Search modules" }), "tiptap");
    expect(screen.getByRole("status").textContent).toBe("1 modules shown");
  });
});

describe("feature builder", () => {
  it("copies exactly the command it shows", async () => {
    const user = userEvent.setup();
    const writeText = vi.spyOn(navigator.clipboard, "writeText");
    const { container } = render(<FeatureBuilder />, { wrapper: MemoryRouter });
    const shown = [...container.querySelectorAll("pre")].find((pre) =>
      pre.textContent?.includes("flatron create feature"),
    )!;
    await user.click(
      within(shown.closest<HTMLElement>(".code-surface")!).getByRole("button", { name: /copy/i }),
    );
    expect(writeText).toHaveBeenCalledWith(shown.textContent);
  });

  it("adds operations, labels and flags to the command", async () => {
    const user = userEvent.setup();
    const { container } = render(<FeatureBuilder />, { wrapper: MemoryRouter });
    const command = () =>
      [...container.querySelectorAll("pre")].map((pre) => pre.textContent).join("\n");
    await user.click(screen.getByRole("checkbox", { name: "Delete" }));
    expect(command()).toContain("--no-delete");
  });
});

describe("field editor", () => {
  it("ties a rejected name to its input and leaves the input alone for other errors", async () => {
    const user = userEvent.setup();
    render(<FeatureBuilder />, { wrapper: MemoryRouter });
    await user.click(screen.getAllByRole("button", { name: "Add Field" })[0]);
    const dialog = within(screen.getByRole("dialog"));
    const name = dialog.getByLabelText(/^Name/);

    await user.type(name, "1x{Enter}");
    expect(name.getAttribute("aria-invalid")).toBe("true");
    expect(name.getAttribute("aria-describedby")).toBe(dialog.getByRole("alert").id);

    await user.clear(name);
    await user.type(name, "Weight");
    await user.type(dialog.getByLabelText("Minimum length"), "9");
    await user.clear(dialog.getByLabelText("Maximum length"));
    await user.type(dialog.getByLabelText("Maximum length"), "2{Enter}");
    expect(dialog.getByRole("alert").textContent).toContain("min length cannot exceed max length");
    expect(name.getAttribute("aria-invalid")).toBe("false");
  });
});

describe("modal", () => {
  it("is labelled, focuses the marked control and closes on Escape", () => {
    const onClose = vi.fn();
    render(
      <Modal title="Edit field" onClose={onClose}>
        <button type="button">First</button>
        <input data-autofocus aria-label="Name" />
      </Modal>,
    );
    const dialog = screen.getByRole("dialog", { name: "Edit field" });
    expect(document.activeElement).toBe(screen.getByRole("textbox", { name: "Name" }));
    dialog.dispatchEvent(new Event("cancel", { cancelable: true }));
    expect(onClose).toHaveBeenCalledOnce();
  });
});

describe("feature builder public pages", () => {
  it("warns that visitors can read the data only when the project has authentication", async () => {
    const user = userEvent.setup();
    render(<FeatureBuilder />, { wrapper: MemoryRouter });
    const warning = () => screen.queryByText(/Visitors can read all fields/);

    expect(warning()).toBeNull();
    const surface = screen.getByRole("combobox", { name: /surface/i });
    for (const value of ["public", "both"]) {
      await user.selectOptions(surface, value);
      expect(warning()).not.toBeNull();
    }

    await user.click(screen.getByRole("radio", { name: /Frontend only/ }));
    expect(warning()).toBeNull();
    expect(screen.queryByText(/only if the backend of this feature/)).not.toBeNull();
    await user.click(screen.getByRole("radio", { name: /Backend only/ }));
    expect(warning()).not.toBeNull();
    expect((surface as HTMLSelectElement).disabled).toBe(false);
    await user.click(screen.getByRole("radio", { name: /Full stack/ }));
    expect(warning()).not.toBeNull();

    act(() => store().setBackendAuth("None"));
    expect(warning()).toBeNull();
  });
});
