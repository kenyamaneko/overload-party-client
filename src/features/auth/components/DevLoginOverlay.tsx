import { useState } from 'react'
import { motion } from 'framer-motion'
import { Button, Input } from '@/components'
import { devLogin } from '@/lib/auth'

interface DevLoginOverlayProps {
  onClose: () => void
  onLoginSuccess: () => void
}

export function DevLoginOverlay({ onClose, onLoginSuccess }: DevLoginOverlayProps) {
  const [name, setName] = useState('')

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (name.trim()) {
      devLogin(name.trim())
      onLoginSuccess()
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/60 flex items-center justify-center z-50"
      onClick={onClose}
    >
      <motion.form
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="bg-op-bg-darker p-6 rounded-xl w-80"
        onClick={(e) => e.stopPropagation()}
        onSubmit={handleSubmit}
      >
        <h2 className="text-op-primary text-xl font-bold mb-1">Dev Login</h2>
        <p className="text-op-text/60 text-sm mb-4">Firebase Auth is not enabled yet.</p>
        <Input
          label="Display Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Enter your name"
          maxLength={16}
          autoFocus
        />
        <Button type="submit" className="w-full mt-4" disabled={!name.trim()}>
          Login
        </Button>
      </motion.form>
    </motion.div>
  )
}
