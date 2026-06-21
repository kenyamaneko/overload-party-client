import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useParams, useNavigate } from 'react-router-dom'
import { useCardList } from '../hooks/useCardList'
import { CardFilterBar } from './CardFilterBar'
import { GlassDialog, GlassDialogText } from '@/components/GlassDialog'
import { DeckCardGrid } from './DeckCardGrid'
import { DeckEntryList } from './DeckEntryList'
import { DeckViewMode } from './DeckViewMode'
import { DeckCompositionBar } from './DeckCompositionBar'
import { useDeckEdit } from '../hooks/useDeckEdit'

/** DeckEditPage はデッキ編集画面 (既存編集 / 新規ドラフト作成) を表示します */
export function DeckEditPage() {
  const { t } = useTranslation('card')
  const { id } = useParams()
  const navigate = useNavigate()

  const isDraft = id === 'new'
  const deckId = isDraft ? null : id ? parseInt(id, 10) : NaN

  if (deckId !== null && Number.isNaN(deckId)) {
    return (
      <div className="min-h-screen p-6 flex flex-col items-center justify-center">
        <p className="text-op-text/60">{t('deck.deckNotFound')}</p>
        <button onClick={() => navigate('/decks')} className="text-op-accent text-sm mt-2">
          {t('deck.backToDecks')}
        </button>
      </div>
    )
  }

  return <DeckEditor deckId={deckId} />
}

