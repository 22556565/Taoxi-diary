import type { ButtonHTMLAttributes, ReactNode } from 'react'

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & { tone?: 'primary' | 'quiet' | 'danger'; icon?: ReactNode }

export function Button({ tone = 'quiet', icon, children, className = '', ...props }: ButtonProps) {
  return <button className={`button button-${tone} ${className}`} {...props}>{icon}{children && <span>{children}</span>}</button>
}
