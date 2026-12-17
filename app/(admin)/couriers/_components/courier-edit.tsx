"use client"

import { useSearchParams } from "next/navigation"
import { findCourierGroup } from "@/lib/mock/couriers"
import { CourierForm } from "./courier-form"

/** Reads `?courier_group_id=` or `?id=` (falls back to the first mock group). */
export function CourierEdit() {
  const params = useSearchParams()
  const group = findCourierGroup(params.get("courier_group_id") ?? params.get("id"))
  return <CourierForm key={group.id} mode="edit" group={group} />
}
