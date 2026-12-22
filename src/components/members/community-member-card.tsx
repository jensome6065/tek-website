"use client";

import type { CommunityMember } from "@/lib/data/members";
import { MemberAvatar } from "@/components/members/member-avatar";
import { LinkedInIcon } from "@/components/ui/icons";
import { cn } from "@/lib/utils";

interface CommunityMemberCardProps {
  member: CommunityMember;
  index?: number;
}

const cohortLabels = {
  founding: "Founding",
  alpha: "Alpha",
  beta: "Beta",
} as const;

const cohortBadgeClassName = {
  founding: "bg-[#881c1c]/85",
  alpha: "bg-[#2b3c67]/80",
  beta: "bg-[#1f4d45]/85",
} as const;

const photoZoomClassName =
  "object-top transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100";

const cardClassName =
  "group relative block h-full overflow-hidden rounded-2xl border border-border bg-card shadow-soft transition-all duration-300 hover:-translate-y-1 hover:shadow-elevated motion-reduce:hover:translate-y-0";

export function CommunityMemberCard({ member }: CommunityMemberCardProps) {
  const hasLinkedIn = Boolean(member.linkedin);

  const className = cn(
    cardClassName,
    hasLinkedIn &&
      "cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-medium-blue focus-visible:ring-offset-2 focus-visible:ring-offset-background"
  );

  const content = (
    <>
      <div className="relative">
        <MemberAvatar
          name={member.name}
          photo={member.photo}
          initials={member.initials}
          accent={member.accent}
          className="aspect-[5/4]"
          initialsClassName="text-3xl"
          imageClassName={photoZoomClassName}
        />
        <span
          className={cn(
            "absolute top-3 left-3 z-10 rounded-full px-2 py-0.5 text-xs font-medium text-white backdrop-blur-sm",
            cohortBadgeClassName[member.cohort]
          )}
        >
          {cohortLabels[member.cohort]}
        </span>
        {hasLinkedIn ? (
          <span className="absolute right-3 bottom-3 z-10 inline-flex h-8 w-8 items-center justify-center rounded-full bg-black/45 text-white backdrop-blur-sm">
            <LinkedInIcon className="h-3.5 w-3.5" aria-hidden />
          </span>
        ) : null}
      </div>
      <div className="p-4">
        <h3 className="text-base font-semibold tracking-tight text-dark-neutral">
          {member.name}
        </h3>
        <p className="mt-1 text-sm text-medium-blue">
          {member.major} · {member.graduationYear}
        </p>
        {member.focus ? (
          <p className="mt-2 text-sm text-muted">{member.focus}</p>
        ) : null}
      </div>
    </>
  );

  if (hasLinkedIn) {
    return (
      <a
        className={className}
        href={member.linkedin}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`${member.name} on LinkedIn`}
      >
        {content}
      </a>
    );
  }

  return <article className={className}>{content}</article>;
}
