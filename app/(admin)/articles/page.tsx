import { routeMetadata } from "@/lib/nav"
import { ArticleList } from "./_components/article-list"

export const metadata = routeMetadata("/articles")

export default function Page() {
  return <ArticleList />
}
