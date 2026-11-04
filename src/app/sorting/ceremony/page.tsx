import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { SortingCeremony } from "@/components/sorting/sorting-ceremony";
import { Button } from "@/components/ui/button";
import { getSortingAdminSession } from "@/lib/sorting/admin-auth";
import { getCeremonyData } from "@/lib/sorting/admin-data";

export const metadata: Metadata = {
  title: "Sorting Ceremony",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function SortingCeremonyPage() {
  const session = await getSortingAdminSession();
  if (!session) {
    redirect("/sorting/admin/login?next=/sorting/ceremony");
  }

  const data = await getCeremonyData();

  if (!data) {
    return (
      <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#0c0b12] px-6 text-[#f4f3ef]">
        <div className="max-w-md text-center">
          <h1 className="text-3xl font-semibold">No open cycle</h1>
          <p className="mt-3 text-white/70">
            Create or open a sorting cycle, then return for the ceremony.
          </p>
          <Button asChild className="mt-8" variant="secondary">
            <Link href="/sorting/admin">Back to admin</Link>
          </Button>
        </div>
      </div>
    );
  }

  return <SortingCeremony data={data} />;
}
