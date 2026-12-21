import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { ArrowDown, ArrowUpRight, Menu, X, ShieldCheck } from 'lucide-react'
import { asset, route, links, repo, type Page } from '../app/navigation'

export function Action({
  href = route('/studio'),
  children = 'Créer mon QR code',
  secondary = false,
}: {
  href?: string
  children?: ReactNode
  secondary?: boolean
}) {
  return (
    <a className={'action' + (secondary ? ' secondary' : '')} href={href}>
      {children}
      {secondary ? <ArrowDown /> : <ArrowUpRight />}
    </a>
  )
}
function Brand() {
  return (
    <a href={route('/')} className="brand" aria-label="QUBI · Accueil">
      <img src={asset('logos/horizontal.svg')} alt="QUBI" width="455" height="107" />
    </a>
  )
}
function Nav({ page, close }: { page?: Page; close?: () => void }) {
  return (
    <nav aria-label={close ? 'Menu mobile' : 'Navigation principale'}>
      {links.map(([href, label, fragment]) => (
        <a
          href={route(href, fragment)}
          key={label}
          onClick={close}
          aria-current={!fragment && page === href ? 'page' : undefined}
        >
          {label}
        </a>
      ))}
    </nav>
  )
}
function MobileMenu({ page, close }: { page?: Page; close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  useLayoutEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    const large = matchMedia('(min-width: 861px)')
    const handle = () => {
      if (large.matches) close()
    }
    large.addEventListener('change', handle)
    return () => {
      large.removeEventListener('change', handle)
      dialog.close()
    }
  }, [close])
  return (
    <dialog
      ref={ref}
      id="menu"
      aria-label="Menu"
      className="mobileMenu"
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close()
      }}
    >
      <div>
        <div className="menuHead">
          <Brand />
          <button onClick={close} aria-label="Fermer le menu" className="iconBtn">
            <X />
          </button>
        </div>
        <Nav page={page} close={close} />
        <a className="privacyLink" href={route('/privacy')}>
          <ShieldCheck />
          Confidentialité
        </a>
      </div>
    </dialog>
  )
}
export function Header({ page }: { page?: Page }) {
  const [show, toggle] = useState(false)
  return (
    <header className="siteHead">
      <div className="wrap">
        <Brand />
        <Nav page={page} />
        <div className="headActions">
          {page === '/studio' || page === '/library' || page === '/batch' ? (
            <a className="privacyLink" href={route('/privacy')}>
              <ShieldCheck />
              100 % local
            </a>
          ) : (
            <Action>Créer mon QR</Action>
          )}
          <button
            type="button"
            className="menuTrigger iconBtn"
            aria-haspopup="dialog"
            aria-expanded={show}
            aria-label="Ouvrir le menu"
            onClick={() => toggle(true)}
          >
            <Menu />
          </button>
        </div>
        {show && <MobileMenu page={page} close={() => toggle(false)} />}
      </div>
    </header>
  )
}
export function Footer() {
  return (
    <footer className="siteFoot">
      <div className="wrap">
        <div className="footTop">
          <div>
            <Brand />
            <strong>Make it. Scan it. Keep it.</strong>
          </div>
          <nav aria-label="Pied de page">
            <a href={route('/')}>Accueil</a>
            <a href={route('/studio')}>QR Studio</a>
            <a href={route('/library')}>Bibliothèque</a>
            <a href={route('/batch')}>Génération en masse</a>
            <a href={route('/', '#fonctionnalites')}>Fonctionnalités</a>
            <a href={route('/faq')}>FAQ</a>
            <a href={route('/privacy')}>Confidentialité</a>
          </nav>
        </div>
        <div className="footBottom">
          <span>QR statiques · Génération locale · PNG, SVG et PDF</span>
          <a href={repo} rel="noreferrer">
            GitHub <ArrowUpRight />
          </a>
        </div>
      </div>
    </footer>
  )
}