function DeckEditor({ deckId }: { deckId: number | null }) {
  const { t } = useTranslation('card')
  const navigate = useNavigate()

  const {
    deck,
    isDraft,
    isEditing,
    enterEditMode,
    cancelEditMode,
    deckName,
    handleNameChange,
    deckEntries,
    addCard,
    removeCard,
    countInDeck,
    canAdd,
    totalCount,
    isFull,
    faction,
    productId,
    routineId,
    specialId,
    availableFactions,
    availableProducts,
    availableRoutines,
    availableSpecials,
    isFactionLocked,
    setFaction,
    setProduct,
    setRoutine,
    setSpecial,
    isDirty,
    canSave,
    save,
    isSaving,
    handleDelete,
    isDeleting,
  } = useDeckEdit(deckId)

  const [isDeleteDialogVisible, setIsDeleteDialogVisible] = useState(false)
  const [isCancelDialogVisible, setIsCancelDialogVisible] = useState(false)

  const {
    cards,
    isLoading,
    typeFilter,
    setTypeFilter,
    ownershipFilter,
    setOwnershipFilter,
    sortKey,
    setSortKey,
    searchQuery,
    setSearchQuery,
    factionFilter,
    setFactionFilter,
  } = useCardList({ factionLock: faction ?? undefined })

  // ドラフトは未保存のため deck が存在しない。既存編集で deck が見つからない場合のみ案内する。
  if (!isDraft && !deck) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-op-text/50 text-sm">{t('deck.deckNotFound')}</p>
      </div>
    )
  }

  const handleBack = () => {
    if (isEditing && isDirty) {
      setIsCancelDialogVisible(true)
      return
    }
    if (isDraft) {
      navigate('/decks')
      return
    }
    if (isEditing) {
      cancelEditMode()
      return
    }
    navigate('/decks')
  }

  const handleDeleteConfirm = async () => {
    const ok = await handleDelete()
    if (ok) navigate('/decks')
    setIsDeleteDialogVisible(false)
  }

  const handleCancelConfirm = () => {
    setIsCancelDialogVisible(false)
    if (isDraft) {
      navigate('/decks')
      return
    }
    cancelEditMode()
  }

  return (
    <div className="h-full flex flex-col text-op-text">

      {/* ── ヘッダー ── */}
      <div className="flex items-center gap-2 px-3 py-2 border-b border-op-border flex-shrink-0">
        <button className="op-icon-btn" onClick={handleBack}>
          {isEditing ? (
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
              <path d="M1 1L11 11M11 1L1 11" stroke="#a9b1d6" strokeWidth="1.4" strokeLinecap="round"/>
            </svg>
          ) : (
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
              <path d="M8 1L3 6L8 11" stroke="#a9b1d6" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          )}
        </button>

        {isEditing ? (
          <input
            className="
              bg-transparent text-sm font-bold text-op-text flex-1 min-w-0
              border-b border-op-label focus:border-op-primary/50
              outline-none pb-0.5
            "
            value={deckName}
            onChange={(e) => handleNameChange(e.target.value)}
            placeholder="デッキ名"
          />
        ) : (
          <span className="text-sm font-bold text-op-text flex-1 min-w-0 truncate">
            {deckName}
          </span>
        )}

        {isEditing ? (
          <button
            onClick={save}
            disabled={!canSave}
            className={`
              relative text-[9px] font-extrabold tracking-[1px] uppercase px-3 py-1
              clip-xs transition-all duration-150
              ${canSave
                ? 'bg-op-accent/20 text-op-accent border border-op-accent/40'
                : 'bg-op-bg-darker text-op-label border border-op-border cursor-not-allowed'
              }
            `}
          >
            {isSaving ? '...' : '保存'}
          </button>
        ) : (
          <div className="flex items-center gap-1.5">
            <button className="op-icon-btn" onClick={enterEditMode}>
              <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
                <path d="M9 2L11 4L4.5 10.5H2.5V8.5L9 2Z" stroke="#a9b1d6" strokeWidth="1.2" fill="none"/>
                <path d="M7.5 3.5L9.5 5.5" stroke="#a9b1d6" strokeWidth="1.2"/>
              </svg>
            </button>
            <button className="op-icon-btn" onClick={() => setIsDeleteDialogVisible(true)}>
              <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
                <path d="M2 4h9M5 4V2.5h3V4M5.5 6v4M7.5 6v4M3 4l.75 7h5.5L10 4" stroke="#f7768e" strokeWidth="1.2" fill="none" strokeLinecap="round"/>
              </svg>
            </button>
          </div>
        )}
      </div>

      {/* ── デッキ構成 (陣営 / プロダクト / 施策) ── */}
      <DeckCompositionBar
        editable={isEditing}
        faction={faction}
        productId={productId}
        routineId={routineId}
        specialId={specialId}
        isFactionLocked={isFactionLocked}
        availableFactions={availableFactions}
        availableProducts={availableProducts}
        availableRoutines={availableRoutines}
        availableSpecials={availableSpecials}
        onFactionChange={setFaction}
        onProductChange={setProduct}
        onRoutineChange={setRoutine}
        onSpecialChange={setSpecial}
      />

      {/* ── コンテンツ ── */}
      {isEditing ? (
        faction ? (
          <>
            {/* フィルターバー (陣営は宣言陣営にロック済みのため隠す) */}
            <div className="flex-shrink-0 px-3 py-2 border-b border-op-border">
              <CardFilterBar
                factionFilter={factionFilter}
                onFactionChange={setFactionFilter}
                typeFilter={typeFilter}
                onTypeChange={setTypeFilter}
                ownershipFilter={ownershipFilter}
                onOwnershipChange={setOwnershipFilter}
                sortKey={sortKey}
                onSortChange={setSortKey}
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                hideFactionFilter
              />
            </div>

            {/* 上下分割: カードプール / デッキ内容 */}
            <div className="flex-1 flex flex-col overflow-hidden">
              <div className="flex-[6] overflow-y-auto border-b border-op-border">
                <DeckCardGrid
                  cards={cards}
                  isLoading={isLoading}
                  isFull={isFull}
                  countInDeck={countInDeck}
                  canAdd={canAdd}
                  onCardTap={addCard}
                />
              </div>
              <div className="flex-[4] overflow-hidden flex flex-col">
                <DeckEntryList
                  deckEntries={deckEntries}
                  totalCount={totalCount}
                  onAdd={addCard}
                  onRemove={removeCard}
                />
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center p-6">
            <p className="text-op-text/50 text-sm text-center">{t('deck.selectFactionToChooseCards')}</p>
          </div>
        )
      ) : (
        deck && <DeckViewMode deck={deck} deckEntries={deckEntries} />
      )}

      {/* ── 削除確認ダイアログ ── */}
      <GlassDialog
        isOpen={isDeleteDialogVisible}
        onClose={() => setIsDeleteDialogVisible(false)}
        accent="red"
        title="デッキを削除しますか？"
        actions={[
          {
            label: 'キャンセル',
            variant: 'cancel',
            onClick: () => setIsDeleteDialogVisible(false),
          },
          {
            label: isDeleting ? '...' : '削除する',
            variant: 'danger',
            onClick: handleDeleteConfirm,
          },
        ]}
      >
        <GlassDialogText>
          「{deck?.deck_name ?? deckName}」を削除します。この操作は元に戻せません。
        </GlassDialogText>
      </GlassDialog>

      {/* ── 編集キャンセル確認ダイアログ ── */}
      <GlassDialog
        isOpen={isCancelDialogVisible}
        onClose={() => setIsCancelDialogVisible(false)}
        accent="yellow"
        title="変更を破棄しますか？"
        actions={[
          {
            label: '編集を続ける',
            variant: 'cancel',
            onClick: () => setIsCancelDialogVisible(false),
          },
          {
            label: '破棄する',
            variant: 'danger',
            onClick: handleCancelConfirm,
          },
        ]}
      >
        <GlassDialogText>
          保存されていない変更は失われます。
        </GlassDialogText>
      </GlassDialog>

    </div>
  )
}
