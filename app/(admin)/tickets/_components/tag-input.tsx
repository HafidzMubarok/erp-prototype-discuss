"use client"

import { useState } from "react"
import { RiAddLine, RiCloseLine } from "@remixicon/react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

/** Free-text tags: type and press Enter (or the plus button) to add, the x to remove. */
export function TagInput({ tags, onChange }: { tags: string[]; onChange: (tags: string[]) => void }) {
  const [input, setInput] = useState("")

  function add() {
    const t = input.trim()
    if (t && !tags.includes(t)) onChange([...tags, t])
    setInput("")
  }

  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor="ticket-tag-input">Tags</Label>
      <div className="flex gap-2">
        <Input
          id="ticket-tag-input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault()
              add()
            }
          }}
          placeholder="Ketik tag lalu Enter..."
        />
        <Button type="button" variant="outline" size="icon" onClick={add} aria-label="Tambah tag">
          <RiAddLine />
        </Button>
      </div>
      {tags.length > 0 && (
        <div className="mt-1 flex flex-wrap gap-1.5">
          {tags.map((t) => (
            <Badge key={t} variant="secondary" className="gap-1">
              {t}
              <button
                type="button"
                aria-label={`Hapus tag ${t}`}
                onClick={() => onChange(tags.filter((x) => x !== t))}
                className="hover:text-destructive"
              >
                <RiCloseLine className="size-3" />
              </button>
            </Badge>
          ))}
        </div>
      )}
    </div>
  )
}
