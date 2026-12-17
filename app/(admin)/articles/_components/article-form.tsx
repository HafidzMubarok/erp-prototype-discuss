"use client"

import { useState } from "react"
import Link from "next/link"
import { RiCheckLine, RiDeleteBinLine, RiImageLine, RiUploadCloud2Line } from "@remixicon/react"
import { PageContainer, PageHeader } from "@/components/layout/page-header"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { ProtoToaster, protoToast } from "@/app/(admin)/_p4/proto-toast"
import { ARTICLE_AUTHORS, type Article, type ArticleStatus } from "@/lib/mock/articles"
import { RichTextEditor } from "./rich-text-editor"

const EXCERPT_RECOMMENDED_MAX = 160

const STATUS_ITEMS = [
  { value: "draft", label: "Draft" },
  { value: "published", label: "Published" },
]

type Values = {
  title: string
  slug: string
  excerpt: string
  content: string
  cover: string
  author: string
  status: ArticleStatus
  publishDate: string
  publishTime: string
}

function slugify(text: string) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
}

function initialValues(article?: Article): Values {
  const published = article?.publishedAt
  return {
    title: article?.title ?? "",
    slug: article?.slug ?? "",
    excerpt: article?.excerpt ?? "",
    content: article?.content ?? "",
    cover: article ? "cover-artikel.jpg" : "",
    author: article?.author ?? "",
    status: article?.status ?? "draft",
    // Mock dates are stored with a +07:00 offset, so the date/time parts can be sliced directly.
    publishDate: published ? published.slice(0, 10) : "",
    publishTime: published ? published.slice(11, 16) : "",
  }
}

