import type { Metadata } from "next";
import Link from "next/link";
import { DinoSprite } from "@/components/shared/dino-sprite";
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
  const { content, open, unsupportedVersion } = await getActiveSortingQuiz();

  if (open) {
    return <SortingQuiz content={content} />;
  }

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black px-6 text-white">
      <Link
        href="/"
        className="absolute left-5 top-5 rounded-full px-3 py-1.5 text-sm text-white/50 transition-colors hover:text-white sm:left-8 sm:top-6"
      >
        ← tek
      </Link>
      <div className="max-w-md text-center">
        <DinoSprite size={44} tone="inherit" className="mx-auto !bg-white" />
        <h1 className="mt-6 text-3xl font-semibold tracking-tight">
          {unsupportedVersion
            ? "sorting isn't set up yet"
            : "sorting is closed"}
        </h1>
        <p className="mt-3 leading-relaxed text-white/60">
          {unsupportedVersion
            ? "hang tight. e-board needs to open a new sorting cycle before you can start."
            : "there's no open sorting right now. check with e-board if you think this is a mistake."}
        </p>
      </div>
    </div>
  );
}
