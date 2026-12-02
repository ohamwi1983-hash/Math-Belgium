/**
 * Petites fenêtres de l'éditeur du mode correction : « Formule » (LaTeX, touches, aperçu KaTeX) et « Lien vers un
 * chapitre » (recherche d'un point par son nom). `<dialog>` natif + `showModal()` : focus piégé, Échap, voile.
 * Feuille du bas sur téléphone (`correction.css`).
 */
import { useEffect, useId, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { createPortal } from 'react-dom'
import katex from 'katex'
import { LEVELS } from '../../content/chaptersIndex'
import { normaliserLogDecimal } from '../../lib/notationLog'
import { titreCourt } from '../../lib/parcoursChapitre'
import { texteSansLiens } from '../../lib/lienChapitre'

const confiance = (ctx: { command: string; class?: string }) => ctx.command === '\\htmlClass' && /^m[1-3]$/.test(ctx.class ?? '')

/** Rendu KaTeX d'une formule pour l'éditeur (mêmes options que `MathInline`). */
export function htmlFormule(tex: string): string {
  return katex.renderToString(normaliserLogDecimal(tex), {
    throwOnError: false,
    output: 'html',
    trust: confiance,
    // Pas d'avertissement de console pendant la frappe (le cours, lui, garde ceux de `MathInline`).
    strict: 'ignore',
  })
}

/** Erreur KaTeX d'une formule (message court), ou `null` si elle se lit. */
export function erreurFormule(tex: string): string | null {
  try {
    katex.renderToString(normaliserLogDecimal(tex), { throwOnError: true, output: 'html', trust: confiance, strict: 'ignore' })
    return null
  } catch (e) {
    const m = e instanceof Error ? e.message.replace(/^KaTeX parse error:\s*/, '') : 'formule illisible'
    return m.length > 140 ? `${m.slice(0, 138)}…` : m
  }
}

function Boite({ titre, fermer, children, classe }: { titre: string; fermer: () => void; children: ReactNode; classe?: string }) {
  const ref = useRef<HTMLDialogElement>(null)
  const titreId = useId()
  useEffect(() => {
    const d = ref.current
    if (d && !d.open) d.showModal()
  }, [])
  return createPortal(
    <dialog
      ref={ref}
      className={`mc-boite ${classe ?? ''}`}
      aria-labelledby={titreId}
      onCancel={(e) => {
        e.preventDefault()
        fermer()
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) fermer()
      }}
      onKeyDown={(e) => e.stopPropagation()}
    >
      <div className="mc-boite-corps">
        <div className="mc-boite-tete">
          <h2 id={titreId}>{titre}</h2>
          <button type="button" className="mc-boite-fermer" aria-label="Fermer" onClick={fermer}>
            ×
          </button>
        </div>
        {children}
      </div>
    </dialog>,
    document.body,
  )
}

// ---------------------------------------------------------------------------------------------------------------
// Formule
// ---------------------------------------------------------------------------------------------------------------

/** Touches : [code inséré (« | » = place du curseur), rendu de la touche, nom lu]. */
const TOUCHES: [string, string, string][] = [
  ['\\dfrac{|}{}', '\\dfrac{a}{b}', 'fraction'],
  ['_{|}', 'x_i', 'indice'],
  ['^{|}', 'x^2', 'exposant'],
  ['\\bar{|}', '\\bar{x}', 'barre (moyenne)'],
  ['\\Sigma ', '\\Sigma', 'somme, sigma'],
  ['\\sqrt{|}', '\\sqrt{x}', 'racine carrée'],
  ['\\cdot ', '\\cdot', 'point de multiplication'],
  ['\\times ', '\\times', 'fois'],
  ['\\leqslant ', '\\leqslant', 'inférieur ou égal'],
  ['\\geqslant ', '\\geqslant', 'supérieur ou égal'],
  ['\\neq ', '\\neq', 'différent de'],
  ['[|\\,;\\,[', '[a\\,;b[', 'intervalle'],
  ['\\infty', '\\infty', 'infini'],
  ['\\pi', '\\pi', 'pi'],
  ['{,}', '2{,}5', 'virgule décimale'],
  ['\\text{|}', '\\text{mot}', 'texte dans la formule'],
]

