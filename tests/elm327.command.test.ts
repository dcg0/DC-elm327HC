import { describe, expect, it } from "vitest";
import { normalizeEcuCommand } from "../lib/obd/command";

describe("normalizeEcuCommand", () => {
  it("trims surrounding spaces and preserves valid ELM327 commands", () => {
    expect(normalizeEcuCommand("  ATSP0  ")).toBe("ATSP0");
    expect(normalizeEcuCommand("ATSH 7E0")).toBe("ATSH 7E0");
  });

  it.each(["", "   ", "ATI\r04", "010C\n04", "ATI\t", "ATI\u001b"])(
    "rejects empty or non-printable command input: %j",
    (command) => {
      expect(() => normalizeEcuCommand(command)).toThrow();
    },
  );

  it("accepts commands at the documented limit and rejects longer input", () => {
    expect(normalizeEcuCommand("A".repeat(64))).toHaveLength(64);
    expect(() => normalizeEcuCommand("A".repeat(65))).toThrow(/64 caracteres/);
  });
});
