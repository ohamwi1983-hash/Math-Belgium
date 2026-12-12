import { useMemo, type ReactNode } from 'react'
import { motPoint } from '../../lib/ordrePoints'
import { Link } from 'react-router-dom'
import { findChapter } from '../../content/chaptersIndex'
import { dateIso, lignesPartiesVues, structureChapitre, texteBrut, type Classe, type Seance } from '../../lib/carnet'
import { dateCourteJour, dateJourLong, ordinal, predicatSuppression, type Evenement } from '../../lib/agendaEvenements'
import { devoirsEntre, prochainsCours, resumeDevoir } from '../../lib/carnetDevoirs'
import { ajouterJours } from '../../lib/calendrierFwb'
import { contenuEnregistre, ecartJours, nomEvaluation, texteMatiere } from '../../lib/evaluationAnnoncee'
import { lienProjection, prochaineInterro, resumeClasse } from '../../lib/espaceProfesseur'
import { creneauxDuJour, creneauxOublies, depuisParDefaut, seanceDuCreneau, type CaseHoraire, type Creneau } from '../../lib/horaire'
import { regrouperSignalements } from '../../lib/pasCompris'
import { resoudreReference } from '../../lib/lienChapitre'
import type { SignalementPasCompris } from '../../lib/pageClasseDonnees'
import { useCarnet } from './contexteCarnet'
import { trierRecentes } from './outilsCarnet'
import { heureFr } from '../../lib/habillageEspace'
import { IconeTrait } from '../compte/IconesEspace'

const minutesDe = (d: Date) => d.getHours() * 60 + d.getMinutes()

/** « 3e heure (10 h 20) » / « 1re–2e heures (8 h 25) » d'un créneau (heure à la française, habillage du 02/12/2026). */
function heureDuCreneau(c: Creneau): string {
  const n = c.heureFin > c.heureDebut ? `${ordinal(c.heureDebut)}–${ordinal(c.heureFin)} heures` : c.heureDebut === 0 ? 'heure zéro' : `${ordinal(c.heureDebut)} heure`
  return `${n} (${heureFr(c.debut)})`
}

export interface CoursANoter {
  creneau: Creneau
  aujourdhui: boolean
  /** Autres créneaux passés sans séance (14 derniers jours de classe). */
  autres: number
}

/**
 * Ce que la carte « Aujourd'hui » de la page d'une classe sait, calculé à partir du carnet SEUL (horaire 0003, agenda
 * 0006 pour les heures supprimées, séances notées) : le cours le plus récent pas encore noté (aujourd'hui commencé,
 * sinon un des 14 derniers jours de classe), et le prochain cours (plus tard aujourd'hui, sinon le prochain jour de cours
 * effectif). Sans horaire : rien des deux.
 */
export function etatDuJour(p: { classe: Classe; cases: CaseHoraire[]; seances: Seance[]; maintenant: Date }, ctx: ReturnType<typeof useCarnet>) {
  const aujourdhui = dateIso(p.maintenant)
  const m = minutesDe(p.maintenant)
  const cases = p.cases.filter((c) => c.classe_id === p.classe.id && ctx.grilles.some((g) => g.ecole_id === c.ecole_id))
  if (cases.length === 0) return { sansHoraire: true, aNoter: null, prochain: null }
  const supprimee = ctx.ctxAgenda ? predicatSuppression(ctx.ctxAgenda) : undefined
  const siennes = p.seances.filter((s) => s.classe_id === p.classe.id)
  const jour = creneauxDuJour(aujourdhui, ctx.grilles, cases, { supprimee }).creneaux.filter((c) => c.classe_id === p.classe.id)
  const commences = jour.filter((c) => c.debut <= m && !seanceDuCreneau(c, siennes))
  const oublies = creneauxOublies({ grilles: ctx.grilles, cases, seances: siennes, depuis: depuisParDefaut(aujourdhui), aujourdhui, maintenant: m, supprimee })
  const cle = (c: Creneau) => `${c.date}|${c.heureDebut}`
  const tous = new Map<string, Creneau>()
  for (const c of [...commences, ...oublies]) tous.set(cle(c), c)
  const liste = [...tous.values()].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : b.debut - a.debut))
  const aNoter: CoursANoter | null = liste[0] ? { creneau: liste[0], aujourdhui: liste[0].date === aujourdhui, autres: liste.length - 1 } : null
  const plusTard = jour.filter((c) => c.debut > m).sort((a, b) => a.debut - b.debut)[0]
  const suivant = plusTard
    ? { date: aujourdhui, creneau: plusTard }
    : (prochainsCours({ classeId: p.classe.id, apres: aujourdhui, grilles: ctx.grilles, cases, evenements: ctx.agenda.actif ? ctx.agenda.evenements : [], classes: ctx.classes, n: 1 })[0] ?? null)
  return { sansHoraire: false, aNoter, prochain: suivant }
}

