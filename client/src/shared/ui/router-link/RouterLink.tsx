import { Link, type LinkProps } from '@gravity-ui/uikit'
import type { MouseEvent } from 'react'
import { useHref, useLinkClickHandler } from 'react-router-dom'

type RouterLinkProps = Omit<LinkProps, 'href'> & { to: string }

export function RouterLink({ to, onClick, ...props }: RouterLinkProps) {
  const href = useHref(to)
  const handleClick = useLinkClickHandler<HTMLAnchorElement>(to)

  return (
    <Link
      {...props}
      href={href}
      onClick={(event: MouseEvent<HTMLAnchorElement>) => {
        onClick?.(event)
        if (!event.defaultPrevented) handleClick(event)
      }}
    />
  )
}
