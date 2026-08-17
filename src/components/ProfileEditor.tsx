import { useEffect, useState } from 'react'
import { Button } from './Button'
import { Card } from './Card'
import { Icon } from './Icons'
import type { AppSettings } from '../domain/product'
import { deleteLocalImage, saveLocalImage, useLocalImage } from '../services/localImage'

export function ProfileEditor({ settings, onSave, copy }: { settings: AppSettings; onSave: (patch: Partial<AppSettings>) => Promise<void>; copy: (key: 'nickname' | 'welcomeMessage' | 'save') => string }) {
  const [nickname, setNickname] = useState(settings.profileName)
  const [welcome, setWelcome] = useState(settings.welcomeMessage)
  const [avatarId, setAvatarId] = useState(settings.profileAvatar)
  const [avatarScale, setAvatarScale] = useState(settings.profileAvatarScale ?? 1)
  const [message, setMessage] = useState('')
  const avatarUrl = useLocalImage(avatarId)
  useEffect(() => { setNickname(settings.profileName); setWelcome(settings.welcomeMessage); setAvatarId(settings.profileAvatar); setAvatarScale(settings.profileAvatarScale ?? 1) }, [settings.profileName, settings.welcomeMessage, settings.profileAvatar, settings.profileAvatarScale])
  const save = async () => { await onSave({ profileName: nickname.trim() || 'Taoxi', welcomeMessage: welcome.trim() || '欢迎回来，今天也好好生活。', profileAvatar: avatarId, profileAvatarScale: avatarScale }); setMessage('个人资料已保存') }
  const upload = async (file?: File) => { if (!file) return; try { const nextId = await saveLocalImage(file); await onSave({ profileAvatar: nextId }); await deleteLocalImage(avatarId); setAvatarId(nextId); setMessage('头像已保存到本地') } catch (error) { setMessage(error instanceof Error ? error.message : '头像保存失败') } }
  const removeAvatar = async () => { await deleteLocalImage(avatarId); await onSave({ profileAvatar: undefined }); setAvatarId(undefined); setMessage('头像已移除') }
  return <Card className="profile-editor"><div className="card-header"><div className="card-title"><Icon name="user" size={19} /><h2>个人资料</h2></div><span className="source-tag">本地保存</span></div><div className="profile-editor-top"><span className="profile-editor-avatar">{avatarUrl ? <img src={avatarUrl} alt="当前头像" style={{ transform: `scale(${avatarScale})` }} /> : <Icon name="user" size={30} />}</span><div><strong>{settings.profileName}</strong><p className="muted">头像支持 JPG、PNG，数据只保存在当前设备。</p><div className="form-actions profile-image-actions"><label className="button button-quiet"><Icon name="image" size={15} /><span>更换头像</span><input hidden type="file" accept="image/jpeg,image/png" onChange={(event) => void upload(event.target.files?.[0])} /></label>{avatarId && <Button onClick={() => void removeAvatar()} icon={<Icon name="trash" size={15} />}>移除</Button>}</div></div></div>{avatarUrl && <div className="field avatar-scale-field"><label htmlFor="avatar-scale">头像缩放 <output>{Math.round(avatarScale * 100)}%</output></label><input id="avatar-scale" type="range" min="1" max="2" step="0.05" value={avatarScale} onChange={(event) => setAvatarScale(Number(event.target.value))} /></div>}<div className="field"><label htmlFor="nickname">{copy('nickname')}</label><input id="nickname" value={nickname} maxLength={30} onChange={(event) => setNickname(event.target.value)} /></div><div className="field"><label htmlFor="welcome">{copy('welcomeMessage')}</label><textarea id="welcome" value={welcome} maxLength={120} onChange={(event) => setWelcome(event.target.value)} /></div><div className="form-actions"><Button tone="primary" onClick={() => void save()}>{copy('save')}</Button></div>{message && <div className="notice" role="status">{message}</div>}</Card>
}
