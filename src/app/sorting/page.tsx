import type { Metadata } from "next";
import { PageHero } from "@/components/shared/page-hero";
import { SortingQuiz } from "@/components/sorting/sorting-quiz";
import { getActiveSortingQuiz } from "@/lib/sorting/active-cycle";

export const metadata: Metadata = {
  title: "House Sorting",
  description:
    "Complete the TEK house sorting quiz. Your house will be revealed at the live ceremony.",
  alternates: { canonical: "/sorting" },
  robots: {
    index: false,
    follow: false,
  },
};

export const dynamic = "force-dynamic";

export default async function SortingPage() {
  const { content, open, cycle } = await getActiveSortingQuiz();

  return (
    <>
      <PageHero
        eyebrow={cycle?.label ?? content.label}
        title="House Sorting"
        description="Twenty questions. One herd, four houses. Finish the quiz, then wait for the ceremony reveal."
      />

      <section className="bg-background-warm pb-20 pt-4 sm:pb-28 sm:pt-6">
        <div className="container-page max-w-2xl">
          {open ? (
            <SortingQuiz content={content} />
          ) : (
            <div className="rounded-3xl bg-card p-8 text-center shadow-soft sm:p-10">
              <h2 className="text-2xl font-semibold tracking-tight text-dark-neutral">
                Sorting is closed
              </h2>
              <p className="mx-auto mt-3 max-w-md text-muted leading-relaxed">
                There is no open sorting cycle right now. Check with e-board if
                you think this is a mistake.
              </p>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
