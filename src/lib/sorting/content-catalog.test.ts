import { describe, expect, it } from "vitest";

import {
  DEFAULT_QUIZ_VERSION_ID,
  getPublicQuizContent,
  isRegisteredQuizVersionId,
  listRegisteredQuizVersions,
} from "@/lib/sorting/content-catalog";
import { getAssembledQuizVersion } from "@/lib/sorting/quiz-registry";

describe("quiz version registry", () => {
  it("registers 2026-v1 as the default public content", () => {
    expect(DEFAULT_QUIZ_VERSION_ID).toBe("2026-v1");
    expect(isRegisteredQuizVersionId("2026-v1")).toBe(true);
    expect(isRegisteredQuizVersionId("2099-v1")).toBe(false);

    const content = getPublicQuizContent("2026-v1");
    expect(content?.id).toBe("2026-v1");
    expect(content?.questions).toHaveLength(20);

    const versions = listRegisteredQuizVersions();
    expect(versions.some((version) => version.id === "2026-v1")).toBe(true);
  });

  it("assembles a scoring-complete quiz for registered versions only", () => {
    const quiz = getAssembledQuizVersion("2026-v1");
    expect(quiz?.id).toBe("2026-v1");
    expect(getAssembledQuizVersion("nope")).toBeNull();
  });
});
