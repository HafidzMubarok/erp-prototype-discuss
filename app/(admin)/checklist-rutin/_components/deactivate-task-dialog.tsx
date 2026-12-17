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

/** Confirmation for deactivating a task: it leaves the list from now on, earlier periods stay in the log. */
export function DeactivateTaskDialog({
  taskName,
  open,
  onOpenChange,
  onConfirm,
}: {
  taskName: string
  open: boolean
  onOpenChange: (open: boolean) => void
  onConfirm: () => void
}) {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent size="sm">
        <AlertDialogHeader>
          <AlertDialogTitle>Nonaktifkan Checklist</AlertDialogTitle>
          <AlertDialogDescription>
            Checklist <span className="font-medium text-foreground">{taskName}</span> tidak muncul lagi di daftar mulai
            sekarang. Periode sebelumnya tetap tercatat di log.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Batal</AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            onClick={() => {
              onConfirm()
              onOpenChange(false)
            }}
          >
            Nonaktifkan
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
