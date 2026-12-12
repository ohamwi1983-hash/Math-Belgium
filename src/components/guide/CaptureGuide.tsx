import type { CSSProperties } from 'react'
import { CAPTURES } from '../../content/guide'
import type { CaptureFiche, PastilleFiche, RepereCapture } from '../../content/guide/types'
import { nb } from './TexteGuide'

const borne = (v: number, min = 0, max = 100) => Math.min(max, Math.max(min, v))

function coin(r: RepereCapture, c: PastilleFiche['coin']): [number, number] {
  switch (c) {
    case 'haut-droite':
      return [r.x + r.l, r.y]
    case 'bas-gauche':
      return [r.x, r.y + r.h]
    case 'bas-droite':
      return [r.x + r.l, r.y + r.h]
    case 'centre':
      return [r.x + r.l / 2, r.y + r.h / 2]
    default:
      return [r.x, r.y]
  }
}

/**
 * Capture d'une fiche, avec ses pastilles numérotées posées EN HTML par-dessus l'image (jamais incrustées) : chaque
 * pastille renvoie à une étape et se place sur un repère mesuré par `scripts/guide/capturer.mjs` (`captures.ts`).
 * Image WebP chargée à la demande (`loading="lazy"`), jamais précachée.
 */
export function CaptureFicheVue({ c, prioritaire = false }: { c: CaptureFiche; prioritaire?: boolean }) {
  const cap = CAPTURES[c.capture]
  if (!cap) return null
  const portrait = cap.hauteur > cap.largeur
  const style: CSSProperties = { aspectRatio: `${cap.largeur} / ${cap.hauteur}` }
  return (
    <figure className={`gd-capture${portrait ? ' portrait' : ''}`}>
      <div className="gd-cadre" style={style}>
        <img src={`/guide/${cap.fichier}`} width={cap.largeur} height={cap.hauteur} alt={nb(c.legende)} loading={prioritaire ? 'eager' : 'lazy'} decoding="async" />
        {(c.pastilles ?? []).map((p, i) => {
          const r = cap.reperes[p.repere]
          if (!r) return null
          const [x, y] = coin(r, p.coin)
          return (
            <span key={i} aria-hidden="true">
              {p.cadre !== false && (
                <span
                  className="gd-cible"
                  style={{ left: `${borne(r.x)}%`, top: `${borne(r.y)}%`, width: `${borne(r.l, 0, 100 - borne(r.x))}%`, height: `${borne(r.h, 0, 100 - borne(r.y))}%` }}
                />
              )}
              <span className="gd-pastille" style={{ left: `${borne(x, 3, 97)}%`, top: `${borne(y, 3, 97)}%` }}>
                {p.n}
              </span>
            </span>
          )
        })}
      </div>
      <figcaption>{nb(c.legende)}</figcaption>
    </figure>
  )
}

/**
 * Vignette (catalogue, domaine déplié) : une capture, recadrée au besoin. `cadre` = [x, y, largeur] en % de l'image ;
 * `rapport` = hauteur / largeur du cadre affiché.
 */
export function VignetteGuide({ capture, cadre, rapport, legende, className = '' }: { capture: string; cadre?: [number, number, number]; rapport: number; legende?: string; className?: string }) {
  const cap = CAPTURES[capture]
  if (!cap) return null
  const [x, y, l] = cadre ?? [0, 0, 100]
  // Image affichée à 100 / l fois la largeur du cadre ; décalages en % du cadre.
  const k = 100 / l
  const hautImage = (k * cap.hauteur) / cap.largeur / rapport // hauteur de l'image en « hauteurs de cadre »
  return (
    <figure className={`gc-vig ${className}`}>
      <div className="gd-cadre gd-cadre-recadre" style={{ aspectRatio: `1 / ${rapport}` }}>
        <img
          src={`/guide/${cap.fichier}`}
          width={cap.largeur}
          height={cap.hauteur}
          alt={legende ? nb(legende) : ''}
          loading="lazy"
          decoding="async"
          style={{ width: `${k * 100}%`, left: `${-x * k}%`, top: `${-(y / 100) * hautImage * 100}%` }}
        />
      </div>
      {legende && (
        <figcaption>
          {nb(legende)} <span className="gd-reel">· capture réelle</span>
        </figcaption>
      )}
    </figure>
  )
}
