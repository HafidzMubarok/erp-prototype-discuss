import { routeMetadata } from "@/lib/nav"
import { ArticleForm } from "../_components/article-form"

export const metadata = routeMetadata("/articles/create")

export default function Page() {
  return <ArticleForm mode="create" />
}
