import type { CommunityMember } from "@/lib/data/members";
import { groupCommunityMembers } from "@/lib/data/members";
import { CommunityMemberCard } from "@/components/members/community-member-card";
import { EmptyState } from "@/components/shared/empty-state";
import { cn } from "@/lib/utils";

interface MemberDirectoryProps {
  members: CommunityMember[];
}

interface MemberGroupProps {
  title: string;
  description: string;
  members: CommunityMember[];
  className?: string;
}

function MemberGroup({
  title,
  description,
  members,
  className,
}: MemberGroupProps) {
  if (members.length === 0) return null;

  return (
    <div className={cn("space-y-8", className)}>
      <div className="max-w-2xl">
        <h3 className="text-2xl font-semibold tracking-tight text-dark-neutral sm:text-3xl">
          {title}
        </h3>
        <p className="mt-2 text-base leading-relaxed text-muted">{description}</p>
      </div>
      <div className="grid gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
        {members.map((member, index) => (
          <CommunityMemberCard key={member.id} member={member} index={index} />
        ))}
      </div>
    </div>
  );
}

export function MemberDirectory({ members }: MemberDirectoryProps) {
  const { current, away, past } = groupCommunityMembers(members);

  if (current.length === 0 && away.length === 0 && past.length === 0) {
    return (
      <EmptyState
        mood="bob"
        title="Herd assembling"
        description="Member profiles will show up here as the community grows. Check back soon — or join us."
        actionLabel="Join TEK"
        actionHref="/recruitment"
      />
    );
  }

  return (
    <div className="space-y-16">
      <MemberGroup
        title="Current members"
        description="TEK members who show up for events, projects, and the community."
        members={current}
      />
      <MemberGroup
        title="Away this semester"
        description="Still part of TEK, currently on co-op, studying abroad, or otherwise away for a term."
        members={away}
        className="border-t border-border pt-16"
      />
      <MemberGroup
        title="Alumni & past members"
        description="People who helped build TEK and have since graduated or moved on."
        members={past}
        className="border-t border-border pt-16"
      />
    </div>
  );
}
