import { describe, expect, it } from "vitest";

import {
  DEFAULT_QUIZ_VERSION_ID,
  getPublicQuizContent,
  isRegisteredQuizVersionId,
  listRegisteredQuizVersions,
} from "@/lib/sorting/content-catalog";
import { getAssembledQuizVersion } from "@/lib/sorting/quiz-registry";

describe("quiz version registry", () => {
  it("registers 2026-v2 as the default and keeps 2026-v1 available", () => {
    expect(DEFAULT_QUIZ_VERSION_ID).toBe("2026-v2");
    expect(isRegisteredQuizVersionId("2026-v1")).toBe(true);
    expect(isRegisteredQuizVersionId("2026-v2")).toBe(true);
    expect(isRegisteredQuizVersionId("2099-v1")).toBe(false);

    const content = getPublicQuizContent("2026-v1");
    expect(content?.id).toBe("2026-v1");
    expect(content?.questions).toHaveLength(20);

    const versions = listRegisteredQuizVersions();
    expect(versions.map((version) => version.id)).toEqual(
      expect.arrayContaining(["2026-v1", "2026-v2"])
    );
    expect(getPublicQuizContent("2026-v2")?.questions).toHaveLength(15);
  });

  it("assembles a scoring-complete quiz for registered versions only", () => {
    const quiz = getAssembledQuizVersion("2026-v1");
    expect(quiz?.id).toBe("2026-v1");
    expect(getAssembledQuizVersion("2026-v2")?.id).toBe("2026-v2");
    expect(getAssembledQuizVersion("nope")).toBeNull();
  });
});
