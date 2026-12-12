import type { ReactNode } from 'react'
import type { NomIconeGuide } from '../../content/guide/types'

/** Icônes au trait du guide (maquettes du 12/12/2026), `currentColor`, décoratives. */
const TRAITS: Record<Exclude<NomIconeGuide, 'aa'>, ReactNode> = {
  livre: (
    <>
      <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z" />
      <path d="M4 20.5A2.5 2.5 0 0 1 6.5 18H20v3H6.5A2.5 2.5 0 0 1 4 20.5z" />
    </>
  ),
  crayon: (
    <>
      <path d="M4 20h4L19 9l-4-4L4 16z" />
      <path d="M13.5 6.5l4 4" />
    </>
  ),
  calendrier: (
    <>
      <rect x="3.5" y="5" width="17" height="15" rx="2" />
      <path d="M3.5 10h17M8 3v4M16 3v4M8 14h3" />
    </>
  ),
  ecran: (
    <>
      <rect x="3" y="4" width="18" height="12" rx="1.5" />
      <path d="M12 16v4M8 20h8" />
      <path d="M10 8.5l4 1.5-4 1.5z" fill="currentColor" />
    </>
  ),
  courbe: (
    <>
      <path d="M3 20h18M4 21V3" />
      <path d="M6 17c3-9 6-11 8-7s3 4 6-2" />
    </>
  ),
  cube: (
    <>
      <path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z" />
      <path d="M12 12l8-4.5M12 12v9M12 12L4 7.5" />
    </>
  ),
  copie: (
    <>
      <path d="M7 3h7l5 5v13H7z" />
      <path d="M14 3v5h5M10 12h6M10 15.5h6M10 19h3" />
    </>
  ),
  imprimante: (
    <>
      <path d="M7 8V3h10v5" />
      <rect x="3" y="8" width="18" height="9" rx="2" />
      <path d="M7 14h10v7H7z" />
    </>
  ),
  classes: (
    <>
      <circle cx="9" cy="8" r="3" />
      <path d="M3.5 19c.8-3.4 3-5 5.5-5s4.7 1.6 5.5 5" />
      <circle cx="17" cy="9" r="2.4" />
      <path d="M15.5 14.2c2.3-.3 4.3 1 5 4.3" />
    </>
  ),
  qr: (
    <>
      <rect x="3" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" />
      <path d="M14 14h3v3h-3zM20 14v1M17 20h4M20 17v3" />
    </>
  ),
  dossier: <path d="M3 6.5A1.5 1.5 0 0 1 4.5 5H9l2 2.5h8.5A1.5 1.5 0 0 1 21 9v9.5a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 18.5z" />,
  reglage: (
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M5.5 18.5l1.7-1.7M16.8 7.2l1.7-1.7" />
    </>
  ),
  cartes: (
    <>
      <rect x="3" y="6" width="13" height="15" rx="2" />
      <path d="M8 3h11a2 2 0 0 1 2 2v13M7 12h5M7 15.5h3" />
    </>
  ),
  boussole: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M15.5 8.5l-2 5-5 2 2-5z" />
    </>
  ),
  eleve: (
    <>
      <circle cx="12" cy="8" r="3.5" />
      <path d="M5 20c1-4 4-6 7-6s6 2 7 6" />
    </>
  ),
  prof: (
    <>
      <rect x="3" y="4" width="18" height="12" rx="1.5" />
      <path d="M7 20h10M12 16v4M7 9h6" />
    </>
  ),
  fiche: (
    <>
      <path d="M6 3h12v18H6z" />
      <path d="M9 8h6M9 12h6M9 16h3" />
    </>
  ),
  tableau: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="1.5" />
      <path d="M3 9h18M9 4v16M15 9v11" />
    </>
  ),
  partage: (
    <>
      <circle cx="6" cy="12" r="2.5" />
      <circle cx="18" cy="6" r="2.5" />
      <circle cx="18" cy="18" r="2.5" />
      <path d="M8.2 10.8l7.6-3.6M8.2 13.2l7.6 3.6" />
    </>
  ),
  liste: <path d="M9 6h11M9 12h11M9 18h11M4 5v3M3.5 12h1.5l-1.5 2h1.5M4 17h.5a.75.75 0 0 1 0 1.5H4h.5a.75.75 0 0 1 0 1.5H4" />,
  'haut-parleur': (
    <>
      <path d="M4 9.5h3.5L12 6v12l-4.5-3.5H4z" />
      <path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" />
    </>
  ),
  annonce: (
    <>
      <path d="M4 10v4h3l7 4V6L7 10z" />
      <path d="M17.5 9.5a3.5 3.5 0 0 1 0 5" />
    </>
  ),
  loupe: (
    <>
      <circle cx="11" cy="11" r="6.5" />
      <path d="M16 16l4.5 4.5" />
    </>
  ),
} as Record<Exclude<NomIconeGuide, 'aa'>, ReactNode>

export function IconeGuide({ nom, taille = 22 }: { nom: NomIconeGuide | 'loupe'; taille?: number }) {
  if (nom === 'aa') {
    return (
      <svg width={taille + 2} height={taille} viewBox="0 0 26 22" aria-hidden="true" focusable="false">
        <text x="1" y="17" fontFamily="Fraunces, Georgia, serif" fontWeight="700" fontSize="17" fill="currentColor">
          A
        </text>
        <text x="13.5" y="17" fontFamily="Fraunces, Georgia, serif" fontWeight="700" fontSize="12" fill="currentColor">
          a
        </text>
      </svg>
    )
  }
  return (
    <svg width={taille} height={taille} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      {(TRAITS as Record<string, ReactNode>)[nom]}
    </svg>
  )
}