/** Shared create / edit form for articles. */
export function ArticleForm({ mode, article }: { mode: "create" | "edit"; article?: Article }) {
  const [values, setValues] = useState<Values>(() => initialValues(article))
  // The slug follows the title in create mode until it is edited by hand.
  const [slugTouched, setSlugTouched] = useState(mode === "edit")
  const [error, setError] = useState<string | null>(null)

  const set = <K extends keyof Values>(key: K, value: Values[K]) => setValues((v) => ({ ...v, [key]: value }))

  function onTitle(title: string) {
    setValues((v) => ({ ...v, title, slug: mode === "create" && !slugTouched ? slugify(title) : v.slug }))
  }

  function onStatus(status: ArticleStatus) {
    setValues((v) => ({
      ...v,
      status,
      // Switching to Published never leaves the publish date empty.
      publishDate: status === "published" && !v.publishDate ? "2026-12-17" : v.publishDate,
      publishTime: status === "published" && !v.publishTime ? "10:00" : v.publishTime,
    }))
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    const plain = values.content.replace(/<[^>]*>/g, "").trim()
    if (!values.title.trim() || !plain) {
      setError("Judul dan konten wajib diisi")
      return
    }
    if (values.status === "published" && (!values.publishDate || !values.publishTime)) {
      setError("Tanggal & waktu publish wajib diisi saat status Published")
      return
    }
    setError(null)
    // Prototype behaviour: nothing is stored; only a confirmation is shown.
    protoToast(mode === "create" ? "Artikel disimpan (prototipe, data tidak tersimpan)" : "Artikel diperbarui (prototipe, data tidak tersimpan)")
  }

  return (
    <PageContainer>
      <ProtoToaster />
      <PageHeader
        title={mode === "create" ? "Tulis Artikel" : "Edit Artikel"}
        description={mode === "create" ? "Buat artikel bantuan baru." : "Perbarui isi dan status artikel."}
      />
      <Card>
        <CardContent>
          <form onSubmit={onSubmit} className="flex min-w-0 flex-col gap-6">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="flex flex-col gap-2">
                <Label htmlFor="title">Judul</Label>
                <Input id="title" placeholder="Judul artikel" value={values.title} onChange={(e) => onTitle(e.target.value)} />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="slug">Slug</Label>
                <Input
                  id="slug"
                  placeholder="judul-artikel"
                  value={values.slug}
                  onChange={(e) => {
                    setSlugTouched(true)
                    set("slug", e.target.value)
                  }}
                />
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="excerpt">Excerpt</Label>
              <Textarea
                id="excerpt"
                rows={3}
                placeholder="Ringkasan singkat, tampil di kartu daftar & deskripsi SEO"
                value={values.excerpt}
                onChange={(e) => set("excerpt", e.target.value)}
              />
              <p className={values.excerpt.length > EXCERPT_RECOMMENDED_MAX ? "text-xs text-destructive" : "text-xs text-muted-foreground"}>
                {values.excerpt.length}/{EXCERPT_RECOMMENDED_MAX} karakter (disarankan, dipakai sebagai deskripsi SEO)
              </p>
            </div>

            <div className="flex flex-col gap-2">
              <Label>Cover Image</Label>
              <div className="flex flex-wrap items-center gap-4">
                {values.cover && (
                  <div className="relative flex h-24 w-40 shrink-0 items-center justify-center overflow-hidden rounded-md border bg-muted text-muted-foreground">
                    <RiImageLine className="size-6" />
                    <span className="absolute inset-x-0 bottom-0 truncate bg-background/80 px-2 py-0.5 text-xs">{values.cover}</span>
                    <Button
                      type="button"
                      size="icon-xs"
                      variant="destructive"
                      aria-label="Hapus cover"
                      className="absolute top-1 right-1"
                      onClick={() => set("cover", "")}
                    >
                      <RiDeleteBinLine />
                    </Button>
                  </div>
                )}
                {/* Prototype behaviour: no real upload, it only picks a placeholder file name. */}
                <Button type="button" variant="outline" onClick={() => set("cover", "cover-artikel.jpg")}>
                  <RiUploadCloud2Line />
                  {values.cover ? "Ganti Cover" : "Upload Cover"}
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="flex flex-col gap-2">
                <Label htmlFor="author">Penulis</Label>
                <Input
                  id="author"
                  list="article-authors"
                  placeholder="Nama penulis, pilih atau ketik bebas"
                  value={values.author}
                  onChange={(e) => set("author", e.target.value)}
                />
                <datalist id="article-authors">
                  {ARTICLE_AUTHORS.map((n) => (
                    <option key={n} value={n} />
                  ))}
                </datalist>
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="status">Status</Label>
                <Select items={STATUS_ITEMS} value={values.status} onValueChange={(v) => v && onStatus(v as ArticleStatus)}>
                  <SelectTrigger id="status" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {STATUS_ITEMS.map((s) => (
                      <SelectItem key={s.value} value={s.value}>
                        {s.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {values.status === "published" && (
              <div className="flex flex-col gap-2">
                <Label htmlFor="publish-date">Tanggal & Waktu Publish (WIB)</Label>
                <div className="flex flex-wrap gap-2">
                  <Input id="publish-date" type="date" className="w-full sm:w-48" value={values.publishDate} onChange={(e) => set("publishDate", e.target.value)} />
                  <Input type="time" aria-label="Waktu publish" className="w-full sm:w-32" value={values.publishTime} onChange={(e) => set("publishTime", e.target.value)} />
                </div>
                <p className="text-xs text-muted-foreground">
                  Isi tanggal di masa depan untuk publish terjadwal: artikel otomatis tampil begitu waktunya tiba.
                </p>
              </div>
            )}

            <div className="flex min-w-0 flex-col gap-2">
              <Label htmlFor="content">Konten</Label>
              <RichTextEditor id="content" value={values.content} onChange={(html) => set("content", html)} />
            </div>

            {error && (
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
            )}

            <div className="flex flex-wrap gap-2">
              <Button type="submit">
                <RiCheckLine />
                {mode === "create" ? "Simpan" : "Perbarui"}
              </Button>
              <Button variant="secondary" nativeButton={false} render={<Link href="/articles" />}>
                Batal
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </PageContainer>
  )
}
