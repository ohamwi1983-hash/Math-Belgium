import { useId, useRef } from 'react'
import { COULEURS_STYLO } from './BarreOutils'
import { COULEURS_AIRES_CHOIX, COULEURS_COURBES_PLUS, dasharrayTrait, NOMS_STYLES_TRAIT, pourcentOpacite, STYLES_TRAIT, styleTraitDe } from '../../lib/projection/stylesTrait'
import type { StyleTrait } from '../../lib/projection/stylesTrait'
import './styles-trait.css'

/**
 * Choix des couleurs et des styles de trait de la projection (15/12/2026, `lib/projection/stylesTrait.ts`) : pastilles de
 * couleur et boutons de style avec un APERÇU du trait (pas seulement le mot), ≥ 44 px au doigt, `aria-label` en français
 * (« Style du trait : traits discontinus »), focus clavier visible. Partagés par le traceur (courbes, aires) et les formes posées.
 */

/** Couleurs proposées pour une courbe : celles du stylo puis quatre teintes foncées. */
export const COULEURS_COURBES = [...COULEURS_STYLO, ...COULEURS_COURBES_PLUS]

/** Aperçu d'un style : petit trait SVG (motif proportionnel à son épaisseur, comme sur le repère). */
export function ApercuTrait({ style, couleur = 'currentColor', largeur = 44, epaisseur = 3 }: { style: StyleTrait | undefined; couleur?: string; largeur?: number; epaisseur?: number }) {
  const h = epaisseur + 8
  return (
    <svg className="apercu-trait" width={largeur} height={h} viewBox={`0 0 ${largeur} ${h}`} aria-hidden="true" focusable="false">
      <line x1={epaisseur / 2 + 1} y1={h / 2} x2={largeur - epaisseur / 2 - 1} y2={h / 2} stroke={couleur} strokeWidth={epaisseur} strokeLinecap="round" strokeDasharray={dasharrayTrait(style, epaisseur)} />
    </svg>
  )
}

/** Les cinq styles (continu, discontinus, pointillés, pointillé, tirets et points) : un bouton par style, son aperçu dedans. */
export function ChoixStyleTrait({ valeur, choisir, couleur, etiquette = 'Style du trait' }: { valeur: StyleTrait | undefined; choisir: (s: StyleTrait) => void; couleur?: string; etiquette?: string }) {
  const actuel = styleTraitDe(valeur)
  const id = useId()
  return (
    <div className="choix-styles-groupe">
      <p className="choix-styles-nom" id={id}>
        {etiquette} : <span className="choix-styles-valeur">{NOMS_STYLES_TRAIT[actuel].toLowerCase()}</span>
      </p>
      <div className="choix-styles-trait" role="group" aria-labelledby={id}>
        {STYLES_TRAIT.map((s) => (
          <button
            key={s}
            type="button"
            className={`choix-style${s === actuel ? ' actif' : ''}`}
            data-style={s}
            aria-pressed={s === actuel}
            aria-label={`${etiquette} : ${NOMS_STYLES_TRAIT[s].toLowerCase()}`}
            title={NOMS_STYLES_TRAIT[s]}
            onClick={() => choisir(s)}
          >
            <ApercuTrait style={s} couleur={couleur} />
          </button>
        ))}
      </div>
    </div>
  )
}

/** Pastilles de couleur (une par couleur, « actif » si choisie) ; `aucune` : bouton « Aucune » en tête. */
export function ChoixCouleurs({
  couleurs,
  valeur,
  choisir,
  etiquette,
  aucune,
}: {
  couleurs: { valeur: string; nom: string }[]
  valeur: string | undefined
  choisir: (c: string | undefined) => void
  etiquette: string
  aucune?: string
}) {
  const id = useId()
  const v = valeur?.toLowerCase()
  const nomActuel = valeur ? couleurs.find((c) => c.valeur.toLowerCase() === v)?.nom.toLowerCase() ?? valeur : aucune?.toLowerCase()
  return (
    <div className="choix-styles-groupe">
      <p className="choix-styles-nom" id={id}>
        {etiquette}
        {nomActuel ? (
          <>
            {' '}
            : <span className="choix-styles-valeur">{nomActuel}</span>
          </>
        ) : null}
      </p>
      <div className="choix-couleurs" role="group" aria-labelledby={id}>
        {aucune && (
          <button type="button" className={`choix-couleur choix-couleur--aucune${!valeur ? ' actif' : ''}`} aria-pressed={!valeur} aria-label={`${etiquette} : ${aucune.toLowerCase()}`} title={aucune} onClick={() => choisir(undefined)}>
            <span aria-hidden="true" />
          </button>
        )}
        {couleurs.map((c) => {
          const actif = c.valeur.toLowerCase() === v
          return (
            <button
              key={c.valeur}
              type="button"
              className={`choix-couleur${actif ? ' actif' : ''}`}
              style={{ ['--c' as string]: c.valeur }}
              data-couleur={c.valeur}
              aria-pressed={actif}
              aria-label={`${etiquette} : ${c.nom.toLowerCase()}`}
              title={c.nom}
              onClick={() => choisir(c.valeur)}
            />
          )
        })}
      </div>
    </div>
  )
}

