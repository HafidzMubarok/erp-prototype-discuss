"use client"

import { RiAlertLine } from "@remixicon/react"

import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { API_SCOPES } from "@/lib/mock/akses-api"

/** Scope list used by the create and edit dialogs: label, hourly limit and an optional caution. */
export function ScopeChecklist({
  selected,
  onChange,
  idPrefix,
}: {
  selected: string[]
  onChange: (scopes: string[]) => void
  idPrefix: string
}) {
  const toggle = (key: string, checked: boolean) => onChange(checked ? [...selected, key] : selected.filter((s) => s !== key))

  return (
    <div className="flex flex-col gap-3">
      <span className="text-sm font-medium">Cakupan akses</span>
      {API_SCOPES.map((scope) => (
        <div key={scope.key} className="flex items-start gap-2">
          <Checkbox
            id={`${idPrefix}-${scope.key}`}
            checked={selected.includes(scope.key)}
            onCheckedChange={(c) => toggle(scope.key, c === true)}
            className="mt-0.5"
          />
          <Label htmlFor={`${idPrefix}-${scope.key}`} className="flex flex-col items-start gap-0.5 font-normal leading-snug">
            <span className="flex flex-wrap items-baseline gap-x-2">
              <span className="font-medium">{scope.label}</span>
              <code className="text-xs text-muted-foreground">{scope.key}</code>
              <span className="text-xs text-muted-foreground">maks {scope.limitPerHour}/jam</span>
            </span>
            <span className="text-muted-foreground">{scope.description}</span>
            {scope.warning && (
              <span className="flex gap-1.5 text-muted-foreground">
                <RiAlertLine className="mt-0.5 size-3.5 shrink-0" />
                {scope.warning}
              </span>
            )}
          </Label>
        </div>
      ))}
    </div>
  )
}
