import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import type { ChecklistUser } from "@/lib/mock/checklist"

function initials(name: string) {
  return name
    .split(" ")
    .slice(0, 2)
    .map((p) => p[0])
    .join("")
    .toUpperCase()
}

export function UserAvatar({ user }: { user: ChecklistUser }) {
  return (
    <Avatar size="sm">
      <AvatarFallback>{initials(user.name)}</AvatarFallback>
    </Avatar>
  )
}

/** Avatars of the assignees (full name on hover), or a dash when there are none. */
export function AssigneeAvatars({ users }: { users: ChecklistUser[] }) {
  if (users.length === 0) return <span className="text-muted-foreground">-</span>
  return (
    <TooltipProvider>
      <div className="flex flex-wrap items-center gap-1">
        {users.map((u) => (
          <Tooltip key={u.id}>
            <TooltipTrigger render={<span className="inline-flex" />}>
              <UserAvatar user={u} />
            </TooltipTrigger>
            <TooltipContent>{u.name}</TooltipContent>
          </Tooltip>
        ))}
      </div>
    </TooltipProvider>
  )
}
