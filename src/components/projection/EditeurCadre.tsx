import { useEffect, useId, useRef, useState } from 'react'
import { MathInline } from '../Math'
import { saisieVersLatex } from '../../lib/projection/gabarits'
import type { CaseGabarit, RenduCase } from '../../lib/projection/gabarits'
import { insererSymbole } from '../../lib/projection/symboles'
import { PageSymboles, useFamilleSymboles } from './PageSymboles'
import { PictoBlanc } from './PictosEcranBlanc'
import { ContenuTexte } from './Posees'

type P = [number, number]

/**
 * Éditeur d'une case du CADRE DU COURS (retour du professeur du 13/12/2026 : « comme si on mettait une zone de texte, tout
 * simplement ») : champ texte libre (jamais filtré, `type="text"` sans `inputMode` : le clavier de l'appareil s'ouvre au
 * doigt), même règle de rendu que l'outil « Texte » (`renduTexte` / `ContenuTexte`) — phrase avec `$…$` pour une formule et
 * `**…**` pour le gras, ou bascule « Formule » (toute la ligne en maths) —, aperçu en direct, page « Symboles » partagée.
 * Remplace, pour le cadre seulement, le petit clavier des tableaux de signes. Entrée = valider, Tab / Maj+Tab = ligne
 * suivante / précédente, Échap = fermer (écouteur du calque). Local à la fenêtre ; la case, elle, est partagée.
 */
