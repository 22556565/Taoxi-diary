import { expect, test } from '@playwright/test'

test.describe('Taoxi first-run experience', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
    await page.evaluate(() => indexedDB.deleteDatabase('taoxi-journal'))
    await page.reload()
  })

  test('shows the private PIN setup screen and subtitle', async ({ page }) => {
    await expect(page.getByRole('heading', { name: '设置你的私密空间' })).toBeVisible()
    await expect(page.getByText('A Private Life Journal')).toBeVisible()
    await page.getByLabel('PIN 密码').fill('1234')
    await page.getByLabel('确认 PIN').fill('1234')
    await page.getByRole('button', { name: '进入 Taoxi 日记' }).click()
    await expect(page.locator('h1', { hasText: '欢迎回来，今天也好好生活。' })).toBeVisible()
  })

  test('opens mobile navigation without horizontal overflow', async ({ page }) => {
    await page.getByLabel('PIN 密码').fill('1234')
    await page.getByLabel('确认 PIN').fill('1234')
    await page.getByRole('button', { name: '进入 Taoxi 日记' }).click()
    if (test.info().project.name === 'mobile') {
      await page.getByRole('button', { name: '打开导航' }).click()
    }
    await expect(page.getByRole('navigation')).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
  })
})