/** Couleur d'une aire (onglet Aire) : les quatre d'avant puis quatre de plus ; jamais la couleur seule (étiquette « A₁ = … »). */
export function ChoixCouleurAire({ valeur, choisir }: { valeur: string | undefined; choisir: (c: string) => void }) {
  return (
    <div className="choix-styles choix-styles--aire">
      <ChoixCouleurs
        couleurs={COULEURS_AIRES_CHOIX.map((c) => ({ valeur: c.fond, nom: c.nom }))}
        valeur={valeur ?? COULEURS_AIRES_CHOIX[0].fond}
        choisir={(c) => c && choisir(c)}
        etiquette="Couleur de l’aire"
      />
    </div>
  )
}

/** Curseur de l'intensité d'un remplissage (0 à 100 %, pas de 5) : une seule étape d'« Annuler » par geste (`debut` / `fin`). */
export function CurseurIntensite({ opacite, changer, debut, fin }: { opacite: number | undefined; changer: (o: number) => void; debut: () => void; fin: () => void }) {
  const id = useId()
  const enCours = useRef(false)
  const pc = pourcentOpacite(opacite)
  const finir = () => {
    if (!enCours.current) return
    enCours.current = false
    fin()
  }
  return (
    <div className="choix-styles-groupe choix-intensite">
      <label className="choix-styles-nom" htmlFor={id}>
        Intensité du remplissage : <output className="choix-styles-valeur">{pc} %</output>
      </label>
      <input
        id={id}
        className="choix-intensite-curseur"
        type="range"
        min={0}
        max={100}
        step={5}
        value={pc}
        aria-valuetext={`${pc} %`}
        onChange={(e) => {
          if (!enCours.current) {
            enCours.current = true
            debut()
          }
          changer(Number(e.target.value) / 100)
        }}
        onPointerUp={finir}
        onKeyUp={finir}
        onBlur={finir}
      />
    </div>
  )
}

/** Pastille d'une courbe de la liste du traceur : son trait (couleur, style) dans un bouton qui ouvre « Couleur et trait ». */
export function PastilleCourbe({ nom, couleur, trait, strict, ouvert, basculer, controle }: { nom: string; couleur: string; trait?: StyleTrait; strict?: boolean; ouvert: boolean; basculer: () => void; controle: string }) {
  return (
    <button
      type="button"
      className="traceur-pastille-bouton"
      aria-expanded={ouvert}
      aria-controls={ouvert ? controle : undefined}
      aria-label={`Couleur et trait de ${nom}`}
      title={`Couleur et trait de ${nom}`}
      data-trait={styleTraitDe(trait)}
      onClick={basculer}
    >
      <ApercuTrait style={strict ? 'discontinu' : trait} couleur={couleur} largeur={26} epaisseur={3} />
    </button>
  )
}

/**
 * « Couleur et trait » d'une courbe du traceur (sous la liste) : couleur (celles du stylo + quatre) et style du trait. Une
 * région garde son bord d'avant (plein si compris, tirets si exclu : c'est la notation du cours) — couleur seulement.
 */
export function PanneauStyleCourbe({
  id,
  titre,
  couleur,
  trait,
  avecStyle,
  appliquer,
  fermer,
}: {
  id: string
  titre: React.ReactNode
  couleur: string
  trait: StyleTrait | undefined
  avecStyle: boolean
  appliquer: (p: { couleur?: string; trait?: StyleTrait }) => void
  fermer: () => void
}) {
  return (
    <div id={id} className="choix-styles choix-styles--courbe" style={{ ['--c' as string]: couleur }} role="group" aria-label="Couleur et trait de la courbe">
      <div className="choix-styles-tete">
        <ApercuTrait style={trait} couleur={couleur} largeur={40} epaisseur={5} />
        {titre}
        <button type="button" className="choix-styles-fermer" aria-label="Fermer les réglages de couleur et de trait" title="Fermer" onClick={fermer}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </div>
      <ChoixCouleurs couleurs={COULEURS_COURBES} valeur={couleur} choisir={(c) => c && appliquer({ couleur: c })} etiquette="Couleur de la courbe" />
      {avecStyle ? (
        <ChoixStyleTrait valeur={trait} choisir={(s) => appliquer({ trait: s })} couleur={couleur} />
      ) : (
        <p className="choix-styles-note">Le bord d’une région garde la notation du cours : plein si compris (≤, ≥), en tirets si exclu (&lt;, &gt;).</p>
      )}
    </div>
  )
}
