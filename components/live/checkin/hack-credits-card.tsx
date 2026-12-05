"use client";

import { useConvexAuth, useQuery } from "convex/react";
import { useParams } from "next/navigation";
import { api } from "@/convex/_generated/api";
import { Card, CardDescription, CardHeader } from "@/components/ui/card";
import type { TenantSlug } from "@/hooks/get-tenant";
import Link from "next/link";
import { RiArrowRightLine, RiQrCodeLine } from "@remixicon/react";

const checkinLinkClassName =
  "group flex w-fit items-center gap-2 rounded-sm font-semibold text-zinc-900 transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring";

export function HackCreditsCard({
  compact = false,
  checkinHref,
}: {
  compact?: boolean;
  checkinHref: string;
}) {
  const { tenant } = useParams<{ tenant: TenantSlug }>();
  const { isAuthenticated, isLoading } = useConvexAuth();
  const credits = useQuery(api.checkins.getHackCredits, isAuthenticated ? { tenant } : "skip");
  const pending = isLoading || (isAuthenticated && credits === undefined);
  const creditsSubtitle = pending
    ? "Loading hack credits…"
    : credits
      ? `${credits.balance} hack credits · ${credits.checkinCount} ${
          credits.checkinCount === 1 ? "check-in" : "check-ins"
        }`
      : "Sign in to view your hack credits.";

  if (compact) {
    return (
      <section
        className="space-y-2 border-t pt-4 lg:border-t-0  lg:px-2 lg:pt-0"
        aria-live="polite"
        aria-busy={pending}
      >
        <div className="space-y-2">
          <div className="flex gap-2 text-base">
            <Link href={checkinHref} className={checkinLinkClassName}>
              <RiQrCodeLine className="size-5" aria-hidden="true" />
              Check in
              <RiArrowRightLine
                className="size-4 transition-transform group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>
          </div>
          <p className="text-sm text-muted-foreground">{creditsSubtitle}</p>
        </div>
      </section>
    );
  }

  return (
    <Card aria-busy={pending}>
      <CardHeader className="gap-2 p-4 sm:p-6" aria-live="polite">
        <div className="flex gap-2 text-base">
          <Link href={checkinHref} className={checkinLinkClassName}>
            <RiQrCodeLine className="size-5" aria-hidden="true" />
            Check in
            <RiArrowRightLine
              className="size-4 transition-transform group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </Link>
        </div>
        <CardDescription>{creditsSubtitle}</CardDescription>
      </CardHeader>
    </Card>
  );
}
