import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { PageHero } from "@/components/shared/page-hero";
import { Button } from "@/components/ui/button";
import { signOutSortingAdmin } from "@/lib/actions/sorting-admin-auth";
import { getSortingAdminSession } from "@/lib/sorting/admin-auth";

export const metadata: Metadata = {
  title: "Sorting Admin",
  robots: { index: false, follow: false },
};

export default async function SortingAdminPage() {
  const session = await getSortingAdminSession();
  if (!session) {
    redirect("/sorting/admin/login");
  }

  return (
    <>
      <PageHero
        eyebrow="House Sorting"
        title="Admin dashboard"
        description="Review submissions and ceremony controls land here next. You're signed in."
      />
      <section className="bg-background-warm pb-20 pt-4 sm:pb-28">
        <div className="container-page max-w-2xl space-y-6">
          <div className="rounded-3xl bg-card p-8 shadow-soft sm:p-10">
            <p className="text-sm font-medium uppercase tracking-wide text-medium-blue">
              Signed in
            </p>
            <p className="mt-2 text-lg text-dark-neutral">{session.email}</p>
            <p className="mt-4 text-muted leading-relaxed">
              Phase 4 foundation is live. The submission review table and
              finalize/reset tools arrive in the next phase.
            </p>
            <form action={signOutSortingAdmin} className="mt-8">
              <Button type="submit" variant="secondary">
                Sign out
              </Button>
            </form>
          </div>
        </div>
      </section>
    </>
  );
}
