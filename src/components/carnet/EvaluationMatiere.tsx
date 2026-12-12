import { useId, useMemo, useState } from 'react'
import { nomNumero, prefixeNumeroPoint } from '../../lib/ordrePoints'
import { useNavigate } from 'react-router-dom'
import { findChapter } from '../../content/chaptersIndex'
import { ajouterJours } from '../../lib/calendrierFwb'
import { dateCourte, libelleNiveau, matiereDepuis, structureChapitre, texteBrut, type Classe, type Seance } from '../../lib/carnet'
import { dateCourteJour } from '../../lib/agendaEvenements'
import { urlEvaluationMatiere } from '../../lib/carnetMatiere'
import { numeroRepere } from '../../lib/ordreChapitres'
import { listePoints } from './outilsCarnet'

/** Date proposée sans évaluation passée : première séance du chapitre de la séance la plus récente. */
function dateParDefaut(seances: Seance[]): string {
  const triees = [...seances].sort((a, b) => (a.date_seance < b.date_seance ? 1 : -1))
  const derniere = triees[0]
  if (!derniere) return ''
  const memeChapitre = triees.filter((s) => s.niveau === derniere.niveau && s.chapitre === derniere.chapitre)
  return memeChapitre[memeChapitre.length - 1].date_seance
}

/**
 * « Créer une évaluation sur la matière vue » (page d'une classe, bloc « Évaluations et devoirs ») : datée d'office
 * depuis la DERNIÈRE évaluation de la classe (le lendemain de `derniereEvaluation` : interro passée de l'agenda ou
 * interro faite notée dans une séance), à défaut depuis le début du chapitre en cours ; « Changer la date » montre le
 * champ de date et le détail des points. « Ouvrir le panneau » ouvre `/evaluation` avec les générateurs des points
 * cochés depuis cette date déjà sélectionnés (`?matiere=`).
 */
export function EvaluationMatiere({ classe, seances, derniereEvaluation = null }: { classe: Classe; seances: Seance[]; derniereEvaluation?: string | null }) {
  const id = useId()
  const navigate = useNavigate()
  const proposee = derniereEvaluation ? ajouterJours(derniereEvaluation, 1) : dateParDefaut(seances)
  const [depuis, setDepuis] = useState(proposee)
  const [changer, setChanger] = useState(false)
  const resultat = useMemo(() => (depuis ? matiereDepuis(seances, depuis) : null), [seances, depuis])

  const apercu = resultat?.matiere?.chapitres.map((c) => {
    const chapitre = findChapter(resultat.matiere!.levelSlug, c.slug)
    const structure = chapitre ? structureChapitre(chapitre) : []
    const numeros = c.sections.flatMap((s) => {
      const x = structure.find((y) => y.id === s)
      return x ? [nomNumero(x.numero, texteBrut(x.titre))] : []
    })
    return {
      slug: c.slug,
      titre: chapitre ? `Ch. ${numeroRepere(chapitre)} — ${texteBrut(chapitre.title)}` : c.slug,
      court: chapitre ? `Ch. ${numeroRepere(chapitre)}${numeros.length > 0 ? ` ${listePoints(numeros)}` : ''}` : c.slug,
      sections: c.sections.map((s) => {
        const sec = structure.find((x) => x.id === s)
        return sec ? `${prefixeNumeroPoint(sec.numero)}${texteBrut(sec.titre)}` : s
      }),
    }
  })

  const origine =
    depuis === proposee && derniereEvaluation
      ? `Depuis la dernière évaluation (${dateCourteJour(derniereEvaluation)})`
      : depuis === proposee && depuis
        ? `Depuis le début du chapitre en cours (${dateCourteJour(depuis)})`
        : depuis
          ? `Depuis le ${dateCourteJour(depuis)}`
          : ''

  return (
    <section className="pc-matiere" aria-labelledby={`${id}-titre`}>
      <h4 id={`${id}-titre`} className="pc-matiere-titre">
        Créer une évaluation sur la matière vue
      </h4>
      {!depuis ? (
        <p className="compte-aide">Choisissez une date.</p>
      ) : !resultat?.matiere ? (
        <p className="compte-vide">
          {origine} : aucune partie cochée en {classe.nom}.
        </p>
      ) : (
        <p className="pc-matiere-resume">
          {origine} : {resultat.seances} séance{resultat.seances > 1 ? 's' : ''}, {apercu?.map((c) => c.court).join(' ; ')}.
          {resultat.autresNiveaux.length > 0 ? ` (Séances d'un autre niveau ignorées : ${resultat.autresNiveaux.map(libelleNiveau).join(', ')}.)` : ''}
        </p>
      )}
      <div className="pc-liens">
        {resultat?.matiere && (
          <button type="button" className="pc-lien" onClick={() => navigate(urlEvaluationMatiere(resultat.matiere!, depuis, classe.nom, classe.id))}>
            Ouvrir le panneau<span className="carnet-sr"> des évaluations avec la matière vue depuis le {dateCourte(depuis)}</span>
            <span aria-hidden="true">&nbsp;›</span>
          </button>
        )}
        <button type="button" className="pc-lien" aria-expanded={changer} aria-controls={`${id}-date`} onClick={() => setChanger(!changer)}>
          Changer la date
        </button>
      </div>
      <div id={`${id}-date`} className="pc-matiere-date" hidden={!changer}>
        <div className="compte-champ carnet-champ-court">
          <label htmlFor={`${id}-depuis`}>Matière vue depuis le</label>
          <input id={`${id}-depuis`} type="date" value={depuis} onChange={(e) => setDepuis(e.target.value)} />
        </div>
        {resultat?.matiere && (
          <>
            <p className="compte-aide">
              {resultat.seances} séance{resultat.seances > 1 ? 's' : ''} · {libelleNiveau(resultat.matiere.levelSlug)}
            </p>
            <ul className="carnet-apercu">
              {apercu?.map((c) => (
                <li key={c.slug}>
                  <strong>{c.titre}</strong> : {c.sections.join(' ; ')}
                </li>
              ))}
            </ul>
          </>
        )}
        <p className="compte-aide">Le panneau s'ouvre avec un exercice par générateur de ces points ; vous ajustez ensuite.</p>
      </div>
    </section>
  )
}
