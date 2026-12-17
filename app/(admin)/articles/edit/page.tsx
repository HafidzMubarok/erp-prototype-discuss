import { Suspense } from "react"
import { routeMetadata } from "@/lib/nav"
import { ArticleEdit } from "../_components/article-edit"

export const metadata = routeMetadata("/articles/edit")

export default function Page() {
  return (
    <Suspense>
      <ArticleEdit />
    </Suspense>
  )
}
