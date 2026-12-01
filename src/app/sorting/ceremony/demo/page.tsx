import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SortingCeremony } from "@/components/sorting/sorting-ceremony";
import type { CeremonyData } from "@/lib/sorting/admin-data";
import type { HouseId } from "@/lib/sorting/types";

export const metadata: Metadata = {
  title: "Sorting Ceremony (demo)",
  robots: { index: false, follow: false },
};

/** Made-up members so the ceremony can be rehearsed without a database. */
const DEMO_MEMBERS: [string, HouseId][] = [
  ["Avery Chen", "analysts"],
  ["Bianca Ortiz", "diplomats"],
  ["Caleb Nguyen", "sentinels"],
  ["Dani Patel", "explorers"],
  ["Eli Rosen", "diplomats"],
  ["Farah Ali", "analysts"],
  ["Gio Romano", "explorers"],
  ["Hana Kim", "sentinels"],
  ["Isaac Brown", "explorers"],
  ["Jules Martin", "diplomats"],
  ["Kai Okafor", "analysts"],
  ["Lena Park", "sentinels"],
];

/**
 * Local-only rehearsal of /sorting/ceremony with fake members. Reveals are
 * not saved. In production the middleware returns a 404 before this runs;
 * notFound() here is a second guard.
 */
export default function SortingCeremonyDemoPage() {
  if (process.env.NODE_ENV === "production") notFound();

  const data: CeremonyData = {
    cycle: {
      id: "demo",
      label: "Demo Sorting",
      status: "closed",
      quizVersionId: "2026-v2",
      openedAt: null,
      closedAt: null,
      revealedAt: null,
    },
    members: DEMO_MEMBERS.map(([name, house], index) => ({
      assignmentId: `demo-${index}`,
      submissionId: `demo-${index}`,
      name,
      house,
      revealedAt: null,
    })),
    unresolvedTieCount: 0,
  };

  return <SortingCeremony data={data} demo />;
}
