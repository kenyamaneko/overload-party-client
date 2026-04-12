import { useState } from 'react'
import { motion } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { useNavigationStore } from '@/stores/navigationStore'
import { Button, Input } from '@/components'

/** StageNameInput はオンボーディングの名前入力ステージを表示します */
export function StageNameInput() {
  const { t } = useTranslation('navigation')
  const playerName = useNavigationStore((s) => s.playerName)
  const setPlayerName = useNavigationStore((s) => s.setPlayerName)
  const nextStage = useNavigationStore((s) => s.nextStage)
  const [name, setName] = useState(playerName)
  const [error, setError] = useState('')

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const trimmed = name.trim()
    if (trimmed.length === 0) {
      setError(t('nameInput.errorRequired'))
      return
    }
    if (trimmed.length > 16) {
      setError(t('nameInput.errorTooLong'))
      return
    }
    setPlayerName(trimmed)
    nextStage()
  }

  return (
    <motion.div
      initial={{ opacity: 0, x: 50 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -50 }}
      className="min-h-screen flex flex-col items-center justify-center p-6"
    >
      <div className="text-5xl mb-6">🤖</div>
      <p className="text-op-text mb-6 text-center max-w-sm">
        {t('nameInput.question')}
      </p>

      <form onSubmit={handleSubmit} className="w-full max-w-xs">
        <Input
          label={t('nameInput.label')}
          value={name}
          onChange={(e) => {
            setName(e.target.value)
            setError('')
          }}
          placeholder={t('nameInput.placeholder')}
          maxLength={16}
          error={error}
          autoFocus
        />
        <div className="text-right text-op-text/40 text-xs mt-1">
          {name.length}/16
        </div>
        <Button type="submit" className="w-full mt-4" disabled={!name.trim()}>
          {t('nameInput.submit')}
        </Button>
      </form>
    </motion.div>
  )
}
