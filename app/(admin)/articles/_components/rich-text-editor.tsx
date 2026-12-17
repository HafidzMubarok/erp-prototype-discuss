"use client"

import { useEffect, useRef } from "react"
import {
  RiBold,
  RiCodeSSlashLine,
  RiDoubleQuotesL,
  RiH2,
  RiH3,
  RiImageAddLine,
  RiItalic,
  RiLink,
  RiListOrdered,
  RiListUnordered,
  RiParagraph,
  RiArrowGoBackLine,
  RiArrowGoForwardLine,
} from "@remixicon/react"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { cn } from "@/lib/utils"

type Action = { label: string; icon: React.ComponentType<{ className?: string }>; command: string; arg?: string }

/**
 * Prototype rich-text editor: a visual toolbar over a contentEditable area. It uses the browser's
 * built-in editing commands, which is enough to show the look and feel; the real product stores
 * Markdown. The initial value is applied once, so typing never resets the caret.
 */
export function RichTextEditor({
  value,
  onChange,
  placeholder = "Tulis isi artikel di sini...",
  id,
}: {
  value: string
  onChange: (html: string) => void
  placeholder?: string
  id?: string
}) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (ref.current) ref.current.innerHTML = value
    // Initial value only (see component doc).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function exec({ command, arg }: Action) {
    ref.current?.focus()
    if (command === "code") {
      const selected = (window.getSelection()?.toString() || "kode").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      document.execCommand("insertHTML", false, `<code>${selected}</code>`)
    } else {
      document.execCommand(command, false, arg)
    }
    if (ref.current) onChange(ref.current.innerHTML)
  }

  const groups: Action[][] = [
    [
      { label: "Tebal", icon: RiBold, command: "bold" },
      { label: "Miring", icon: RiItalic, command: "italic" },
    ],
    [
      { label: "Judul 2", icon: RiH2, command: "formatBlock", arg: "h2" },
      { label: "Judul 3", icon: RiH3, command: "formatBlock", arg: "h3" },
      { label: "Paragraf", icon: RiParagraph, command: "formatBlock", arg: "p" },
    ],
    [
      { label: "Daftar poin", icon: RiListUnordered, command: "insertUnorderedList" },
      { label: "Daftar angka", icon: RiListOrdered, command: "insertOrderedList" },
      { label: "Kutipan", icon: RiDoubleQuotesL, command: "formatBlock", arg: "blockquote" },
      { label: "Kode", icon: RiCodeSSlashLine, command: "code" },
    ],
    [
      // Prototype behaviour: fixed sample link and image placeholder instead of real dialogs/uploads.
      { label: "Tautan", icon: RiLink, command: "createLink", arg: "https://contoh.sentra-admin.example" },
      { label: "Gambar", icon: RiImageAddLine, command: "insertHTML", arg: "<p><em>[Gambar: ilustrasi.png]</em></p>" },
    ],
    [
      { label: "Urungkan", icon: RiArrowGoBackLine, command: "undo" },
      { label: "Ulangi", icon: RiArrowGoForwardLine, command: "redo" },
    ],
  ]

  return (
    <div className="min-w-0 overflow-hidden rounded-lg border border-input focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50">
      <div role="toolbar" aria-label="Format teks" className="flex flex-wrap items-center gap-1 border-b bg-muted/50 p-1.5">
        {groups.map((group, gi) => (
          <div key={gi} className="flex items-center gap-1">
            {gi > 0 && <Separator orientation="vertical" className="mr-1 h-5" />}
            {group.map((a) => (
              <Button
                key={a.label}
                type="button"
                variant="ghost"
                size="icon-sm"
                title={a.label}
                aria-label={a.label}
                // Keep the text selection when clicking a toolbar button.
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => exec(a)}
              >
                <a.icon />
              </Button>
            ))}
          </div>
        ))}
      </div>
      <div
        ref={ref}
        id={id}
        contentEditable
        suppressContentEditableWarning
        role="textbox"
        aria-multiline="true"
        aria-label="Konten artikel"
        data-placeholder={placeholder}
        onInput={(e) => onChange(e.currentTarget.innerHTML)}
        className={cn(
          "min-h-64 max-h-[32rem] overflow-y-auto bg-card px-4 py-3 text-sm leading-relaxed outline-none dark:bg-input/30",
          "empty:before:text-muted-foreground empty:before:content-[attr(data-placeholder)]",
          "[&_h2]:mt-4 [&_h2]:mb-2 [&_h2]:text-xl [&_h2]:font-semibold [&_h3]:mt-3 [&_h3]:mb-1.5 [&_h3]:text-lg [&_h3]:font-semibold",
          "[&_p]:my-2 [&_ul]:my-2 [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:my-2 [&_ol]:list-decimal [&_ol]:pl-6",
          "[&_blockquote]:my-2 [&_blockquote]:border-l-4 [&_blockquote]:border-border [&_blockquote]:pl-3 [&_blockquote]:text-muted-foreground",
          "[&_code]:rounded [&_code]:bg-muted [&_code]:px-1 [&_code]:font-mono [&_code]:text-[0.85em]",
          "[&_a]:text-foreground [&_a]:underline [&_a]:underline-offset-2"
        )}
      />
    </div>
  )
}
