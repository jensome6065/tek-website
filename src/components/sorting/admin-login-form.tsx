"use client";

import { useActionState } from "react";
import {
  requestSortingAdminMagicLink,
  type MagicLinkState,
} from "@/lib/actions/sorting-admin-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { DinoSprite } from "@/components/shared/dino-sprite";

const initialState: MagicLinkState = {
  success: false,
  message: "",
};

export function AdminLoginForm({
  nextPath = "/sorting/admin",
}: {
  nextPath?: string;
}) {
  const [state, formAction, pending] = useActionState(
    requestSortingAdminMagicLink,
    initialState
  );

  if (state.success) {
    return (
      <div
        className="rounded-3xl bg-card p-8 text-center shadow-soft sm:p-10"
        role="status"
        aria-live="polite"
      >
        <DinoSprite size={48} tone="brand" />
        <h2 className="mt-5 text-2xl font-semibold tracking-tight text-dark-neutral">
          Link sent
        </h2>
        <p className="mx-auto mt-3 max-w-sm text-muted leading-relaxed">
          {state.message}
        </p>
      </div>
    );
  }

  return (
    <form
      action={formAction}
      className="rounded-3xl bg-card p-8 shadow-soft sm:p-10"
      noValidate
    >
      <h2 className="text-2xl font-semibold tracking-tight text-dark-neutral">
        E-board sign in
      </h2>
      <p className="mt-2 text-muted leading-relaxed">
        Use your allowlisted email. We&apos;ll send a one-time magic link.
      </p>

      <input type="hidden" name="next" value={nextPath} />

      <div className="mt-8 space-y-2">
        <Label htmlFor="admin-email">Email</Label>
        <Input
          id="admin-email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="you@umass.edu"
          required
        />
      </div>

      {state.message ? (
        <p className="mt-4 text-sm text-maroon" role="alert">
          {state.message}
        </p>
      ) : null}

      <Button type="submit" size="lg" className="mt-6 w-full" disabled={pending}>
        {pending ? "Sending…" : "Email me a magic link"}
      </Button>
    </form>
  );
}