export function BoiteFormule({
  tex: texDepart,
  modifier,
  valider,
  retirer,
  fermer,
}: {
  tex: string
  modifier: boolean
  valider: (tex: string) => void
  retirer?: () => void
  fermer: () => void
}) {
  const [tex, setTex] = useState(texDepart)
  const champ = useRef<HTMLInputElement>(null)
  const aideId = useId()
  useEffect(() => {
    const c = champ.current
    if (!c) return
    c.focus()
    c.setSelectionRange(c.value.length, c.value.length)
  }, [])
  const erreur = tex.trim() ? erreurFormule(tex) : null
  const touche = (code: string) => {
    const c = champ.current
    const a = c?.selectionStart ?? tex.length
    const b = c?.selectionEnd ?? tex.length
    const sel = tex.slice(a, b)
    const k = code.indexOf('|')
    const morceau = k >= 0 ? code.slice(0, k) + sel + code.slice(k + 1) : code
    const nouveau = tex.slice(0, a) + morceau + tex.slice(b)
    const pos = k >= 0 ? a + k + sel.length : a + morceau.length
    setTex(nouveau)
    requestAnimationFrame(() => {
      champ.current?.focus()
      champ.current?.setSelectionRange(pos, pos)
    })
  }
  return (
    <Boite titre="Formule" fermer={fermer} classe="mc-boite-formule">
      <p className="mc-boite-aide" id={aideId}>
        Écrivez la formule en LaTeX (comme dans le code du site), ou touchez une touche. <code>/</code> ne fait pas de fraction : utilisez la touche
        « fraction ».
      </p>
      <label className="mc-etiquette" htmlFor={`${aideId}-tex`}>
        Code LaTeX
      </label>
      <input
        id={`${aideId}-tex`}
        ref={champ}
        className={`mc-champ mc-champ-tex${erreur ? ' a-erreur' : ''}`}
        type="text"
        value={tex}
        spellCheck={false}
        autoComplete="off"
        autoCapitalize="off"
        aria-describedby={aideId}
        aria-invalid={erreur ? true : undefined}
        onChange={(e) => setTex(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault()
            if (tex.trim()) valider(tex)
          }
        }}
      />
      <div className="mc-touches" role="group" aria-label="Touches">
        {TOUCHES.map(([code, rendu, nom]) => (
          <button key={code} type="button" className="mc-touche" aria-label={nom} title={nom} onMouseDown={(e) => e.preventDefault()} onClick={() => touche(code)}>
            <span aria-hidden="true" dangerouslySetInnerHTML={{ __html: htmlFormule(rendu) }} />
          </button>
        ))}
      </div>
      <p className="mc-etiquette">Aperçu</p>
      <div className="mc-apercu-formule" aria-live="polite">
        {tex.trim() ? <span dangerouslySetInnerHTML={{ __html: htmlFormule(tex) }} /> : <span className="mc-vide">La formule apparaîtra ici.</span>}
      </div>
      {erreur && (
        <p className="mc-erreur-formule" role="status">
          Erreur dans la formule : {erreur}. Vous pouvez la corriger ; elle reste enregistrable.
        </p>
      )}
      <div className="mc-boite-pied">
        {modifier && retirer && (
          <button type="button" className="mc-lien-rouge" onClick={retirer}>
            Retirer la formule
          </button>
        )}
        <span className="mc-espace" />
        <button type="button" className="mc-bouton" onClick={fermer}>
          Annuler
        </button>
        <button type="button" className="mc-bouton mc-plein" disabled={!tex.trim()} onClick={() => valider(tex)}>
          Valider
        </button>
      </div>
    </Boite>
  )
}

// ---------------------------------------------------------------------------------------------------------------
// Lien vers un chapitre
// ---------------------------------------------------------------------------------------------------------------

interface PointCherche {
  niveau: string
  niveauLabel: string
  slug: string
  section?: string
  titre: string
  contexte: string
  normes: string
}