/**
 * Carte « Aujourd'hui » (proposition A) : le cours à noter s'il y en a un, nommé (« Cours de 12h50 pas encore noté »),
 * ce qui a été fait la dernière fois, UN bouton principal « Noter la séance de 12h50 », et « Projeter le point n ».
 * Sans cours à noter : « Prochain cours : … », « Projeter le point n » en principal et « Noter une séance » en
 * secondaire. Une donnée absente (horaire, séance, chapitre) retire sa ligne, sans rien inventer.
 */
export function CarteAujourdhui({
  classe,
  seances,
  cases,
  maintenant,
  onNoter,
  onNoterCreneau,
}: {
  classe: Classe
  seances: Seance[]
  cases: CaseHoraire[]
  maintenant: Date
  onNoter: (classeId: string) => void
  onNoterCreneau?: (c: Creneau) => void
}) {
  const ctx = useCarnet()
  const aujourdhui = dateIso(maintenant)
  const etat = useMemo(() => etatDuJour({ classe, cases, seances, maintenant }, ctx), [classe, cases, seances, maintenant, ctx])
  const resume = useMemo(() => resumeClasse(classe, seances), [classe, seances])
  const derniere = useMemo(() => {
    const avecMatiere = trierRecentes(seances.filter((s) => s.classe_id === classe.id && s.parties.length > 0 && findChapter(s.niveau, s.chapitre)))
    return avecMatiere[0] ?? null
  }, [seances, classe.id])

  // « Dernière fois (lun. 30/11) : Ch. 2, point 2 vu, point 3 « Signe d'un produit » commencé. »
  let derniereFois: ReactNode = null
  if (derniere) {
    const ch = findChapter(derniere.niveau, derniere.chapitre)!
    const lignes = lignesPartiesVues(derniere.parties, structureChapitre(ch))
    const prog = resume.progression && resume.chapitre === ch ? resume.progression : null
    const etatDe = (id: string, entiere: boolean) => {
      const s = prog?.sections.find((x) => x.id === id)
      return (s ? s.vues === s.total : entiere) ? 'vu' : 'commencé'
    }
    const repere = resume.progression && resume.chapitre === ch ? resume.progression.numero : null
    derniereFois = (
      <p className="pc-jour-texte">
        Dernière fois ({dateCourteJour(derniere.date_seance)}) : <b>{repere !== null ? `Ch. ${repere}` : texteBrut(ch.title)}</b>
        {lignes.map((l, i) =>
          i === lignes.length - 1 ? (
            <span key={l.sectionId}>
              , <b>{l.numero > 0 ? `point ${l.numero} « ${l.titreSection} »` : motPoint(0, l.titreSection)}</b> {etatDe(l.sectionId, l.entiere)}
            </span>
          ) : (
            <span key={l.sectionId}>
              , {motPoint(l.numero, l.titreSection)} {etatDe(l.sectionId, l.entiere)}
            </span>
          ),
        )}
        .
      </p>
    )
  }

  const projeter = resume.chapitre && resume.etape ? { href: lienProjection(resume.chapitre, resume.etape.id), numero: resume.etape.numero, titre: resume.etape.titre, aFinir: resume.etape.vues > 0 && resume.etape.vues < resume.etape.total } : null
  const lienProjeter = (principal: boolean) =>
    projeter && (
      <Link className={principal ? 'carnet-bouton principal pc-jour-principal' : 'pc-lien'} to={projeter.href}>
        {principal && <IconeTrait nom="projeter" />}
        Projeter le {motPoint(projeter.numero, projeter.titre)}
        {!principal && <IconeTrait nom="chevron" taille={16} />}
      </Link>
    )

  const a = etat.aNoter
  if (a) {
    const c = a.creneau
    const quand = a.aujourdhui ? `Aujourd'hui · ${dateJourLong(aujourdhui)} · ${heureDuCreneau(c).replace(/ \(.*$/, '')}` : `À rattraper · ${dateJourLong(c.date)} · ${heureDuCreneau(c).replace(/ \(.*$/, '')}`
    const nom = a.aujourdhui ? `de ${heureFr(c.debut)}` : `du ${dateCourteJour(c.date)}`
    return (
      <section className="pc-jour a-noter" aria-labelledby="pc-jour-titre">
        <p className="pc-jour-quand">{quand}</p>
        <h2 id="pc-jour-titre" className="pc-jour-titre">
          {a.aujourdhui ? `Cours de ${heureFr(c.debut)} pas encore noté` : `Cours du ${dateJourLong(c.date)} (${heureFr(c.debut)}) pas encore noté`}
        </h2>
        {derniereFois}
        <div className="pc-jour-actions">
          <button type="button" className="carnet-bouton principal pc-jour-principal" onClick={() => (onNoterCreneau ? onNoterCreneau(c) : onNoter(classe.id))}>
            <IconeTrait nom="coche" />
            Noter la séance {nom}
          </button>
          {lienProjeter(false)}
          {a.autres > 0 && (
            <Link className="pc-lien" to="/carnet/aujourdhui">
              {a.autres === 1 ? 'Une autre séance à noter' : `${a.autres} autres séances à noter`}
              <IconeTrait nom="chevron" taille={16} />
            </Link>
          )}
        </div>
      </section>
    )
  }

  const p = etat.prochain
  return (
    <section className="pc-jour" aria-labelledby="pc-jour-titre">
      <p className="pc-jour-quand">Aujourd'hui · {dateJourLong(aujourdhui)}</p>
      <h2 id="pc-jour-titre" className="pc-jour-titre">
        {p
          ? `Prochain cours : ${p.date === aujourdhui ? "aujourd'hui" : dateJourLong(p.date)} · ${heureDuCreneau(p.creneau)}${projeter ? ` — ${motPoint(projeter.numero, projeter.titre)} ${projeter.aFinir ? 'à finir' : 'à voir'}` : ''}`
          : etat.sansHoraire
            ? `Aucun cours de la ${classe.nom} dans votre horaire`
            : 'Aucun cours à noter'}
      </h2>
      {derniereFois ?? <p className="pc-jour-texte">Rien de noté pour l’instant dans cette classe.</p>}
      {etat.sansHoraire && (
        <p className="pc-jour-texte">
          Ajoutez ses heures dans <Link to="/carnet/horaire">Mon horaire</Link> : la page dira alors quel cours noter.
        </p>
      )}
      <div className="pc-jour-actions">
        {lienProjeter(true)}
        <button type="button" className={projeter ? 'carnet-bouton' : 'carnet-bouton principal pc-jour-principal'} onClick={() => onNoter(classe.id)}>
          Noter la séance
        </button>
      </div>
    </section>
  )
}

