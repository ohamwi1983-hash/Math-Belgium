import { Link } from 'react-router-dom'
import type { ChapterContent } from '../../content/types'
import { estChapitreFonctionnel } from '../../lib/chapitresFonctionnels'
import { NOM_ASSISTANT_ELEVE } from '../../lib/guideEleve'

/** Section « Une feuille à imprimer » — lien vers `/{levelSlug}/{slug}/exercices` (`ChapterExercicePage.tsx`, page
 * publique élève), en bas de l'onglet « Exercices · corrigés » (après les exercices corrigés à l'écran, 12/12/2026).
 * N'apparaît que pour un chapitre déjà câblé (voir `estChapitreFonctionnel`) — sinon la page cible n'aurait aucun
 * générateur à proposer. */
export function ExerciseGeneratorSection({ chapter }: { chapter: ChapterContent }) {
  if (!estChapitreFonctionnel(chapter.levelSlug, chapter.slug)) return null

  return (
    <div className="export-section no-export">
      <h2>Ou une feuille à imprimer</h2>
      <p>Une feuille d’exercices ou une interro blanche sur ce chapitre, avec le corrigé détaillé. De nouveaux exercices à chaque fois.</p>
      <div className="export-buttons">
        <Link className="export-btn" to={`/${chapter.levelSlug}/${chapter.slug}/exercices`}>
          <span className="export-icon" aria-hidden="true">
            📝
          </span>
          <span className="export-label">{NOM_ASSISTANT_ELEVE}</span>
          <span className="export-sub">à imprimer ou à télécharger</span>
        </Link>
      </div>
    </div>
  )
}
