import { Avatar, AvatarFallback } from "@/components/ui/avatar"

/** Prototype stand-in for a courier logo: initials of the group name. */
export function CourierLogo({ name, className }: { name: string; className?: string }) {
  const initials = name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase()
  return (
    <Avatar className={className}>
      <AvatarFallback className="text-xs font-semibold">{initials || "?"}</AvatarFallback>
    </Avatar>
  )
}
