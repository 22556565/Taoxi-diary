import { Icon } from './Icons'
import type { AppSettings } from '../domain/product'
import { useLocalImage } from '../services/localImage'

export function SidebarProfile({ settings, onEdit }: { settings: AppSettings; onEdit: () => void }) {
  const avatarUrl = useLocalImage(settings.profileAvatar)
  const avatarScale = settings.profileAvatarScale ?? 1
  return <button className="header-profile" type="button" onClick={onEdit} aria-label="打开个人资料">
    <span className="header-profile-avatar">{avatarUrl ? <img src={avatarUrl} alt="" style={{ transform: `scale(${avatarScale})` }} /> : <Icon name="user" size={20} />}</span>
    <span className="header-profile-copy"><strong>{settings.profileName}</strong><small>个人资料</small></span>
    <Icon name="pen" size={15} />
  </button>
}
