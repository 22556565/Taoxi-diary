import { useState, type ReactNode } from 'react'
import { Button } from './Button'
import { Icon } from './Icons'
import type { AppSettings } from '../domain/product'
import { deleteLocalImage, saveLocalImage, useLocalImage } from '../services/localImage'

export function AppIconEditor({ settings, onSave }: { settings: AppSettings; onSave: (patch: Partial<AppSettings>) => Promise<void> }) {
  const [message, setMessage] = useState('')
  const iconUrl = useLocalImage(settings.appIconId)
  const upload = async (file?: File) => {
    if (!file) return
    try {
      const nextId = await saveLocalImage(file)
      const previousId = settings.appIconId
      await onSave({ appIconId: nextId })
      await deleteLocalImage(previousId)
      setMessage('应用图标已保存到本地')
    } catch (error) {
      setMessage(error instanceof Error ? error.message : '应用图标保存失败')
    }
  }
  const remove = async () => {
    await deleteLocalImage(settings.appIconId)
    await onSave({ appIconId: undefined })
    setMessage('已恢复默认图标')
  }
  return <CardLike><div className="card-header"><div className="card-title"><Icon name="image" size={19} /><h2>应用图标</h2></div><span className="source-tag">本地保存</span></div><div className="app-icon-editor"><span className="app-icon-preview">{iconUrl ? <img src={iconUrl} alt="当前应用图标" /> : <Icon name="quote" size={26} />}</span><div><p className="muted">支持 JPG、PNG。仅更换网页顶部的应用图标。</p><div className="form-actions profile-image-actions"><label className="button button-quiet"><Icon name="image" size={15} /><span>更换图标</span><input hidden type="file" accept="image/jpeg,image/png" onChange={(event) => void upload(event.target.files?.[0])} /></label>{settings.appIconId && <Button onClick={() => void remove()} icon={<Icon name="trash" size={15} />}>恢复默认</Button>}</div></div></div>{message && <div className="notice" role="status">{message}</div>}</CardLike>
}

function CardLike({ children }: { children: ReactNode }) {
  return <section className="card">{children}</section>
}
