import { describe, expect, it } from "vitest";
import { CommandIndex, activeCommand, fuzzyMatch, reducePaletteNav } from "../src/commandSearch";

const commands = [
  { id: "open", title: "Open file", group: "File" },
  { id: "close", title: "Close file", group: "File" },
  { id: "theme", title: "Toggle theme", group: "View", keywords: ["dark"] },
];

describe("command search", () => {
  it("matches with spans", () => {
    const match = fuzzyMatch("of", "open file");
    expect(match.score).toBeGreaterThan(0);
    expect(match.spans.length).toBe(2);
    expect(fuzzyMatch("zzz", "open file").score).toBe(-1);
  });
  it("searches keywords and navigates", () => {
    const index = new CommandIndex(commands);
    expect(index.search("dark")[0]?.command.id).toBe("theme");
    let state = { activeIndex: 0, query: "" };
    state = reducePaletteNav(state, "ArrowDown", 3);
    expect(state.activeIndex).toBe(1);
    state = reducePaletteNav(state, "End", 3);
    expect(activeCommand(index.search(""), state)?.id).toBe("theme");
  });
});
