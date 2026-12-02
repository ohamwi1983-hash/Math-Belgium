/**
 * Éditeur d'un TEXTE du chapitre (cible de la liste blanche, ou paragraphe ajouté), ouvert à la place du texte par
 * `TexteCorrigeable` (`accroche.tsx`). Enregistrer = une nouvelle version (`donnees.ts`), puis message « Enregistré. »
 * avec « Annuler » (remet la version d'avant, par une nouvelle version).
 */
import { useMemo } from 'react'
import { findChapter } from '../../content/chaptersIndex'
import type { ChapterContent } from '../../content/types'
import { decouperCible, lireCible, lireCibleAjout } from '../../lib/correctionsCours'
import type { NatureCorrection } from '../../lib/correctionsCours'
import { changerEdition, elementCible } from './accroche'
import { annoncer } from './annonce'
import { enregistrerTexte, modifierAjout, useEcriture } from './donnees'
import { Editeur } from './Editeur'
import './correction.css'

const NOMS_BLOCS: Record<string, string> = {
  para: 'Paragraphe',
  list: 'Liste',
  rappel: 'Rappel',
  methode: 'Méthode',
  definition: 'Définitions',
  attention: 'Attention',
  astuce: 'Astuce',
  piege: 'Piège classique',
  intuition: 'Encadré',
  historique: 'Le sais-tu ?',
  application: 'À quoi ça sert ?',
  exemple: 'Exemple résolu',
  wrongRight: 'Comparaison',
}

/** Nom et place lisibles d'une cible (« Paragraphe · Point 3 », « L'essentiel, phrase 2 · Point 3 »). */
export function nomDeCible(origine: ChapterContent | undefined, cible: string): { titre: string; contexte: string } {
  const ajout = lireCibleAjout(cible)
  const { conteneur, segments } = decouperCible(cible)
  let contexte = ''
  if (conteneur.startsWith('s:') && origine) {
    const s = origine.sections.find((x) => x.id === conteneur.slice(2))
    if (s) contexte = `Point ${s.number}`
  } else if (conteneur === 'intro') contexte = 'Avant de commencer'
  else if (conteneur === 'recap') contexte = 'Ce qu’il faut retenir'
  else if (conteneur === 'formulaire') contexte = 'Formulaire'
  if (ajout) return { titre: 'Paragraphe ajouté', contexte }
  if (conteneur === 'lede') return { titre: 'Phrase d’accroche du chapitre', contexte: 'En-tête' }
  if (conteneur.startsWith('lexique:')) return { titre: `Mot du cours « ${conteneur.slice(8)} » (${segments[0] === 'exemple' ? 'exemple' : 'définition'})`, contexte: 'Les mots du cours' }
  const [champ, n, sous] = segments
  if (champ === 'essentiel') return { titre: `L’essentiel, phrase ${Number(n) + 1}`, contexte }
  if (champ === 'enTroisPhrases') return { titre: `En 3 phrases, phrase ${Number(n) + 1}`, contexte }
  if (champ === 'cartes') return { titre: `Carte Teste-toi ${Number(n) + 1} (${sous === 'question' ? 'question' : 'réponse'})`, contexte }
  if (champ === 'utilise') return { titre: 'Rappel « Ce point utilise »', contexte }
  if (champ === 'items' || champ === 'checklist' || champ === 'forward') return { titre: 'Synthèse', contexte }
  if (champ === 'blocks' && origine) {
    const bloc = lireCible(origine, `${conteneur}/blocks/${n}`) as { kind?: string } | undefined
    const nom = (bloc?.kind && NOMS_BLOCS[bloc.kind]) || 'Texte'
    const reste = segments.slice(2)
    if (reste[0] === 'steps') return { titre: `${nom}, étape ${Number(reste[1]) + 1}`, contexte }
    if (reste[0] === 'result') return { titre: `${nom}, résultat`, contexte }
    if (reste[0] === 'items') return { titre: `${nom}, ligne ${Number(reste[1]) + 1}`, contexte }
    if (reste[0] === 'blocks') return { titre: `${nom}, morceau ${Number(reste[1]) + 1}`, contexte }
    return { titre: nom, contexte }
  }
  return { titre: 'Texte', contexte }
}

/** Rend le focus au texte corrigé (après fermeture de l'éditeur). */
export function rendreFocus(cible: string, instance?: string | null): void {
  requestAnimationFrame(() => elementCible(cible, instance)?.focus({ preventScroll: true }))
}

export default function EditeurEnPlace({
  cible,
  nature,
  texte,
  niveau,
  slug,
  instance,
}: {
  cible: string
  nature: NatureCorrection
  texte: string
  niveau: string
  slug: string
  instance: string
}) {
  const e = useEcriture()
  const origine = useMemo(() => findChapter(niveau, slug), [niveau, slug])
  const nom = useMemo(() => nomDeCible(origine, cible), [origine, cible])
  const ecrire = (v: string | null) => (nature === 'ajout' ? modifierAjout(e, niveau, slug, cible, v) : enregistrerTexte(e, niveau, slug, cible, v))
  return (
    <Editeur
      texte={texte}
      brouillon={{ niveau, slug, cible }}
      titre={nom.titre}
      contexte={nom.contexte}
      lexique={origine?.lexique}
      enregistrer={async (v) => {
        await ecrire(v)
        annoncer({ texte: 'Enregistré. Les élèves voient le nouveau texte.', annuler: () => ecrire(texte) })
      }}
      fermer={() => {
        changerEdition({ ouverte: null, instance: null })
        rendreFocus(cible, instance)
      }}
      historique={() => changerEdition({ ouverte: null, historique: { cible, nature } })}
    />
  )
}
