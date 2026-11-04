import type { Metadata } from "next";
import { PageHero } from "@/components/shared/page-hero";
import { SortingQuiz } from "@/components/sorting/sorting-quiz";
import { sortingQuizContentV1 } from "@/lib/sorting/content/v1";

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

export default function SortingPage() {
  return (
    <>
      <PageHero
        eyebrow={sortingQuizContentV1.label}
        title="House Sorting"
        description="Twenty questions. One herd, four houses. Finish the quiz, then wait for the ceremony reveal."
      />

      <section className="bg-background-warm pb-20 pt-4 sm:pb-28 sm:pt-6">
        <div className="container-page max-w-2xl">
          <SortingQuiz />
        </div>
      </section>
    </>
  );
}