/* ---------------------------------------------------------------------------------- À surveiller */

function Icone({ type }: { type: 'devoir' | 'evaluation' | 'difficulte' }) {
  return (
    <span className={`pc-ico ${type}`} aria-hidden="true">
      <IconeTrait nom={type === 'devoir' ? 'devoir' : type === 'evaluation' ? 'evaluation' : 'question'} taille={20} />
    </span>
  )
}

/** Chevron des lignes d'« À surveiller ». */
function Chevron() {
  return (
    <span className="pc-chevron" aria-hidden="true">
      <IconeTrait nom="chevron" />
    </span>
  )
}

/** Dernière évaluation passée de la classe (avant aujourd'hui) : interro de l'agenda ou interro faite notée dans une séance. */
export function derniereEvaluation(classeId: string, evenements: Evenement[], seances: Seance[], aujourdhui: string): string | null {
  const dates = [
    ...evenements.filter((e) => e.type === 'interrogation' && e.classe_id === classeId && e.du < aujourdhui).map((e) => e.du),
    ...seances.filter((s) => s.classe_id === classeId && s.evaluation_type === 'faite' && s.date_seance < aujourdhui).map((s) => s.date_seance),
  ].sort()
  return dates[dates.length - 1] ?? null
}

/**
 * « À surveiller » : trois lignes au plus, chacune menant à son détail — le devoir à rendre le plus proche (`?devoir=`),
 * la prochaine évaluation avec J−n (`?fiche=`), les élèves qui bloquent sur un point (`#ce-qui-coince`, qui ouvre le
 * bloc « Difficultés signalées »).
 */
