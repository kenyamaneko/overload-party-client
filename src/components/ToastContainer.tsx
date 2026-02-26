import { AnimatePresence, motion } from 'framer-motion'
import { useToastStore } from '@/stores/toastStore'
import type { ToastType } from '@/stores/toastStore'

const styleMap: Record<ToastType, string> = {
  error: 'bg-op-error/15 border-op-error/40 text-op-error',
  success: 'bg-op-success/15 border-op-success/40 text-op-success',
  info: 'bg-op-accent/15 border-op-accent/40 text-op-accent',
}

export function ToastContainer() {
  const toasts = useToastStore((s) => s.toasts)
  const removeToast = useToastStore((s) => s.removeToast)

  if (toasts.length === 0) return null

  return (
    <div className="absolute bottom-[calc(var(--gw)*0.16)] left-4 right-4 z-[60] flex flex-col-reverse gap-2 pointer-events-none">
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            onClick={() => removeToast(toast.id)}
            className={`border rounded-lg px-4 py-3 text-sm backdrop-blur-sm pointer-events-auto cursor-pointer ${styleMap[toast.type]}`}
          >
            {toast.message}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}
