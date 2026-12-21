import { useEffect } from 'react'
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  LockKeyhole,
  Infinity as Forever,
  ScanLine,
  Download,
  MousePointer2,
  ShieldCheck,
  UserRoundCheck,
  FileDown,
  Globe,
} from 'lucide-react'
import { asset, repo, route } from '../app/navigation'
import { Action } from '../components/Site'
import { Questions } from '../components/Questions'
import { formats } from '../components/formats'
import { kinds } from '../features/qr-generator/model'
import mascot from '../assets/hello.svg?inline'
import '../styles/home.css'

function HeroArt() {
  return (
    <div className="hero-art">
      <div className="art-dots" aria-hidden="true" />
      <svg className="squiggle" viewBox="0 0 145 116" aria-hidden="true">
        <path
          d="M5 10c6 58 84 73 78 33C77 6 21 86 130 94m-21-26 24 27-32 15"
          fill="none"
          stroke="currentColor"
          strokeWidth="5.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <div className="slab" aria-hidden="true" />
      <a
        className="demoTicket"
        href={repo}
        aria-label="QR de démo · Ouvrir le dépôt GitHub Dakarioo/QUBI"
        title="Démo · github.com/Dakarioo/QUBI"
      >
        <img
          src={asset('art/demo.svg')}
          width="592"
          height="592"
          alt="QR code de démonstration vers le dépôt GitHub de QUBI"
        />
        <div>
          <img src={asset('logos/horizontal.svg')} alt="QUBI" />
          <span>
            QR de démo <ArrowUpRight />
          </span>
        </div>
      </a>
      <div className="stamp" aria-hidden="true">
        <svg viewBox="0 0 100 100">
          <ellipse cx="42" cy="43" rx="3.6" ry="8" />
          <ellipse cx="58" cy="43" rx="3.6" ry="8" />
          <path
            d="M34 55Q50 77 66 55"
            stroke="currentColor"
            strokeWidth="4"
            fill="none"
            strokeLinecap="round"
          />
        </svg>
      </div>
      <img className="heroBuddy" alt="" src={mascot} />
      <svg className="sparkle" viewBox="0 0 95 92" aria-hidden="true">
        <path
          d="M36 9Q38 44 66 46 39 48 36 83 32 48 5 46 32 44 36 9Z"
          fill="var(--lime)"
          stroke="currentColor"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        <path d="M73 1Q74 20 89 21 74 23 73 43 70 23 56 21 70 19 73 1Z" />
      </svg>
    </div>
  )
}
function Hero() {
  return (
    <section className="hero wrap" aria-labelledby="headline">
      <div className="heroCopy">
        <h1 id="headline" lang="en">
          <span className="shout">
            Make it.
            <svg viewBox="0 0 70 68" aria-hidden="true">
              <path
                d="M9 35 15 7M27 44 52 16M38 60 65 53"
                stroke="currentColor"
                strokeWidth="8"
                strokeLinecap="round"
              />
            </svg>
          </span>
          <br />
          Scan it.
          <br />
          <span className="marked">Keep it.</span>
        </h1>
        <p>Crée tes QR codes gratuitement, sans compte et sans expiration imposée par QUBI.</p>
        <div className="heroActions">
          <Action />
          <Action secondary href="#fonctionnalites">
            Découvrir QUBI
          </Action>
        </div>
      </div>
      <HeroArt />
    </section>
  )
}
const promises = [
  [Check, '100 % gratuit'],
  [UserRoundCheck, 'Sans inscription'],
  [LockKeyhole, 'Génération locale'],
  [Forever, 'Sans expiration'],
  [FileDown, 'PNG · SVG · PDF'],
] as const
function Ribbon() {
  return (
    <div className="ribbon">
      <div className="wrap">
        {promises.map(([Icon, label]) => (
          <div key={label}>
            <Icon />
            {label}
          </div>
        ))}
      </div>
    </div>
  )
}
function Intro() {
  return (
    <section className="section why wrap" id="fonctionnalites" tabIndex={-1}>
      <div className="whyTitle">
        <h2>
          Pourquoi <span className="marked">QUBI ?</span>
        </h2>
        <p>
          Un lien sur une affiche, le Wi-Fi à l’entrée du café ou tes coordonnées sur une carte. Un seul
          Studio pour tous tes supports.
        </p>
      </div>
      <div className="perks" data-enter="">
        <div>
          <MousePointer2 />
          <h3>Simple dès le départ.</h3>
          <p>
            Choisis un format, remplis les champs et génère ton code. C’est gratuit, sans compte et sans
            formulaire d’inscription.
          </p>
        </div>
        <div>
          <Globe />
          <h3>Un chemin direct.</h3>
          <p>
            Ton QR statique contient l’adresse que tu as saisie. Aucune redirection par QUBI ne
            s’intercale au moment du scan.
          </p>
        </div>
        <div>
          <FileDown />
          <h3>Prêt à partager.</h3>
          <p>
            Choisis tes couleurs, tes formes et ton logo. Vérifie le résultat dans le Studio avant de
            l’imprimer.
          </p>
        </div>
      </div>
    </section>
  )
}
const steps = [
  [
    MousePointer2,
    'Choisis ton contenu.',
    'Un lien, du texte ou un contact ? Le formulaire s’adapte à ton choix.',
  ],
  [
    ScanLine,
    'Génère ton QR code.',
    'Renseigne tes données, choisis la correction d’erreur et vérifie ton aperçu.',
  ],
  [
    Download,
    'Télécharge et utilise-le.',
    'Exporte en PNG, SVG ou PDF. Teste le résultat avant de le partager ou de l’imprimer.',
  ],
] as const
function Steps() {
  return (
    <section className="steps">
      <div className="wrap section">
        <h2>Comment ça marche ?</h2>
        <ol data-enter="">
          {steps.map(([Icon, title, description], i) => (
            <li key={title}>
              <div className="stepArt">
                <span>0{i + 1}</span>
                <Icon />
                {i !== 2 && <ArrowRight className="stepArrow" />}
              </div>
              <h3>{title}</h3>
              <p>{description}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
function Possibilities() {
  return (
    <section className="section possibilities wrap">
      <div>
        <h2>
          Sept
          <br />
          <span className="marked">possibilités.</span>
        </h2>
        <p>Choisis un format pour l’ouvrir dans le QR Studio.</p>
        <div className="miniPrint" aria-hidden="true">
          <img src={asset('art/bold.svg')} alt="" />
          <img src={asset('logos/symbol.svg')} alt="" />
        </div>
      </div>
      <div className="formatList" data-enter="">
        {kinds.map((k) => {
          const [Icon, label, description] = formats[k]
          return (
            <a key={k} href={route('/studio', '?type=' + k)}>
              <Icon />
              <b>{label}</b>
              <span>{description}</span>
              <ArrowUpRight />
            </a>
          )
        })}
      </div>
    </section>
  )
}
function Trust() {
  return (
    <div className="trust">
      <section>
        <Forever />
        <h2 lang="en">Built to last.</h2>
        <p>
          Ton QR statique garde son contenu, même si QUBI devient indisponible. Nous n’imposons aucune
          date d’expiration. Pour un lien, la page de destination doit rester accessible.
        </p>
        <a href={route('/faq')}>
          Comprendre les QR statiques <ArrowUpRight />
        </a>
      </section>
      <section>
        <ShieldCheck />
        <h2 lang="en">Privacy first.</h2>
        <p>
          Ton navigateur génère le code sans envoyer tes données à un serveur. QUBI ne suit aucun scan.
          Pense à ce que tu partages, car toute personne qui scanne le code peut en lire le contenu.
        </p>
        <a href={route('/privacy')}>
          Tes données et QUBI <ArrowUpRight />
        </a>
      </section>
    </div>
  )
}
export default function Home() {
  useEffect(() => {
    if (location.hash === '#fonctionnalites') {
      const section = document.getElementById('fonctionnalites')
      section?.focus({ preventScroll: true })
      section?.scrollIntoView()
    }
    if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches)
      return
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('arrived')
            observer.unobserve(entry.target)
          }
        }),
      { threshold: 0.12 },
    )
    document.querySelectorAll('[data-enter]').forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [])
  return (
    <>
      <Hero />
      <Ribbon />
      <Intro />
      <Steps />
      <Possibilities />
      <Trust />
      <section className="section wrap info homeFaq">
        <div>
          <h2>
            Questions
            <br />
            fréquentes.
          </h2>
          <a href={route('/faq')}>
            Ouvrir la FAQ <ArrowUpRight />
          </a>
        </div>
        <Questions />
      </section>
      <section className="closing">
        <div className="wrap">
          <h2>À toi de jouer !</h2>
          <Action />
        </div>
      </section>
    </>
  )
}
