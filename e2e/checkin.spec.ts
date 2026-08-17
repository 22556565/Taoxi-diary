import { expect, test } from '@playwright/test'

test.describe('每日签到', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
    await page.evaluate(() => indexedDB.deleteDatabase('taoxi-journal'))
    await page.reload()
  })

  test('点击签到后更新状态、月历和连续天数，并在刷新后保留', async ({ page }) => {
    await page.getByLabel('PIN 密码').fill('1234')
    await page.getByLabel('确认 PIN').fill('1234')
    await page.getByRole('button', { name: '进入 Taoxi 日记' }).click()

    if (test.info().project.name === 'mobile') {
      await page.getByRole('button', { name: '打开导航' }).click()
    }

    const today = await page.evaluate(() => {
      const date = new Date()
      const month = String(date.getMonth() + 1).padStart(2, '0')
      const day = String(date.getDate()).padStart(2, '0')
      return `${date.getFullYear()}-${month}-${day}`
    })

    await page.getByRole('button', { name: '打卡签到' }).click()
    await expect(page.getByRole('button', { name: '已经签到' })).toBeVisible()
    await expect(page.locator(`[title="${today}"] svg`)).toBeVisible()
    await expect(page.locator('.sidebar-streak strong')).toHaveText('1')

    await page.reload()
    await page.getByLabel('PIN 密码').fill('1234')
    await page.getByRole('button', { name: '解锁' }).click()
    await expect(page.getByRole('button', { name: '已经签到' })).toBeVisible()
    await expect(page.locator('.sidebar-streak strong')).toHaveText('1')
  })
})
