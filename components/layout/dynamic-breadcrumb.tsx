"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { breadcrumbFor } from "@/lib/nav"

/**
 * Breadcrumb built from the route table in lib/nav.ts. On mobile only the current page shows.
 * Wrapped in Suspense for the same reason as NavMain (dynamic routes and cacheComponents).
 */
export function DynamicBreadcrumb() {
  return (
    <React.Suspense fallback={null}>
      <BreadcrumbTrail />
    </React.Suspense>
  )
}

function BreadcrumbTrail() {
  const pathname = usePathname()
  const crumbs = breadcrumbFor(pathname)
  if (crumbs.length === 0) return null

  return (
    <Breadcrumb className="min-w-0">
      <BreadcrumbList className="flex-nowrap">
        {crumbs.map((crumb, index) => {
          const isLast = index === crumbs.length - 1
          return (
            <React.Fragment key={`${crumb.title}-${index}`}>
              <BreadcrumbItem className={isLast ? "min-w-0" : "hidden md:inline-flex"}>
                {isLast ? (
                  <BreadcrumbPage className="truncate font-medium">{crumb.title}</BreadcrumbPage>
                ) : crumb.href ? (
                  <BreadcrumbLink render={<Link href={crumb.href} />}>{crumb.title}</BreadcrumbLink>
                ) : (
                  <span>{crumb.title}</span>
                )}
              </BreadcrumbItem>
              {!isLast && <BreadcrumbSeparator className="hidden md:block" />}
            </React.Fragment>
          )
        })}
      </BreadcrumbList>
    </Breadcrumb>
  )
}
