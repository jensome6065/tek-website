import { describe, expect, it } from "vitest";

import {
  DEFAULT_QUIZ_VERSION_ID,
  getPublicQuizContent,
  isRegisteredQuizVersionId,
  listRegisteredQuizVersions,
} from "@/lib/sorting/content-catalog";
import { getAssembledQuizVersion } from "@/lib/sorting/quiz-registry";

describe("quiz version registry", () => {
  it("registers 2026-v2 as the only and default version", () => {
    expect(DEFAULT_QUIZ_VERSION_ID).toBe("2026-v2");
    expect(isRegisteredQuizVersionId("2026-v2")).toBe(true);
    expect(listRegisteredQuizVersions().map((version) => version.id)).toEqual([
      "2026-v2",
    ]);
    expect(getPublicQuizContent("2026-v2")?.questions).toHaveLength(15);
  });

  it("no longer serves the retired 2026-v1", () => {
    expect(isRegisteredQuizVersionId("2026-v1")).toBe(false);
    expect(getPublicQuizContent("2026-v1")).toBeNull();
    expect(getAssembledQuizVersion("2026-v1")).toBeNull();
  });

  it("assembles a scoring-complete quiz for registered versions only", () => {
    expect(getAssembledQuizVersion("2026-v2")?.id).toBe("2026-v2");
    expect(getAssembledQuizVersion("nope")).toBeNull();
  });
});
