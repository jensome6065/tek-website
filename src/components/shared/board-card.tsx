"use client";

import { Mail } from "lucide-react";
import type { BoardMember } from "@/lib/data/members";
import { MemberAvatar } from "@/components/members/member-avatar";
import { LinkedInIcon } from "@/components/ui/icons";
import { cn } from "@/lib/utils";

interface BoardCardProps {
  member: BoardMember;
}

const photoZoomClassName =
  "object-top transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100";

const cardClassName =
  "group relative overflow-hidden rounded-2xl border border-border bg-card shadow-soft transition-all duration-300 hover:-translate-y-1 hover:shadow-elevated motion-reduce:hover:translate-y-0";

const overlayActionClassName =
  "inline-flex h-8 w-8 items-center justify-center rounded-full bg-black/45 text-white backdrop-blur-sm transition-colors hover:bg-black/60";

function BoardActions({ member }: { member: BoardMember }) {
  return (
    <div className="absolute right-3 bottom-3 z-10 flex gap-2">
      {member.linkedin ? (
        <a
          href={member.linkedin}
          target="_blank"
          rel="noopener noreferrer"
          className={overlayActionClassName}
          aria-label={`${member.name} on LinkedIn`}
        >
          <LinkedInIcon className="h-3.5 w-3.5" aria-hidden />
        </a>
      ) : null}
      <a
        href={`mailto:${member.email}`}
        className={overlayActionClassName}
        aria-label={`Email ${member.name}`}
      >
        <Mail className="h-3.5 w-3.5" aria-hidden />
      </a>
    </div>
  );
}

export function BoardCard({ member }: BoardCardProps) {
  return (
    <article className={cn(cardClassName, "h-full")}>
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
        <BoardActions member={member} />
      </div>
      <div className="p-4">
        <h3 className="text-base font-semibold tracking-tight text-dark-neutral">
          {member.name}
        </h3>
        <p className="mt-1 text-sm font-medium text-maroon">{member.role}</p>
        <p className="mt-1 text-sm text-medium-blue">
          {member.major} · {member.graduationYear}
        </p>
      </div>
    </article>
  );
}
