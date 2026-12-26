import { pointActuel } from '../../lib/correspondancePoints'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import type { ChapterContent } from '../../content/types'
import type { Aller } from '../chapter/CarteChapitre'
import { lireParcours, titreCourt } from '../../lib/parcoursChapitre'
import { chapitreDansMonOrdre, masquesEffectifs, reglagePointsDe, sectionsDansMonOrdre, useEtatOrdrePoints } from '../../lib/ordrePoints'
import type { ChoixProjection, Inclusion } from '../../lib/projection/diapos'
import { INCLUSIONS, INCLUSIONS_DEFAUT, construireDiapos, diaposEtape, enregistrerChoix, lireChoix, urlProjection } from '../../lib/projection/diapos'
import { ouvrirFenetreDiapos } from '../../lib/projection/fenetre'
import { aDesAnnotations, enregistrerAnnotationsCle, lireAnnotations, lireAnnotationsCle, resumeAnnotations, resumeDansSelection } from '../../lib/projection/annotations'
import { fusionner, preparationNonVide } from '../../lib/projection/preparation'
import { BlocPreparationLanceur, lireAfficherPreparation, memoriserAfficherPreparation } from './Preparation'
import type { DonneesAnnotations } from '../../lib/projection/annotations'
import { GardeProfesseur } from './GardeProfesseur'
import { ChoixClasseLanceur, EtatCompteAnnotations, cibleDe, ciblePreparation, memoriserClasse, noterLecture, reprendreAutreLanceur, useClasseLanceur } from './AnnotationsClasse'

const dateConflit = (ms: number) => {
  if (!ms) return 'à une date inconnue'
  const d = new Date(ms)
  return `le ${d.toLocaleDateString('fr-BE', { day: 'numeric', month: 'long' })} à ${d.toLocaleTimeString('fr-BE', { hour: '2-digit', minute: '2-digit' })}`
}
import { noterProjectionLancee } from '../../lib/premiersPas'
import { Pictogramme } from './Pictogrammes'
import './lanceur.css'

/**
 * Vue `#projeter` de la page du chapitre (maquette « Main », téléphone d'abord) : étapes à projeter,
 * contenus à inclure, un ou deux écrans, « Lancer », « Télécharger en PowerPoint / en PDF » (avec les annotations
 * gardées dans ce navigateur si le professeur le souhaite — case cochée d'office quand il y en a). Réservée au
 * professeur connecté (`GardeProfesseur`). Choix mémorisé dans le navigateur (`projection:{niveau}/{slug}`).
 * Rendue seulement quand le fragment vaut `#projeter` : la page pré-rendue n'en contient rien.
 */
export default function LanceurProjection({ chapter: site, aller }: { chapter: ChapterContent; aller: Aller }) {
  // « Mon ordre des points » (renumérotation du 12/12/2026) : numéros et renvois du professeur dans la liste, les diapos
  // et l'export ; les ids (choix mémorisé, annotations) ne changent pas.
  const ordrePoints = useEtatOrdrePoints().ordre
  const chapter = useMemo(() => chapitreDansMonOrdre(site, ordrePoints, { avecMasques: true }), [site, ordrePoints])
  return (
    <section className="lanceur-projection no-export" aria-labelledby="lanceur-titre">
      <GardeProfesseur retour={`/${chapter.levelSlug}/${chapter.slug}#projeter`}>
        <Lanceur chapter={chapter} aller={aller} />
      </GardeProfesseur>
    </section>
  )
}

const nombre = (n: number, mot: string, accord = '') => `${n} ${mot}${n > 1 ? 's' : ''}${accord ? ` ${accord}${n > 1 ? 's' : ''}` : ''}`

/** « 2 diapos annotées · 1 page blanche dans ces points » ; rien ici mais ailleurs : le dire (elles restent gardées). */
function texteResumeLanceur(ici: { diapos: number; blanches: number }, total: { diapos: number; blanches: number }): string {
  const morceaux = [ici.diapos ? nombre(ici.diapos, 'diapo', 'annotée') : '', ici.blanches ? nombre(ici.blanches, 'page', 'blanche') : ''].filter(Boolean)
  if (morceaux.length) return `${morceaux.join(' · ')} dans ces points`
  const ailleurs = total.diapos + total.blanches
  return `Aucune dans ces points (${ailleurs} ailleurs dans le chapitre, gardée${ailleurs > 1 ? 's' : ''})`
}

