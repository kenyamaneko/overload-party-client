import { useState } from 'react'
import { motion } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { Button, Input } from '@/components'
import { devLogin } from '@/lib/auth'

interface DevLoginOverlayProps {
  onClose: () => void
  onLoginSuccess: () => void
}

/** DevLoginOverlay は開発環境用のログインオーバーレイを表示します */
export function DevLoginOverlay({ onClose, onLoginSuccess }: DevLoginOverlayProps) {
  const { t } = useTranslation('auth')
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
        data-testid="dev-login"
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="op-panel p-6 w-80"
        onClick={(e) => e.stopPropagation()}
        onSubmit={handleSubmit}
      >
        <h2 className="text-op-primary text-xl font-bold mb-1">{t('devLogin.title')}</h2>
        <p className="text-op-text/60 text-sm mb-4">{t('devLogin.subtitle')}</p>
        <Input
          label={t('devLogin.displayName')}
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder={t('devLogin.placeholder')}
          maxLength={16}
          autoFocus
        />
        <Button type="submit" className="w-full mt-4" disabled={!name.trim()}>
          {t('devLogin.login')}
        </Button>
      </motion.form>
    </motion.div>
  )
}