const norme = (s: string) =>
  s
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[’']/g, ' ')
    .replace(/\s+/g, ' ')

function texteBrut(t: string): string {
  return texteSansLiens(t).replace(/\$[^$]*\$/g, ' ').replace(/\*\*/g, '').replace(/\s+/g, ' ').trim()
}

function tousLesPoints(): PointCherche[] {
  const out: PointCherche[] = []
  for (const l of LEVELS)
    for (const c of l.chapters) {
      out.push({ niveau: l.slug, niveauLabel: l.label, slug: c.slug, titre: c.title, contexte: `${l.label} · le chapitre entier`, normes: norme(c.title) })
      for (const s of c.sections) {
        const tc = titreCourt(s)
        out.push({
          niveau: l.slug,
          niveauLabel: l.label,
          slug: c.slug,
          section: s.id,
          titre: texteBrut(s.title),
          contexte: `${l.label} · ${c.title} · point ${s.number}`,
          normes: norme(`${texteBrut(s.title)} ${tc} ${c.title}`),
        })
      }
    }
  return out
}

export interface ChoixLien {
  reference: string
  section?: string
  texte?: string
}

export function BoiteLien({
  depart,
  valider,
  retirer,
  fermer,
}: {
  depart?: ChoixLien
  valider: (c: ChoixLien) => void
  retirer?: () => void
  fermer: () => void
}) {
  const points = useMemo(tousLesPoints, [])
  const [q, setQ] = useState('')
  const [choisi, setChoisi] = useState<PointCherche | null>(() =>
    depart ? (points.find((p) => `${p.niveau}/${p.slug}` === depart.reference && p.section === depart.section) ?? null) : null,
  )
  const [texte, setTexte] = useState(depart?.texte ?? '')
  const champ = useRef<HTMLInputElement>(null)
  const id = useId()
  useEffect(() => champ.current?.focus(), [])
  const mots = norme(q).split(' ').filter(Boolean)
  const resultats = mots.length ? points.filter((p) => mots.every((m) => p.normes.includes(m))).slice(0, 8) : []
  return (
    <Boite titre="Lien vers un chapitre" fermer={fermer} classe="mc-boite-lien">
      <label className="mc-etiquette" htmlFor={`${id}-q`}>
        Chercher un point par son nom
      </label>
      <input
        id={`${id}-q`}
        ref={champ}
        className="mc-champ"
        type="search"
        value={q}
        autoComplete="off"
        placeholder="médiane, Chasles, dérivée…"
        onChange={(e) => setQ(e.target.value)}
      />
      {mots.length > 0 && (
        <ul className="mc-resultats" aria-label="Points trouvés">
          {resultats.length === 0 && <li className="mc-vide">Aucun point ne correspond.</li>}
          {resultats.map((p) => {
            const actif = choisi === p
            return (
              <li key={`${p.niveau}/${p.slug}#${p.section ?? ''}`}>
                <button type="button" className={`mc-resultat${actif ? ' est-choisi' : ''}`} aria-pressed={actif} onClick={() => setChoisi(p)}>
                  <span className="mc-resultat-titre">{p.titre}</span>
                  <span className="mc-resultat-contexte">{p.contexte}</span>
                </button>
              </li>
            )
          })}
        </ul>
      )}
      {choisi && (
        <p className="mc-choisi" role="status">
          Lien vers : <b>{choisi.titre}</b> ({choisi.contexte})
        </p>
      )}
      <label className="mc-etiquette" htmlFor={`${id}-t`}>
        Texte du lien (facultatif)
      </label>
      <input
        id={`${id}-t`}
        className="mc-champ"
        type="text"
        value={texte}
        autoComplete="off"
        onChange={(e) => setTexte(e.target.value)}
        placeholder={choisi ? (choisi.section ? `« ${choisi.contexte.split(' · ')[1]} », ${choisi.contexte.split(' · ')[2]}` : `« ${choisi.titre} »`) : ''}
      />
      <p className="mc-boite-aide">
        Vide : le lien affiche le nom du chapitre et le point. Jamais de numéro de chapitre dans le texte : le lien porte le nom du point et reste juste si
        l’ordre change.
      </p>
      <div className="mc-boite-pied">
        {retirer && (
          <button type="button" className="mc-lien-rouge" onClick={retirer}>
            Retirer le lien
          </button>
        )}
        <span className="mc-espace" />
        <button type="button" className="mc-bouton" onClick={fermer}>
          Annuler
        </button>
        <button
          type="button"
          className="mc-bouton mc-plein"
          disabled={!choisi}
          onClick={() => choisi && valider({ reference: `${choisi.niveau}/${choisi.slug}`, section: choisi.section, texte: texte.trim() || undefined })}
        >
          {depart ? 'Valider le lien' : 'Insérer le lien'}
        </button>
      </div>
    </Boite>
  )
}
