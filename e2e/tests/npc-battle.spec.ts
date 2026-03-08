import { test, expect, type Page } from '@playwright/test'

/**
 * NPC バトルの一連のフローを検証する E2E テスト。
 * gateway + battle をローカルモードで起動している前提。
 *
 * フロー: Home → Battle → Deck Select → NPC Faction → Battle Field
 */

/** Dev Login してホーム画面まで遷移するヘルパー */
async function loginAndGoHome(page: Page) {
  await page.addInitScript(() => {
    localStorage.setItem('op_onboarding_complete', 'true')
  })

  await page.goto('/')
  await expect(page.getByText('タップしてスタート')).toBeVisible({ timeout: 10_000 })
  await page.getByText('タップしてスタート').click()
  await page.getByPlaceholder('名前を入力').fill('E2EBattler')
  await page.getByRole('button', { name: 'ログイン' }).click()
  await page.waitForURL('/home')
}

test.describe('NPC Battle flow', () => {
  test.beforeEach(async ({ page }) => {
    await loginAndGoHome(page)
  })

  test('home → battle mode select → deck select → NPC faction → battle field', async ({ page }) => {
    // ホーム画面から「バトル」ボタンをクリック
    await page.getByRole('link', { name: /バトル/ }).click()
    await page.waitForURL('/battle')

    // バトルモード選択: NPC バトルを選択
    await expect(page.getByText('バトルモードを選択')).toBeVisible()
    await page.getByText('NPC バトル').click()
    await page.getByRole('button', { name: 'デッキ選択' }).click()
    await page.waitForURL('/battle/deck-select')

    // デッキ選択: 最初のデッキを選択
    await expect(page.getByText('デッキ選択').first()).toBeVisible()
    // ローカルモードではスターターデッキが自動生成されている
    const firstDeck = page.locator('button').filter({ hasText: /枚/ }).first()
    await expect(firstDeck).toBeVisible({ timeout: 10_000 })
    await firstDeck.click()
    await page.getByRole('button', { name: 'NPC陣営を選択' }).click()
    await page.waitForURL('/battle/npc-faction')

    // NPC 陣営選択: 最初の陣営を選択してバトル開始
    await expect(page.getByText('対戦する陣営を選んでください。')).toBeVisible()
    await page.getByText('SD').first().click()
    await page.getByRole('button', { name: 'バトル開始' }).click()

    // バトル画面に遷移: /battle/{gameId} に遷移することを確認
    await page.waitForURL(/\/battle\/[a-zA-Z0-9-]+/, { timeout: 15_000 })

    // バトルフィールドが表示される
    await expect(page.getByText('OPPONENT')).toBeVisible({ timeout: 15_000 })
    await expect(page.getByText('YOU')).toBeVisible()
  })

  test('battle field shows phase indicator after load', async ({ page }) => {
    // フルフローを実行
    await page.getByRole('link', { name: /バトル/ }).click()
    await page.waitForURL('/battle')
    await page.getByText('NPC バトル').click()
    await page.getByRole('button', { name: 'デッキ選択' }).click()

    const firstDeck = page.locator('button').filter({ hasText: /枚/ }).first()
    await expect(firstDeck).toBeVisible({ timeout: 10_000 })
    await firstDeck.click()
    await page.getByRole('button', { name: 'NPC陣営を選択' }).click()

    await page.getByText('SD').first().click()
    await page.getByRole('button', { name: 'バトル開始' }).click()
    await page.waitForURL(/\/battle\/[a-zA-Z0-9-]+/, { timeout: 15_000 })

    // フェーズ表示の確認 (Draw, Yield, Main, Battle, End のいずれか)
    await expect(
      page.getByText(/Draw|Yield|Main|Battle|End/).first(),
    ).toBeVisible({ timeout: 15_000 })
  })
})
