import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminDashboard } from "@/components/sorting/admin-dashboard";
import { PageHero } from "@/components/shared/page-hero";
import { Button } from "@/components/ui/button";
import { signOutSortingAdmin } from "@/lib/actions/sorting-admin-auth";
import { getSortingAdminSession } from "@/lib/sorting/admin-auth";
import { getAdminDashboardData } from "@/lib/sorting/admin-data";

export const metadata: Metadata = {
  title: "Sorting Admin",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function SortingAdminPage() {
  const session = await getSortingAdminSession();
  if (!session) {
    redirect("/sorting/admin/login");
  }

  const data = await getAdminDashboardData();

  return (
    <>
      <PageHero
        eyebrow="House Sorting"
        title="Admin dashboard"
        description="Review submissions, resolve ties, finalize houses, and control whether the quiz is open."
      />
      <section className="bg-background-warm pb-20 pt-4 sm:pb-28">
        <div className="container-page max-w-6xl space-y-6">
          <div className="flex flex-col gap-3 rounded-3xl bg-card px-6 py-4 shadow-soft sm:flex-row sm:items-center sm:justify-between sm:px-8">
            <p className="text-sm text-muted">
              Signed in as{" "}
              <span className="font-medium text-dark-neutral">
                {session.email}
              </span>
            </p>
            <form action={signOutSortingAdmin}>
              <Button type="submit" variant="secondary" size="sm">
                Sign out
              </Button>
            </form>
          </div>

          <AdminDashboard data={data} />
        </div>
      </section>
    </>
  );
}
