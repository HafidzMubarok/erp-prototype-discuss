import { toast } from "sonner"

/**
 * Prototype behaviour: backend actions (save, mark paid, generate, ...) change local component
 * state only. This toast says so, so nobody mistakes a click for a saved change.
 */
export function protoToast(message: string) {
  toast.success(message, { description: "Prototipe: perubahan hanya tampil di layar ini, tidak disimpan." })
}
