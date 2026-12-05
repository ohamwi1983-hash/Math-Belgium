import { createContext, useContext } from 'react'
import type { Block } from '../../content/types'
import { RichText } from '../Math'

/**
 * Panneau « Imprimer le chapitre » (professeur connecté, `/{niveau}/{slug}/imprimer`) : le chapitre y est rendu,
 * caché, comme source du document imprimé. Ce contexte (FAUX partout ailleurs) ajoute seulement, à leur place
 * dans le fil, les encadrés « Le sais-tu ? » (`historique`) et « À quoi ça sert ? » (`application`) en version
 * imprimable (`.imp-option`), que le panneau garde ou retire selon ses réglages. Sans ce contexte (visiteurs,
 * pré-rendu, impression et export ordinaires), le DOM du chapitre est exactement celui d'avant : ces encadrés ne
 * sont jamais imprimés (décision du professeur, `no-export` dans `Callouts.tsx`).
 */
export const ImpressionPanneau = createContext(false)

export function useImpressionPanneau(): boolean {
  return useContext(ImpressionPanneau)
}

/** Encadré imprimable d'un `historique` ou d'une `application` (texte seul : ni portrait, ni photo, ni figure). */
export function EncadreImpression({ block }: { block: Extract<Block, { kind: 'historique' | 'application' }> }) {
  const historique = block.kind === 'historique'
  return (
    <div className={`callout imp-option imp-option-${block.kind}`}>
      <p className="callout-label">{historique ? 'Le sais-tu ?' : 'À quoi ça sert ?'}</p>
      <p className="imp-option-titre">{block.titre}</p>
      <p>
        <RichText text={block.text} />
      </p>
      {block.kind === 'application' && block.domaines.length > 0 && <p className="imp-option-domaines">{block.domaines.join(' · ')}</p>}
    </div>
  )
}
