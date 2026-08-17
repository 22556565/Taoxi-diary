import type { ReactNode } from 'react'
import { Button } from './Button'
import { Icon } from './Icons'

export function ModalShell({ title, eyebrow = 'Taoxi日记', onClose, children, className = '' }: { title: string; eyebrow?: string; onClose: () => void; children: ReactNode; className?: string }) {
  return <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}><section className={`modal-card ${className}`} role="dialog" aria-modal="true" aria-labelledby="modal-shell-title"><div className="modal-header"><div><p className="eyebrow">{eyebrow}</p><h2 id="modal-shell-title">{title}</h2></div><Button aria-label={`关闭${title}`} icon={<Icon name="close" size={18} />} onClick={onClose} /></div>{children}</section></div>
}