export function ASurveiller({
  classe,
  seances,
  maintenant,
  pageEleves,
  signalements,
  onDifficultes,
}: {
  classe: Classe
  seances: Seance[]
  maintenant: Date
  pageEleves: 'publiee' | 'coupee' | 'aucune' | 'inactive'
  signalements: SignalementPasCompris[] | null
  onDifficultes: () => void
}) {
  const ctx = useCarnet()
  const aujourdhui = dateIso(maintenant)
  const base = `/carnet/classe/${classe.id}`
  const devoir = devoirsEntre(seances, aujourdhui, ajouterJours(aujourdhui, 28), classe.id).sort((x, y) => ((x.devoir_pour ?? '') < (y.devoir_pour ?? '') ? -1 : 1))[0]
  const interro = ctx.agenda.actif ? prochaineInterro(classe.id, ctx.agenda.evenements, aujourdhui) : null
  const lignes = signalements ? regrouperSignalements(signalements, classe.id) : []
  const top = lignes[0]
  const cible = top ? resoudreReference(`${top.chapitre}#${top.section}`) : null

  const items: ReactNode[] = []
  if (devoir) {
    items.push(
      <li key="devoir">
        <Link className="pc-surv-ligne" to={`${base}?devoir=${encodeURIComponent(devoir.id)}`}>
          <Icone type="devoir" />
          <span className="pc-surv-texte">
            <b>Devoir à rendre {devoir.devoir_pour ? dateJourLong(devoir.devoir_pour) : ''}</b>
            <span className="pc-surv-detail">{resumeDevoir(devoir, 80) || `donné le ${dateCourteJour(devoir.date_seance)}`}</span>
          </span>
          <Chevron />
        </Link>
      </li>,
    )
  }
  if (interro) {
    const annonce = seances.find((s) => s.evaluation_evenement === interro.id)
    const matiere = texteMatiere(contenuEnregistre(interro, annonce))
    const n = ecartJours(aujourdhui, interro.du)
    items.push(
      <li key="interro">
        <Link className="pc-surv-ligne" to={`${base}?fiche=${encodeURIComponent(interro.id)}`}>
          <Icone type="evaluation" />
          <span className="pc-surv-texte">
            <b>
              {nomEvaluation(interro.intitule, annonce?.evaluation_type)} {n === 0 ? "aujourd'hui" : dateJourLong(interro.du)} {n > 0 && <span className="pc-rappel">J−{n}</span>}
            </b>
            <span className="pc-surv-detail">{[matiere, pageEleves === 'publiee' ? 'publiée aux élèves' : null].filter(Boolean).join(' · ')}</span>
          </span>
          <Chevron />
        </Link>
      </li>,
    )
  }
  if (top) {
    items.push(
      <li key="difficultes">
        <a className="pc-surv-ligne" href="#ce-qui-coince" onClick={onDifficultes}>
          <Icone type="difficulte" />
          <span className="pc-surv-texte">
            <b>
              {top.total} élève{top.total > 1 ? 's' : ''} {top.total > 1 ? 'bloquent' : 'bloque'} sur {cible?.point ? `le ${cible.point}` : 'un point'}
            </b>
            <span className="pc-surv-detail">
              {[cible?.titreEtape ? `« ${cible.titreEtape} »` : null, top.questions.length > 0 ? `${top.questions.length} question${top.questions.length > 1 ? 's' : ''} reçue${top.questions.length > 1 ? 's' : ''}` : null, lignes.length > 1 ? `${lignes.length - 1} autre${lignes.length > 2 ? 's' : ''} point${lignes.length > 2 ? 's' : ''}` : null]
                .filter(Boolean)
                .join(' · ')}
            </span>
          </span>
          <Chevron />
        </a>
      </li>,
    )
  }

  return (
    <section className="pc-surv" aria-labelledby="pc-surv-titre">
      <h2 id="pc-surv-titre" className="pc-surv-titre">
        À surveiller
      </h2>
      {items.length === 0 ? <p className="pc-surv-vide">Rien à surveiller : aucun devoir à rendre, aucune évaluation annoncée, aucune difficulté signalée.</p> : <ul className="pc-surv-liste">{items}</ul>}
    </section>
  )
}