function Lanceur({ chapter, aller }: { chapter: ChapterContent; aller: Aller }) {
  const navigate = useNavigate()
  const [choix, setChoix] = useState<ChoixProjection>(() => {
    const derniere = lireParcours(chapter).derniere
    const premiere = chapter.sections.find((s) => s.id === derniere) ?? chapter.sections[0]
    const memorise = lireChoix(chapter, { etapes: premiere ? [premiere.id] : [], inclure: INCLUSIONS_DEFAUT, ecran: 'un' })
    // `?etape=<id>` (bouton « Projeter » du tableau de bord de l'espace professeur : l'étape en cours de la
    // classe) : cette étape cochée d'office, les autres réglages mémorisés gardés.
    const brute = typeof window === 'undefined' ? null : new URLSearchParams(window.location.search).get('etape')
    const demandee = brute && pointActuel(chapter, brute)
    return demandee && chapter.sections.some((s) => s.id === demandee) ? { ...memorise, etapes: [demandee] } : memorise
  })
  // « Mon ordre des points » (0023, 12/12/2026) : points dans l'ordre et avec les numéros du professeur (renumérotation du 12/12/2026), points
  // masqués retirés de la liste et des diapos — « Montrer les points masqués » permet quand même de les cocher. Le choix
  // mémorisé garde ses ids (un point masqué coché reste dans le choix, sans être projeté tant que la liste est cachée).
  const ordrePoints = useEtatOrdrePoints().ordre
  const reglage = reglagePointsDe(ordrePoints, chapter)
  const ordonnees = useMemo(() => sectionsDansMonOrdre(chapter, reglage, { avecMasques: true }), [chapter, reglage])
  const masques = useMemo(() => masquesEffectifs(chapter.sections, reglage), [chapter, reglage])
  const [montrerMasques, setMontrerMasques] = useState(false)
  const visibles = useMemo(() => (montrerMasques ? ordonnees : ordonnees.filter((s) => !masques.has(s.id))), [ordonnees, masques, montrerMasques])
  // `?etape=<id>` d'un point masqué : la liste des points masqués est montrée d'office.
  useEffect(() => {
    const demandee = new URLSearchParams(window.location.search).get('etape')
    if (demandee && masques.has(demandee)) setMontrerMasques(true)
  }, [masques])
  // Étapes réellement projetées : dans l'ordre du professeur, sans les points masqués tant que leur liste est cachée.
  const etapesProjetees = useMemo(() => ordonnees.filter((s) => choix.etapes.includes(s.id) && (montrerMasques || !masques.has(s.id))).map((s) => s.id), [ordonnees, choix.etapes, montrerMasques, masques])
  const choixProjete = useMemo(() => ({ ...choix, etapes: etapesProjetees }), [choix, etapesProjetees])
  const [export_, setExport] = useState<{ etat: 'pret' | 'encours' | 'erreur' | 'fait'; texte?: string }>({ etat: 'pret' })
  // Annotations gardées de la dernière projection de ce chapitre (navigateur seulement).
  const [gardees, setGardees] = useState<DonneesAnnotations | null>(null)
  const [avecAnnotations, setAvecAnnotations] = useState(true)
  // Classe de la projection (09/12/2026) : celle de l'heure en cours, sinon la dernière choisie, sinon « Sans classe ».
  const cl = useClasseLanceur(chapter)
  const synchro = cl.synchro
  const cible = useMemo(() => cibleDe(chapter, cl.classe), [chapter, cl.classe])
  const [, setVersion] = useState(0)
  useEffect(() => {
    let vivant = true
    // Annotations de CETTE classe : celles du navigateur, réconciliées avec le compte (0020) si le professeur est connecté.
    const lire = synchro ? synchro.reconcilier(cible).then((r) => (noterLecture(cible.cle), r.donnees)) : lireAnnotations(chapter, cible.classeId)
    void lire.then((d) => vivant && setGardees(d && aDesAnnotations(d) ? d : null))
    return () => {
      vivant = false
    }
  }, [chapter, cible, synchro])
  const conflit = synchro?.conflit(cible.cle) ?? null
  // « Ma préparation » (26/12/2026) : lue (et réconciliée avec le compte) au lanceur ; « Afficher pendant le cours » mémorisé.
  const ciblePrep = useMemo(() => ciblePreparation(chapter), [chapter])
  const [prep, setPrep] = useState<DonneesAnnotations | null>(null)
  const [afficherPrep, setAfficherPrep] = useState(() => lireAfficherPreparation(chapter))
  useEffect(() => {
    let vivant = true
    const lire = synchro ? synchro.reconcilier(ciblePrep).then((r) => (noterLecture(ciblePrep.cle), r.donnees)) : lireAnnotationsCle(ciblePrep.cle)
    void lire.then((d) => vivant && setPrep(d && preparationNonVide(d) ? d : null))
    return () => {
      vivant = false
    }
  }, [ciblePrep, synchro])
  const conflitPrep = synchro?.conflit(ciblePrep.cle) ?? null
  // Export « avec mes annotations » : la préparation dessous quand elle est affichée pendant le cours (comme en classe).
  const avecPrep = useMemo(() => (afficherPrep && prep ? fusionner(prep, gardees).donnees : gardees), [afficherPrep, prep, gardees])
  // Annotations des étapes choisies (l'export ne prend que celles-là) ; les autres restent gardées.
  const resume = useMemo(() => (avecPrep && aDesAnnotations(avecPrep) ? resumeDansSelection(avecPrep, construireDiapos(chapter, choixProjete).map((d) => d.cle)) : null), [avecPrep, chapter, choixProjete])
  const resumeTotal = avecPrep && aDesAnnotations(avecPrep) ? resumeAnnotations(avecPrep) : null
  const titre = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    enregistrerChoix(chapter, choix)
  }, [chapter, choix])
  useEffect(() => {
    titre.current?.focus({ preventScroll: true })
  }, [])

  const compte = useMemo(() => Object.fromEntries(chapter.sections.map((s) => [s.id, diaposEtape(s, choix.inclure).length])), [chapter, choix.inclure])
  const total = etapesProjetees.reduce((n, id) => n + (compte[id] ?? 0), 0)
  const toutes = visibles.length > 0 && visibles.every((s) => choix.etapes.includes(s.id))

  const basculerEtape = (id: string) =>
    setChoix((c) => ({ ...c, etapes: c.etapes.includes(id) ? c.etapes.filter((e) => e !== id) : ordonnees.filter((s) => s.id === id || c.etapes.includes(s.id)).map((s) => s.id) }))
  const basculerTous = () =>
    setChoix((c) => {
      const ids = new Set(visibles.map((s) => s.id))
      return { ...c, etapes: toutes ? c.etapes.filter((e) => !ids.has(e)) : ordonnees.filter((s) => ids.has(s.id) || c.etapes.includes(s.id)).map((s) => s.id) }
    })
  const basculerInclusion = (i: Inclusion) => setChoix((c) => ({ ...c, inclure: c.inclure.includes(i) ? c.inclure.filter((x) => x !== i) : [...c.inclure, i] }))

  function lancer() {
    if (etapesProjetees.length === 0) return
    enregistrerChoix(chapter, choix)
    if (cl.classes.length) memoriserClasse(chapter, cl.classe)
    const extra = cl.classe ? { classe: cl.classe } : undefined
    // Carte « Premiers pas » du tableau de bord : repère local « une projection a été lancée » (rien n'est envoyé).
    noterProjectionLancee()
    const pleinEcran = () => {
      const el = document.documentElement
      if (document.fullscreenEnabled && el.requestFullscreen && !document.fullscreenElement) el.requestFullscreen().catch(() => undefined)
    }
    if (choix.ecran === 'deux') {
      // `window.open` DANS le clic (sinon bloquée). Refusée : repli sur un écran, avec message.
      const f = ouvrirFenetreDiapos(urlProjection(chapter, choixProjete, 'diapos', extra))
      if (!f) {
        pleinEcran()
        navigate(urlProjection(chapter, choixProjete, 'seul', { repli: '1', ...extra }))
        return
      }
      navigate(urlProjection(chapter, choixProjete, 'prof', extra))
      return
    }
    pleinEcran()
    navigate(urlProjection(chapter, choixProjete, 'seul', extra))
  }

  /** « ✎ Préparer ou modifier à l'avance » : la projection en MODE PRÉPARATION (un écran, sans classe, sans plein écran). */
  function preparer() {
    if (etapesProjetees.length === 0) return
    enregistrerChoix(chapter, choix)
    navigate(urlProjection(chapter, choixProjete, 'seul', { preparation: '1' }))
  }

  async function telecharger(format: 'pptx' | 'pdf') {
    if (etapesProjetees.length === 0 || export_.etat === 'encours') return
    const nom = format === 'pptx' ? 'PowerPoint' : 'PDF'
    setExport({ etat: 'encours', texte: 'Préparation des diapos…' })
    try {
      const { telechargerProjection } = await import('../../lib/projection/exportPptx')
      await telechargerProjection(chapter, choixProjete, {
        format,
        annotations: avecAnnotations ? avecPrep : null,
        progression: (fait, n) => setExport({ etat: 'encours', texte: `Diapo ${fait} sur ${n}…` }),
      })
      setExport({ etat: 'fait', texte: `${nom} téléchargé.` })
    } catch (err) {
      console.warn(`Export ${nom}`, err)
      setExport({ etat: 'erreur', texte: `Le ${nom} n’a pas pu être préparé. Réessayez ; si cela se reproduit, choisissez moins de points.` })
    }
  }

  return (
    <div className="lanceur">
      <div className="lanceur-tete">
        <h1 id="lanceur-titre" ref={titre} tabIndex={-1}>
          Projeter en classe
        </h1>
        <button type="button" className="lanceur-fermer" aria-label="Fermer et revenir à la carte du chapitre" onClick={() => aller(null)}>
          <Pictogramme nom="fermer" taille={22} />
        </button>
      </div>
      <p className="lanceur-intro">Les diapos sont tirées du chapitre : titre, L’essentiel, figures, exemples révélés pas à pas, cartes « Teste-toi ». Le texte long du cours n’y est pas.</p>

      <fieldset className="lanceur-groupe">
        <legend className="lanceur-legende">
          Points à projeter
          <button type="button" className="lanceur-lien" onClick={basculerTous}>
            {toutes ? 'Aucun' : 'Tous'}
          </button>
        </legend>
        <ul className="lanceur-etapes">
          {visibles.map((s) => {
            const coche = choix.etapes.includes(s.id)
            const masque = masques.has(s.id)
            return (
              <li key={s.id}>
                <label className={`lanceur-etape${masque ? ' lanceur-etape-masquee' : ''}`}>
                  <input type="checkbox" checked={coche} onChange={() => basculerEtape(s.id)} />
                  <span className="lanceur-case" aria-hidden="true">
                    {coche && <Pictogramme nom="coche" taille={15} />}
                  </span>
                  <span className="lanceur-num">{s.number || '–'}</span>
                  <span className="lanceur-nom">
                    {titreCourt(s)}
                    {masque && <small className="lanceur-masque"> · masqué pour vos élèves</small>}
                  </span>
                  {coche && <span className="lanceur-compte">{compte[s.id]} diapos</span>}
                </label>
              </li>
            )
          })}
        </ul>
        {masques.size > 0 && (
          <button type="button" className="lanceur-lien lanceur-montrer-masques" aria-expanded={montrerMasques} onClick={() => setMontrerMasques((m) => !m)}>
            {montrerMasques ? `Cacher les points masqués (${masques.size})` : `Montrer les points masqués (${masques.size})`}
          </button>
        )}
      </fieldset>

      <fieldset className="lanceur-groupe">
        <legend className="lanceur-legende">Inclure</legend>
        <div className="lanceur-inclure">
          {INCLUSIONS.map((i) => {
            const coche = choix.inclure.includes(i.id)
            return (
              <label key={i.id} className="lanceur-option">
                <input type="checkbox" checked={coche} onChange={() => basculerInclusion(i.id)} />
                <span className="lanceur-case" aria-hidden="true">
                  {coche && <Pictogramme nom="coche" taille={15} />}
                </span>
                <span>{i.label}</span>
              </label>
            )
          })}
        </div>
      </fieldset>

      <fieldset className="lanceur-groupe">
        <legend className="lanceur-legende">Écran</legend>
        <div className="lanceur-ecrans">
          {(
            [
              ['un', 'Un écran'],
              ['deux', 'Deux écrans : notes + diapo suivante sur le portable'],
            ] as const
          ).map(([v, l]) => (
            <label key={v} className={`lanceur-puce${choix.ecran === v ? ' actif' : ''}`}>
              <input type="radio" name="lanceur-ecran" value={v} checked={choix.ecran === v} onChange={() => setChoix((c) => ({ ...c, ecran: v }))} />
              {l}
            </label>
          ))}
        </div>
      </fieldset>

      <ChoixClasseLanceur classes={cl.classes} classe={cl.classe} choisir={cl.choisir} />
      <BlocPreparationLanceur
        prep={prep}
        annee={chapter.level}
        classes={cl.classes.map((c) => c.nom)}
        nomClasse={cl.classe ? (cl.classes.find((c) => c.id === cl.classe)?.nom ?? null) : null}
        annotationsClasse={!!gardees && aDesAnnotations(gardees)}
        afficher={afficherPrep}
        setAfficher={(v) => {
          setAfficherPrep(v)
          memoriserAfficherPreparation(chapter, v)
        }}
        preparer={preparer}
        copier={async () => {
          if (!gardees) return
          // Copie (mêmes ids : la classe garde les siennes, jamais montrées deux fois — « jumeaux » de `preparation.ts`).
          const d = { ...gardees, maj: Date.now() }
          await enregistrerAnnotationsCle(ciblePrep.cle, d)
          if (synchro) {
            synchro.signaler(ciblePrep, d)
            void synchro.vider()
          }
          setPrep(d)
        }}
        conflit={conflitPrep}
        garder={async () => {
          await synchro?.garderCelleCi(ciblePrep.cle)
          setVersion((v) => v + 1)
        }}
        reprendre={async () => {
          if (!synchro) return
          const d = await reprendreAutreLanceur(synchro, ciblePrep)
          setPrep(d && preparationNonVide(d) ? d : null)
          setVersion((v) => v + 1)
        }}
      />
      {conflit && synchro && (
        <div className="lanceur-conflit" role="alert">
          <p>
            <strong>Une autre version de vos annotations existe</strong> (modifiée {dateConflit(conflit.maj)} {conflit.source === 'compte' ? 'sur un autre appareil' : 'dans ce navigateur, avant la connexion'}). La plus récente est
            gardée ; rien n’est perdu tant que vous n’avez pas choisi.
          </p>
          <div className="lanceur-conflit-actions">
            <button
              type="button"
              className="lanceur-pptx"
              onClick={async () => {
                await synchro.garderCelleCi(cible.cle)
                setVersion((v) => v + 1)
              }}
            >
              Garder celle-ci
            </button>
            <button
              type="button"
              className="lanceur-pptx"
              onClick={async () => {
                const d = await reprendreAutreLanceur(synchro, cible)
                setGardees(d && aDesAnnotations(d) ? d : null)
                setVersion((v) => v + 1)
              }}
            >
              Reprendre l’autre
            </button>
          </div>
        </div>
      )}
      <p className="lanceur-total" aria-live="polite">
        {etapesProjetees.length === 0 ? 'Cochez au moins un point.' : `${total} diapos · ${etapesProjetees.length} point${etapesProjetees.length > 1 ? 's' : ''}`}
      </p>
      <button type="button" className="lanceur-lancer" onClick={lancer} disabled={etapesProjetees.length === 0}>
        <Pictogramme nom="ecran" taille={18} />
        {choix.ecran === 'deux' ? 'Lancer (deux écrans)' : 'Lancer (plein écran)'}
      </button>
      {resume && resumeTotal && (
        <label className="lanceur-option lanceur-annotations">
          <input type="checkbox" checked={avecAnnotations} onChange={(e) => setAvecAnnotations(e.target.checked)} />
          <span className="lanceur-case" aria-hidden="true">
            {avecAnnotations && <Pictogramme nom="coche" taille={15} />}
          </span>
          <span>
            Avec mes annotations
            <small>{texteResumeLanceur(resume, resumeTotal)}</small>
          </span>
        </label>
      )}
      <div className="lanceur-exports">
        <button type="button" className="lanceur-pptx" onClick={() => void telecharger('pptx')} disabled={etapesProjetees.length === 0 || export_.etat === 'encours'} aria-describedby="lanceur-pptx-etat">
          <Pictogramme nom="telecharger" taille={18} />
          Télécharger en PowerPoint
        </button>
        <button type="button" className="lanceur-pptx" onClick={() => void telecharger('pdf')} disabled={etapesProjetees.length === 0 || export_.etat === 'encours'} aria-describedby="lanceur-pptx-etat">
          <Pictogramme nom="telecharger" taille={18} />
          Télécharger en PDF
        </button>
      </div>
      <p id="lanceur-pptx-etat" className={`lanceur-etat${export_.etat === 'erreur' ? ' erreur' : ''}`} role="status" aria-live="polite">
        {export_.texte ?? ''}
      </p>
      <EtatCompteAnnotations synchro={synchro} className="lanceur-compte" />
      <p className="lanceur-aide">Pendant la projection : flèches, Page préc. / suiv. (télécommande) ou Espace pour avancer ; B écran blanc ; G ou Échap vue d’ensemble ; S stylo ; F plein écran ; « ? » tous les raccourcis.</p>
    </div>
  )
}
