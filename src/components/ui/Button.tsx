import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { cn } from '@/lib/utils'

type Variant = 'primary' | 'secondary' | 'outline' | 'ghost'
type Size = 'sm' | 'md' | 'lg'

const variantClasses: Record<Variant, string> = {
  primary:
    'bg-navy-950 text-white hover:bg-navy-900 shadow-sm hover:shadow-card focus-visible:outline-data-blue',
  secondary:
    'bg-white text-navy-950 border border-line hover:border-data-blue hover:text-data-blue shadow-sm',
  outline:
    'bg-transparent text-white border border-white/60 hover:bg-white/10',
  ghost: 'bg-transparent text-navy-950 hover:bg-navy-950/5',
}

const sizeClasses: Record<Size, string> = {
  sm: 'text-sm px-4 py-2 gap-1.5',
  md: 'text-sm px-5 py-2.5 gap-2',
  lg: 'text-base px-6 py-3.5 gap-2',
}

const base =
  'inline-flex items-center justify-center rounded-full font-semibold transition-colors duration-150 disabled:opacity-50 disabled:pointer-events-none whitespace-nowrap'

interface CommonProps {
  variant?: Variant
  size?: Size
  className?: string
  children: ReactNode
  icon?: ReactNode
  iconPosition?: 'left' | 'right'
  onClick?: () => void
}

type ButtonAsButton = CommonProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, keyof CommonProps> & { to?: undefined; href?: undefined }
type ButtonAsLink = CommonProps & { to: string; href?: undefined }
type ButtonAsAnchor = CommonProps &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, keyof CommonProps | 'href'> & { href: string; to?: undefined }

type ButtonProps = ButtonAsButton | ButtonAsLink | ButtonAsAnchor

export function Button(props: ButtonProps) {
  const {
    variant = 'primary',
    size = 'md',
    className,
    children,
    icon,
    iconPosition = 'right',
    to,
    href,
    ...rest
  } = props as CommonProps & { to?: string; href?: string } & Record<string, unknown>

  const classes = cn(base, variantClasses[variant], sizeClasses[size], className)
  const content = (
    <>
      {icon && iconPosition === 'left' && <span className="shrink-0">{icon}</span>}
      <span>{children}</span>
      {icon && iconPosition === 'right' && <span className="shrink-0">{icon}</span>}
    </>
  )

  if (to) {
    return (
      <Link to={to} className={classes} {...(rest as Omit<ButtonAsLink, keyof CommonProps | 'to' | 'href'>)}>
        {content}
      </Link>
    )
  }
  if (href) {
    const anchorRest = rest as AnchorHTMLAttributes<HTMLAnchorElement>
    return (
      <a
        href={href}
        target={anchorRest.target}
        rel={anchorRest.target === '_blank' ? (anchorRest.rel ?? 'noopener noreferrer') : anchorRest.rel}
        className={classes}
        {...anchorRest}
      >
        {content}
      </a>
    )
  }
  const buttonRest = rest as ButtonHTMLAttributes<HTMLButtonElement>
  return (
    <button type={buttonRest.type ?? 'button'} className={classes} {...buttonRest}>
      {content}
    </button>
  )
}
