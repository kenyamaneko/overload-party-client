import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { motion, AnimatePresence } from 'framer-motion'
import { BackButton } from '@/components/BackButton'

/** RulebookPage はルールブック画面を表示します */
export function RulebookPage() {
  const { t } = useTranslation('settings')
  const [openIndex, setOpenIndex] = useState<number | null>(0)

  const rules = [
    { title: t('rulebook.sections.gameOverview.title'), content: t('rulebook.sections.gameOverview.content') },
    { title: t('rulebook.sections.winConditions.title'), content: t('rulebook.sections.winConditions.content') },
    { title: t('rulebook.sections.fieldLayout.title'), content: t('rulebook.sections.fieldLayout.content') },
    { title: t('rulebook.sections.cardTypes.title'), content: t('rulebook.sections.cardTypes.content') },
    { title: t('rulebook.sections.turnPhases.title'), content: t('rulebook.sections.turnPhases.content') },
    { title: t('rulebook.sections.resourceStats.title'), content: t('rulebook.sections.resourceStats.content') },
    { title: t('rulebook.sections.scaling.title'), content: t('rulebook.sections.scaling.content') },
    { title: t('rulebook.sections.deckBuilding.title'), content: t('rulebook.sections.deckBuilding.content') },
  ]

  return (
    <div className="min-h-screen p-4 max-w-lg mx-auto space-y-3">
      <div style={{ marginBottom: 6 }}>
        <BackButton />
      </div>
      <h1 className="text-lg font-bold text-op-primary pt-2">{t('rulebook.pageTitle')}</h1>

      {rules.map((rule, i) => (
        <div key={i} className="op-panel overflow-hidden">
          <button
            onClick={() => setOpenIndex(openIndex === i ? null : i)}
            className="w-full text-left px-4 py-3 flex items-center justify-between"
          >
            <span className="text-sm font-semibold text-op-text">{rule.title}</span>
            <span className="text-op-text/30 text-xs">
              {openIndex === i ? '▲' : '▼'}
            </span>
          </button>
          <AnimatePresence>
            {openIndex === i && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden"
              >
                <p className="px-4 pb-3 text-xs text-op-text/60 leading-relaxed whitespace-pre-line">
                  {rule.content}
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      ))}
    </div>
  )
}