export function EditeurCadre({
  c,
  valeur,
  rendu,
  saisir,
  aller,
  fermer,
  focus,
  cible,
  pos,
  deplacer,
}: {
  c: CaseGabarit
  valeur: string
  /** Rendu de la case : null = ligne d'avant jamais retouchée (rendu d'avant gardé tant qu'on ne la modifie pas). */
  rendu: RenduCase | null
  /** Nouveau texte et rendu de la case (le rendu est posé à la première modification). */
  saisir: (texte: string, rendu: RenduCase) => void
  aller: (delta: number) => void
  fermer: () => void
  focus: boolean
  cible: number
  pos: P
  deplacer: (e: React.PointerEvent) => void
}) {
  const champ = useRef<HTMLInputElement>(null)
  const idChamp = useId()
  const [symboles, setSymboles] = useState(false)
  const [famille, setFamille] = useFamilleSymboles()
  const formule = rendu === 'formule'
  const mode: RenduCase = rendu ?? 'phrase'
  useEffect(() => {
    if (focus && document.hasFocus()) champ.current?.focus({ preventScroll: true })
  }, [focus, c.id])
  const caret = (a: number, b = a) =>
    window.requestAnimationFrame(() => {
      const el = champ.current
      if (!el) return
      if (document.activeElement !== el) el.focus({ preventScroll: true })
      el.setSelectionRange(a, b)
    })
  const selection = (): [number, number] => {
    const el = champ.current
    return el && document.activeElement === el ? [el.selectionStart ?? valeur.length, el.selectionEnd ?? valeur.length] : [valeur.length, valeur.length]
  }
  /** Entoure la sélection (ou pose une paire vide, curseur au milieu) : `$…$` formule dans la phrase, `**…**` gras. */
  const entourer = (marque: string) => {
    const [a, b] = selection()
    saisir(valeur.slice(0, a) + marque + valeur.slice(a, b) + marque + valeur.slice(b), 'phrase')
    if (a === b) caret(a + marque.length)
    else caret(a + marque.length, b + marque.length)
  }
  const apercu = !valeur.trim() ? (
    <span className="posee-vide">aperçu</span>
  ) : rendu ? (
    <ContenuTexte t={{ saisie: valeur, formule }} />
  ) : (
    <MathInline tex={saisieVersLatex(valeur)} />
  )
  return (
    <div
      className="gabarit-clavier editeur-cadre projection-interactif"
      data-objet=""
      role="group"
      aria-label={`Écrire dans le cadre : ${c.nom}`}
      style={{ left: pos[0], top: pos[1], ['--cible' as string]: `${cible}px` }}
      onPointerDown={(e) => e.stopPropagation()}
      onClick={(e) => e.stopPropagation()}
    >
      <div className="clavier-apercu">
        <div className="clavier-ligne">
          <label className="sr-only" htmlFor={idChamp}>
            {`${c.nom} (${formule ? 'formule' : 'phrase'})`}
          </label>
          <input
            ref={champ}
            id={idChamp}
            className="clavier-champ editeur-cadre-champ"
            type="text"
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck={false}
            value={valeur}
            placeholder={formule ? 'ex. : f(x) = (x-1)^2 - 4' : 'ex. : Si $\\Delta > 0$, **deux** solutions'}
            onChange={(e) => saisir(e.target.value, mode)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault()
                fermer()
              } else if (e.key === 'Tab') {
                e.preventDefault()
                aller(e.shiftKey ? -1 : 1)
              }
            }}
          />
          <button
            type="button"
            className="clavier-bascule"
            aria-pressed={symboles}
            aria-label="αβ… : page Symboles"
            title={symboles ? 'Revenir à l’aperçu' : 'Symboles : fonctions, relations, ensembles, logique, lettres grecques, divers'}
            onPointerDown={(e) => e.preventDefault()}
            onClick={() => setSymboles((v) => !v)}
          >
            αβ…
          </button>
          <button type="button" className="clavier-poignee" aria-label="Déplacer l’éditeur du cadre (glisser)" title="Glisser pour déplacer l’éditeur" onPointerDown={deplacer}>
            <PictoBlanc nom="deplacer" taille={Math.round(cible * 0.45)} />
          </button>
        </div>
        <span className="clavier-case" aria-hidden="true">
          {c.nom}
        </span>
      </div>
      {symboles ? (
        <PageSymboles
          famille={famille}
          choisirFamille={setFamille}
          rangees={3}
          inserer={(s) => {
            const [a, b] = selection()
            const r = insererSymbole(valeur, a, b, s, formule ? 'formule' : 'phrase')
            saisir(r.valeur, mode)
            caret(r.curseur)
          }}
        />
      ) : (
        <div className="editeur-cadre-corps">
          <div className="posee-apercu-case editeur-cadre-apercu" aria-live="polite" style={{ color: c.couleur }}>
            {apercu}
          </div>
          <p className="posee-aide">
            {!rendu && valeur.trim() ? (
              <>Ligne écrite avant : elle garde son rendu tant que vous ne la modifiez pas.</>
            ) : formule ? (
              <>
                <b>Formule</b> : toute la ligne en maths (^ exposant, * fois, virgule décimale ; LaTeX accepté).
              </>
            ) : (
              <>
                <b>Phrase</b> : $…$ pour une formule, **…** pour du <b>gras</b>.
              </>
            )}{' '}
            Entrée : valider · Tab : ligne suivante.
          </p>
        </div>
      )}
      <div className="clavier-touches editeur-cadre-actions">
        <button
          type="button"
          className={`clavier-touche large editeur-cadre-formule${formule ? ' actif' : ''}`}
          aria-pressed={formule}
          title={formule ? 'Formule : toute la ligne est rendue en maths. Retoucher pour une phrase.' : 'Phrase : $…$ pour une formule, **…** pour du gras. Toucher pour tout rendre en maths.'}
          onPointerDown={(e) => e.preventDefault()}
          onClick={() => saisir(valeur, formule ? 'phrase' : 'formule')}
        >
          Formule
        </button>
        <button type="button" className="clavier-touche" aria-label="Formule dans la phrase ($…$)" title="Formule dans la phrase : $…$" disabled={formule} onPointerDown={(e) => e.preventDefault()} onClick={() => entourer('$')}>
          $…$
        </button>
        <button type="button" className="clavier-touche editeur-cadre-gras" aria-label="Gras (**…**)" title="Gras : **…**" disabled={formule} onPointerDown={(e) => e.preventDefault()} onClick={() => entourer('**')}>
          G
        </button>
        <button type="button" className="clavier-touche large" aria-label="ligne précédente" title="Ligne précédente (Maj+Tab)" onPointerDown={(e) => e.preventDefault()} onClick={() => aller(-1)}>
          ← ligne
        </button>
        <button type="button" className="clavier-touche large" aria-label="ligne suivante" title="Ligne suivante (Tab)" onPointerDown={(e) => e.preventDefault()} onClick={() => aller(1)}>
          ligne →
        </button>
        <button type="button" className="clavier-touche large ok" aria-label="valider" title="Valider (Entrée)" onPointerDown={(e) => e.preventDefault()} onClick={fermer}>
          OK ⏎
        </button>
      </div>
    </div>
  )
}
