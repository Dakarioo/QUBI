import { lazy, Suspense } from 'react'
import { Header, Footer } from '../components/Site'
import { currentPage, route } from './navigation'

const Home = lazy(() => import('../pages/Home'))
const Studio = lazy(() => import('../pages/Studio'))
const Library = lazy(() => import('../pages/Library'))
const Batch = lazy(() => import('../pages/Batch'))
const FAQ = lazy(() => import('../pages/Info').then((m) => ({ default: m.FAQ })))
const Privacy = lazy(() => import('../pages/Info').then((m) => ({ default: m.Privacy })))
const routes = {
  '/': [Home, 'Générateur de QR codes gratuits'],
  '/studio': [Studio, 'QR Studio'],
  '/library': [Library, 'Bibliothèque'],
  '/batch': [Batch, 'Génération en masse'],
  '/faq': [FAQ, 'Questions fréquentes'],
  '/privacy': [Privacy, 'Confidentialité'],
} as const
const page = currentPage(location.pathname)
const [Content, title] = page ? routes[page] : [null, 'Page introuvable']
if (import.meta.env.DEV) document.title = title + ' — QUBI'

export function App() {
  return (
    <>
      <a className="skip" href="#main">
        Aller au contenu
      </a>
      <Header page={page} />
      <main id="main" tabIndex={-1}>
        <Suspense
          fallback={
            <div className="loading" role="status">
              Chargement…
            </div>
          }
        >
          {Content ? (
            <Content />
          ) : (
            <div className="wrap section">
              <h1>Page introuvable.</h1>
              <a href={route('/')}>Retour à l’accueil</a>
            </div>
          )}
        </Suspense>
      </main>
      <Footer />
    </>
  )
}
