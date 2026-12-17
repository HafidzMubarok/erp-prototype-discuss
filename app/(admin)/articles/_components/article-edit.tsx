"use client"

import { useSearchParams } from "next/navigation"
import { findArticle } from "@/lib/mock/articles"
import { ArticleForm } from "./article-form"

/** Reads `?id=` (falls back to the first mock article) and keys the form so it resets per article. */
export function ArticleEdit() {
  const id = useSearchParams().get("id")
  const article = findArticle(id)
  return <ArticleForm key={article.id} mode="edit" article={article} />
}
