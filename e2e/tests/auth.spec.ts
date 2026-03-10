import { test, expect } from '@playwright/test'

/**
 * Dev Login → Home 画面への導線を検証する E2E テスト。
 * gateway をローカルモードで起動している前提。
 */

test.describe('Auth → Home flow', () => {
  test.beforeEach(async ({ page }) => {
    // オンボーディングストーリーをスキップ
    await page.addInitScript(() => {
      localStorage.setItem('op_onboarding_complete', 'true')
    })
  })

  test('splash → title → dev login → home', async ({ page }) => {
    await page.goto('/')

    // スプラッシュ画面: タイトルが表示される
    await expect(page.getByRole('heading', { name: 'OVERLOAD PARTY' })).toBeVisible()

    // スプラッシュのヘルスチェック完了後、タイトル画面に遷移
    // 「タップしてスタート」のテキストが表示されるまで待つ
    await expect(page.getByText('タップしてスタート')).toBeVisible({ timeout: 10_000 })

    // タイトル画面をクリック → Dev Login オーバーレイが表示される
    await page.getByText('タップしてスタート').click()
    await expect(page.getByText('Dev Login')).toBeVisible()

    // 名前を入力してログイン
    await page.getByPlaceholder('名前を入力').fill('E2EPlayer')
    await page.getByRole('button', { name: 'ログイン' }).click()

    // ホーム画面に遷移
    await page.waitForURL('/home')
    await expect(page.getByText('OVERLOAD PARTY')).toBeVisible()
  })

  test('login button is disabled when name is empty', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByText('タップしてスタート')).toBeVisible({ timeout: 10_000 })
    await page.getByText('タップしてスタート').click()

    await expect(page.getByRole('button', { name: 'ログイン' })).toBeDisabled()
  })

  test('authenticated user skips login and goes to home on reload', async ({ page }) => {
    // 先にログインしてセッションを作る
    await page.goto('/')
    await expect(page.getByText('タップしてスタート')).toBeVisible({ timeout: 10_000 })
    await page.getByText('タップしてスタート').click()
    await page.getByPlaceholder('名前を入力').fill('E2EPlayer')
    await page.getByRole('button', { name: 'ログイン' }).click()
    await page.waitForURL('/home')

    // ページリロード → スプラッシュ後タイトル画面でタップ → ログインなしでホームへ
    await page.reload()
    // 認証済みの場合もスプラッシュ→タイトルは表示される
    // タイトルをタップすると、ログインをスキップしてホームへ直行
    await page.waitForURL('/home', { timeout: 15_000 })
    await expect(page.getByText('OVERLOAD PARTY')).toBeVisible()
  })
})
