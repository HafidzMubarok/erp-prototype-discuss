"use client"

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import type { Ticket } from "@/lib/mock/tickets"

export function DeleteTicketDialog({
  ticket,
  onOpenChange,
  onConfirm,
}: {
  ticket: Ticket | null
  onOpenChange: (open: boolean) => void
  onConfirm: (ticket: Ticket) => void
}) {
  return (
    <AlertDialog open={ticket !== null} onOpenChange={onOpenChange}>
      <AlertDialogContent size="sm">
        <AlertDialogHeader>
          <AlertDialogTitle>Hapus Tiket</AlertDialogTitle>
          <AlertDialogDescription>
            Yakin ingin menghapus tiket{" "}
            <span className="font-medium text-foreground">
              {ticket?.id}: {ticket?.title}
            </span>
            ? Tindakan ini tidak dapat dibatalkan.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Batal</AlertDialogCancel>
          <AlertDialogAction variant="destructive" onClick={() => ticket && onConfirm(ticket)}>
            Hapus
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
