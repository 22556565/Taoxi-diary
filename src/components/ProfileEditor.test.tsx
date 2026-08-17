import 'fake-indexeddb/auto'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { ProfileEditor } from './ProfileEditor'
import { db } from '../data/db'
import type { AppSettings } from '../domain/product'

const settings: AppSettings = {
  id: 'app-settings', createdAt: 1, updatedAt: 1, language: 'zh', theme: 'wechat', darkMode: false,
  welcomeMessage: '欢迎回来', lockMinutes: 30, profileName: 'Taoxi',
}

describe('profile editor', () => {
  it('saves an edited nickname and welcome message', async () => {
    const onSave = vi.fn().mockResolvedValue(undefined)
    render(<ProfileEditor settings={settings} onSave={onSave} copy={(key) => ({ nickname: '昵称', welcomeMessage: '欢迎语', save: '保存' }[key])} />)
    fireEvent.change(screen.getByLabelText('昵称'), { target: { value: '小桃' } })
    fireEvent.change(screen.getByLabelText('欢迎语'), { target: { value: '今天也要好好生活。' } })
    fireEvent.click(screen.getByRole('button', { name: '保存' }))
    await waitFor(() => expect(onSave).toHaveBeenCalledWith({ profileName: '小桃', welcomeMessage: '今天也要好好生活。', profileAvatar: undefined }))
    expect(screen.getByRole('status')).toHaveTextContent('个人资料已保存')
  })

  it('stores a valid JPG avatar in the local image table', async () => {
    await db.images.clear()
    const onSave = vi.fn().mockResolvedValue(undefined)
    render(<ProfileEditor settings={settings} onSave={onSave} copy={(key) => ({ nickname: '昵称', welcomeMessage: '欢迎语', save: '保存' }[key])} />)
    const input = screen.getByLabelText('更换头像') as HTMLInputElement
    fireEvent.change(input, { target: { files: [new File(['avatar'], 'avatar.jpg', { type: 'image/jpeg' })] } })
    await waitFor(async () => expect(await db.images.count()).toBe(1))
    expect(onSave).toHaveBeenCalledWith(expect.objectContaining({ profileAvatar: expect.stringContaining('image-') }))
    expect(screen.getByRole('status')).toHaveTextContent('头像已保存到本地')
  })
})
