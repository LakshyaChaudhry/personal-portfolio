import { Link } from 'react-router-dom'
import type { ReactNode } from 'react'
import type { CardFace, CardLink } from '@/data/projects'

const order: readonly CardLink['label'][] = ['Paper', 'Code', 'Writeup']

export function SmartLink({ link, label, children }: { link: CardLink; label?: string; children: ReactNode }) {
  return link.external ? (
    <a href={link.href} aria-label={label}>{children}</a>
  ) : (
    <Link to={link.href} aria-label={label}>{children}</Link>
  )
}

/** The rust "Paper  Code  Writeup" line under a title. */
export default function CardLinks({ face, children }: { face: CardFace; children?: ReactNode }) {
  const links = [face.activation, ...face.links].sort((a, b) => order.indexOf(a.label) - order.indexOf(b.label))
  return (
    <div className="links">
      {children}
      {links.map((link) => (
        <SmartLink key={link.label} link={link} label={`${link.label}: ${face.title}`}>
          {link.label}
        </SmartLink>
      ))}
    </div>
  )
}
