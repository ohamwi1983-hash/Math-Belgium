import { useCallback, useEffect, useId, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from 'react'
import type { ChapterContent } from '../../content/types'
import { useCompte } from '../../lib/compteContexte'
import { listerClasses, chargerHoraire } from '../../lib/carnetDonnees'
import { AGENDA_INACTIF, chargerAgenda } from '../../lib/agendaDonnees'
import { dateIso } from '../../lib/carnet'
import { creneauDeLaProjection } from '../../lib/projection/matiereProjetee'
import { suppressionDe } from '../../lib/projection/matiereDonnees'
import { aDesAnnotations, enregistrerAnnotationsCle, lireAnnotations, type DonneesAnnotations } from '../../lib/projection/annotations'
import type { ChoixProjection, Diapo as DonneesDiapo, Role } from '../../lib/projection/diapos'
import { texteBrut } from '../../lib/projection/diapos'
import { libelleChapitre, ordreCourant } from '../../lib/ordreChapitres'
import { classeIdValide, classeProposee, classesDeLAnnee, cleConservation, empreinte, tailleLisible, type ClasseCarnet } from '../../lib/projection/synchroAnnotations'
import { synchroPour, type CibleSynchro, type SynchroCompte } from '../../lib/projection/synchroCompte'
import { publierCours } from '../../lib/projection/publicationsCours'
import { donneesAnnotations, type MagasinAnnotations } from './magasinAnnotations'
import { AUCUNE_RETIREE, choixAPublier, donneesPartagees, elementsAnnotes, pageGardee, type PagesRetirees } from '../../lib/projection/choixPages'
import type { Projection } from './useProjection'
import { CLASSE_PREPARATION, chapitrePreparation, estClassePreparation } from '../../lib/projection/preparation'

/**
 * Annotations de projection PAR CLASSE et gardées dans le compte (09/12/2026, migration 0020) — côté React :
 * - `useCompteAnnotations` : le moteur de synchronisation (fenêtre qui pilote seulement : un écran, ou la vue du
 *   professeur ; jamais la fenêtre de la classe) ; `useSortieCompte` (page cachée / fermée) ;
 * - `useClasseProjection` : classe de la projection (`etat.classe`, partagée), changement de classe sur place,
 *   lecture du compte au lancement, conflit ;
 * - `ChoixClasse`, `EtatCompteAnnotations`, `DialogueConflit`, `BlocPublier` (fin de projection), et pour le lanceur
 *   `useClasseLanceur` + `ChoixClasseLanceur`.
 */

const vide = () => () => undefined
const zero = () => 0

export const cibleDe = (chapter: Pick<ChapterContent, 'levelSlug' | 'slug'>, classe: string | null): CibleSynchro =>
  // « Ma préparation » (26/12/2026) : chapitre `<niveau>/<slug>--preparation`, « classe » NULL (aucune migration).
  estClassePreparation(classe)
    ? { chapitre: chapitrePreparation(chapter), classeId: null, cle: chapitrePreparation(chapter) }
    : { chapitre: `${chapter.levelSlug}/${chapter.slug}`, classeId: classe, cle: cleConservation(chapter, classe) }

/** Cible de synchronisation de « Ma préparation » d'un chapitre. */
export const ciblePreparation = (chapter: Pick<ChapterContent, 'levelSlug' | 'slug'>): CibleSynchro => cibleDe(chapter, CLASSE_PREPARATION)

// ---------- classe choisie en dernier pour un chapitre (ce navigateur) ----------

const cleDerniere = (c: Pick<ChapterContent, 'levelSlug' | 'slug'>) => `projection-classe:${c.levelSlug}/${c.slug}`

export function lireDerniereClasse(c: Pick<ChapterContent, 'levelSlug' | 'slug'>): string | null {
  try {
    const v = localStorage.getItem(cleDerniere(c))
    return v === 'aucune' || classeIdValide(v) ? v : null
  } catch {
    return null
  }
}

export function memoriserClasse(c: Pick<ChapterContent, 'levelSlug' | 'slug'>, classe: string | null) {
  try {
    localStorage.setItem(cleDerniere(c), classe ?? 'aucune')
  } catch {
    // rien
  }
}

/** Classe dans l'adresse (`&classe=<id>`) : absente ou invalide = « Sans classe ». */
export function classeDepuisUrl(params: URLSearchParams): string | null {
  const c = params.get('classe')
  return classeIdValide(c) ? c : null
}

// ---------- moteur ----------

export function useCompteAnnotations(role: Role): SynchroCompte | null {
  const compte = useCompte()
  const pilote = role !== 'diapos'
  const client = compte.client
  const uid = compte.utilisateur?.id ?? null
  const actif = compte.etat === 'connecte' && compte.profil?.actif !== false
  const synchro = useMemo(() => (pilote && client && uid && actif ? synchroPour(client, uid) : null), [pilote, client, uid, actif])
  useSyncExternalStore(synchro?.abonner ?? vide, synchro?.lireVersion ?? zero)
  return synchro
}

/** À appeler APRÈS `useConservation` : ses écouteurs (enregistrement immédiat) passent d'abord. */
export function useSortieCompte(synchro: SynchroCompte | null) {
  useEffect(() => {
    if (!synchro) return
    const cache = () => {
      if (document.visibilityState === 'hidden') void synchro.vider()
    }
    const sortie = () => synchro.sortie()
    document.addEventListener('visibilitychange', cache)
    window.addEventListener('pagehide', sortie)
    return () => {
      document.removeEventListener('visibilitychange', cache)
      window.removeEventListener('pagehide', sortie)
      // « Quitter » (page de l'application qui reste ouverte) : tout part maintenant.
      void synchro.vider()
    }
  }, [synchro])
}

/** Lecture du compte faite il y a peu par le lanceur (même onglet) : pas relue au lancement. */
const luesRecemment = new Map<string, number>()
export const noterLecture = (cle: string) => luesRecemment.set(cle, Date.now())
/** Lu par le lanceur il y a moins d'une minute (et oublié : la prochaine fois, on relit). */
export function luRecemment(cle: string): boolean {
  const t = luesRecemment.get(cle)
  luesRecemment.delete(cle)
  return !!t && Date.now() - t < 60_000
}

export function useClasseProjection(p: {
  chapter: ChapterContent
  projection: Projection
  annotations: MagasinAnnotations
  sauver: () => void
  synchro: SynchroCompte | null
  role: Role
  /** « Ma préparation » (26/12/2026) : données du jour → données affichées (préparation remise dessous). */
  fusion?: (jour: DonneesAnnotations | null) => DonneesAnnotations | null
}) {
  const { chapter, projection, annotations, sauver, synchro, role } = p
  const fusionRef = useRef(p.fusion)
  fusionRef.current = p.fusion
  const classe = projection.etat.classe
  const cible = useMemo(() => cibleDe(chapter, classe), [chapter, classe])
  const compte = useCompte()
  const [classes, setClasses] = useState<ClasseCarnet[]>([])
  const etatRef = useRef(projection.etat)
  etatRef.current = projection.etat

  // Classes du carnet (vue qui pilote) : seulement celles de l'année du chapitre sont proposées.
  useEffect(() => {
    if (role === 'diapos' || !compte.client || compte.etat !== 'connecte') return
    let vivant = true
    listerClasses(compte.client).then(
      (l) => vivant && setClasses(l.map((c) => ({ id: c.id, nom: c.nom, niveau: c.niveau }))),
      () => undefined,
    )
    return () => {
      vivant = false
    }
  }, [role, compte.client, compte.etat])

  const { remplacerDonnees } = projection
  const poser = useCallback(
    (jour: DonneesAnnotations | null, c: string | null) => {
      // Préparation affichée : remise dessous (calculée AVANT de remplacer, depuis ce qui est affiché).
      const d = fusionRef.current ? fusionRef.current(jour) : jour
      // État d'abord (classe → clé de conservation de l'autre fenêtre), puis les annotations.
      remplacerDonnees({ classe: c, blanches: d?.blanches ?? {}, vues: d?.vues ?? {}, fond: d?.fond ?? 'uni', exercices: d?.exercices })
      annotations.remplacerTout(d?.pages ?? [], d?.ecrans)
    },
    [remplacerDonnees, annotations],
  )

  // Adresse tenue à jour (rechargement, fenêtre des diapos rouverte) — dans les deux fenêtres.
  useEffect(() => {
    // Mode préparation (26/12/2026) : pas de classe dans l'adresse (`&preparation=1` suffit).
    if (estClassePreparation(classe)) return
    try {
      const url = new URL(window.location.href)
      if ((url.searchParams.get('classe') ?? null) === classe) return
      if (classe) url.searchParams.set('classe', classe)
      else url.searchParams.delete('classe')
      window.history.replaceState(window.history.state, '', url.pathname + url.search + url.hash)
    } catch {
      // rien
    }
  }, [classe])

  // Lecture du compte pour la classe affichée (au lancement, puis à chaque changement de classe).
  useEffect(() => {
    if (!synchro) return
    if (luRecemment(cible.cle)) return
    let vivant = true
    const avant = empreinte(donneesAnnotations(annotations, etatRef.current))
    void synchro.reconcilier(cible).then((r) => {
      if (!vivant || !r.remplace || etatRef.current.classe !== cible.classeId) return
      if (empreinte(donneesAnnotations(annotations, etatRef.current)) !== avant) {
        // Écrit entre-temps : la version du compte est proposée, jamais posée par-dessus.
        if (r.donnees) void synchro.mettreDeCote(cible.cle, { donnees: r.donnees, source: 'compte', maj: r.donnees.maj })
        return
      }
      poser(r.donnees, cible.classeId)
    })
    return () => {
      vivant = false
    }
  }, [synchro, cible, annotations, poser])

  // Envoi refusé (version plus récente ailleurs) et version du compte gagnante : posée sur place.
  useEffect(() => {
    if (!synchro) return
    return synchro.ecouterRemplacement((cle, d) => {
      if (cle === cibleDe(chapter, etatRef.current.classe).cle) poser(d, etatRef.current.classe)
    })
  }, [synchro, chapter, poser])

  const changerClasse = useCallback(
    async (nouvelle: string | null) => {
      if (nouvelle === etatRef.current.classe) return
      sauver() // l'ancienne classe, tout de suite (et signalée au compte)
      void synchro?.vider()
      const d = await lireAnnotations(chapter, nouvelle)
      poser(d, nouvelle)
      memoriserClasse(chapter, nouvelle)
    },
    [sauver, synchro, chapter, poser],
  )

  const conflit = synchro?.conflit(cible.cle) ?? null
  const garder = useCallback(() => void synchro?.garderCelleCi(cible.cle), [synchro, cible.cle])
  const reprendre = useCallback(async () => {
    if (!synchro) return
    const d = await synchro.reprendreAutre(cible.cle)
    if (d) poser(d, cible.classeId)
  }, [synchro, cible, poser])

  const annee = useMemo(() => classesDeLAnnee(classes, chapter.levelSlug), [classes, chapter.levelSlug])
  const nomClasse = classe && !estClassePreparation(classe) ? (classes.find((c) => c.id === classe)?.nom ?? null) : null
  return { classe, nomClasse, classes: annee, toutes: classes, changerClasse, conflit, garder, reprendre, synchro }
}

export type ClasseProjection = ReturnType<typeof useClasseProjection>

// ---------- interface (vue du professeur seulement) ----------

/** « Classe : 4Gb ▾ » — discret, dans la palette « Télécharger » / le menu de la vue du professeur. */
export function ChoixClasse({ cp }: { cp: ClasseProjection }) {
  const id = useId()
  const options = cp.classes.some((c) => c.id === cp.classe) || !cp.classe ? cp.classes : [...cp.classes, ...cp.toutes.filter((c) => c.id === cp.classe)]
  if (options.length === 0 && !cp.classe) return null
  return (
    <label className="projection-classe" htmlFor={id}>
      <span>Classe</span>
      <select id={id} value={cp.classe ?? ''} onChange={(e) => void cp.changerClasse(e.target.value || null)} title="Les annotations sont gardées séparément pour chaque classe">
        <option value="">Sans classe</option>
        {options.map((c) => (
          <option key={c.id} value={c.id}>
            {c.nom}
          </option>
        ))}
      </select>
    </label>
  )
}

export function texteEtatCompte(s: SynchroCompte | null): string | null {
  if (!s) return null
  const st = s.statut
  switch (st.etat) {
    case 'ok':
      return s.enAttente() ? 'Enregistrement dans votre compte dans quelques secondes…' : 'Annotations gardées dans votre compte ✓'
    case 'envoi':
      return 'Enregistrement dans votre compte…'
    case 'attente':
      return 'En attente de connexion : gardées dans ce navigateur, envoyées dès le retour du réseau'
    case 'absente':
      return 'Gardées dans ce navigateur (pour les retrouver ailleurs : collez la migration 0020 dans Supabase)'
    case 'trop-gros':
      return `Trop volumineuses pour votre compte (${tailleLisible(st.taille)}, 2 Mo au plus) : gardées dans ce navigateur`
    case 'refus':
      return `${st.message} Gardées dans ce navigateur.`
    default:
      return null
  }
}

/** Petit indicateur discret : « Annotations gardées dans votre compte ✓ » / « en attente de connexion ». */
export function EtatCompteAnnotations({ synchro, className = '' }: { synchro: SynchroCompte | null; className?: string }) {
  useSyncExternalStore(synchro?.abonner ?? vide, synchro?.lireVersion ?? zero)
  const t = texteEtatCompte(synchro)
  if (!t) return null
  const etat = synchro?.statut.etat
  return (
    <span className={`projection-compte projection-compte--${etat} ${className}`} role="status" aria-live="polite">
      {t}
    </span>
  )
}

const dateHeure = (ms: number) => {
  if (!ms) return 'à une date inconnue'
  const d = new Date(ms)
  return `le ${d.toLocaleDateString('fr-BE', { day: 'numeric', month: 'long' })} à ${d.toLocaleTimeString('fr-BE', { hour: '2-digit', minute: '2-digit' })}`
}

/** « Une autre version de vos annotations existe (modifiée le … sur un autre appareil) : garder celle-ci / reprendre l'autre ». */
export function DialogueConflit({ conflit, nomClasse, garder, reprendre }: { conflit: { source: 'compte' | 'navigateur'; maj: number }; nomClasse: string | null; garder: () => void; reprendre: () => Promise<void> | void }) {
  const id = useId()
  const [occupe, setOccupe] = useState(false)
  return (
    <div className="projection-accueil projection-dialogue projection-conflit" role="alertdialog" aria-modal="true" aria-labelledby={`${id}-t`} aria-describedby={`${id}-d`} onClick={(e) => e.stopPropagation()}>
      <div>
        <h2 id={`${id}-t`}>Deux versions de vos annotations{nomClasse ? ` (${nomClasse})` : ''}</h2>
        <p id={`${id}-d`}>
          Une autre version de vos annotations existe (modifiée {dateHeure(conflit.maj)} {conflit.source === 'compte' ? 'sur un autre appareil' : 'dans ce navigateur, avant la connexion'}). Celle qui est affichée est la plus
          récente. Rien n’est perdu tant que vous n’avez pas choisi.
        </p>
        <div className="projection-accueil-actions">
          <button type="button" className="projection-bouton-plein" autoFocus disabled={occupe} onClick={garder}>
            Garder celle-ci
          </button>
          <button
            type="button"
            className="projection-bouton"
            disabled={occupe}
            onClick={async () => {
              setOccupe(true)
              await reprendre()
              setOccupe(false)
            }}
          >
            Reprendre l’autre
          </button>
        </div>
      </div>
    </div>
  )
}

// ---------- publication sur la page de classe (fin de projection) ----------

export function usePublication(p: {
  chapter: ChapterContent
  choix: Pick<ChoixProjection, 'etapes' | 'inclure'>
  diapos: DonneesDiapo[]
  annotations: MagasinAnnotations
  projection: Projection
  cp: ClasseProjection
  /** « Choisir les pages à partager » (13/12/2026) : pages retirées (vide = tout, le comportement d'avant). */
  retirees?: PagesRetirees
  /** « Ma préparation » affichée et non vide (26/12/2026) : publiée avec les annotations du jour, en un seul PDF. */
  avecPreparation?: boolean
}) {
  const compte = useCompte()
  const { chapter, choix, diapos, annotations, projection, cp } = p
  const retirees = p.retirees ?? AUCUNE_RETIREE
  const [etat, setEtat] = useState<{ phase: 'question' | 'encours' | 'fait' | 'refuse' | 'erreur'; texte: string }>({ phase: 'question', texte: '' })
  const disponible =
    !!cp.classe && !estClassePreparation(cp.classe) && !!cp.synchro && cp.synchro.statut.etat !== 'absente' && !!compte.client && !!compte.utilisateur && aDesAnnotations({ pages: annotations.instantane(), blanches: projection.etat.blanches, exercices: projection.etat.exercices })
  const publier = useCallback(async () => {
    if (!cp.classe || !compte.client || !compte.utilisateur) return
    const toutes = donneesAnnotations(annotations, projection.etat)
    // Pages décochées : ni dans la copie (leurs annotations sont retirées des données), ni dans le PDF, ni chez l'élève
    // (`choix.pages`). Les annotations gardées du professeur ne changent pas (copie).
    const elements = elementsAnnotes(diapos, toutes)
    const donnees = donneesPartagees(toutes, retirees)
    const choixPublie = choixAPublier({ etapes: choix.etapes, inclure: choix.inclure }, elements, retirees)
    const garder = retirees.size ? { garder: pageGardee(retirees) } : {}
    setEtat({ phase: 'encours', texte: 'Préparation du PDF…' })
    let pdf: Blob | null = null
    try {
      const { telechargerProjection } = await import('../../lib/projection/exportPptx')
      const b = await telechargerProjection(chapter, choix, { format: 'pdf', annotations: donnees, diapos, sortie: 'blob', leger: true, ...garder, progression: (f, n) => setEtat({ phase: 'encours', texte: `PDF : diapo ${f} sur ${n}…` }) })
      pdf = b instanceof Blob ? b : null
    } catch (e) {
      console.warn('PDF publié', e)
      pdf = null
    }
    setEtat({ phase: 'encours', texte: 'Envoi sur la page de la classe…' })
    const r = await publierCours(compte.client, compte.utilisateur.id, {
      classeId: cp.classe,
      chapitre: `${chapter.levelSlug}/${chapter.slug}`,
      titre: libelleChapitre(chapter, ordreCourant(), { titre: texteBrut(chapter.title) }),
      choix: choixPublie,
      donnees,
      pdf,
    })
    if (r.etat === 'ok') setEtat({ phase: 'fait', texte: `${r.message} Vos élèves le retrouvent dans « Cours projetés » de la page de la ${cp.nomClasse ?? 'classe'}.` })
    else if (r.etat === 'absente') setEtat({ phase: 'erreur', texte: 'Publication pas encore activée : collez la migration 0020 dans l’éditeur SQL de Supabase.' })
    else setEtat({ phase: 'erreur', texte: r.message })
  }, [cp.classe, cp.nomClasse, compte.client, compte.utilisateur, annotations, projection.etat, chapter, choix, diapos, retirees])
  return { disponible, etat, publier, refuser: () => setEtat({ phase: 'refuse', texte: '' }), nomClasse: cp.nomClasse, avecPreparation: !!p.avecPreparation }
}

export type Publication = ReturnType<typeof usePublication>

/** « Publier ces annotations sur la page de la 4Gb ? Oui / Pas cette fois » (dans la boîte de fin de projection). */
export function BlocPublier({ pub }: { pub: Publication }): ReactNode {
  if (!pub.disponible || pub.etat.phase === 'refuse') return null
  const classe = pub.nomClasse ? `la ${pub.nomClasse}` : 'la classe'
  return (
    <div className="projection-publier" role="group" aria-label="Publier sur la page de la classe">
      {pub.etat.phase === 'question' && pub.avecPreparation && (
        <>
          <p className="projection-publier-q">
            <strong>Publier sur la page de {classe} ?</strong> Les élèves verront votre préparation et les annotations du jour, en un seul PDF (lecture seule et
            téléchargement). Une copie figée : une retouche ultérieure de votre préparation ne la change pas. Vous pourrez la retirer depuis la page des élèves.
          </p>
          <div className="projection-publier-actions">
            <button type="button" className="mv-bouton" onClick={pub.refuser}>
              Pas cette fois
            </button>
            <button type="button" className="mv-bouton principal" onClick={() => void pub.publier()}>
              Oui, publier
            </button>
          </div>
        </>
      )}
      {pub.etat.phase === 'question' && !pub.avecPreparation && (
        <>
          <p className="projection-publier-q">
            <strong>Publier ces annotations sur la page de {classe} ?</strong> Vos élèves pourront revoir les diapos annotées (lecture seule) et télécharger le PDF. Une copie figée : vos
            annotations de travail continuent sans rien changer pour eux. Vous pourrez les retirer depuis la page des élèves.
          </p>
          <div className="projection-publier-actions">
            <button type="button" className="mv-bouton principal" onClick={() => void pub.publier()}>
              Oui, publier
            </button>
            <button type="button" className="mv-bouton" onClick={pub.refuser}>
              Pas cette fois
            </button>
          </div>
        </>
      )}
      {pub.etat.phase !== 'question' && (
        <p className={`projection-publier-etat${pub.etat.phase === 'erreur' ? ' erreur' : ''}`} role="status" aria-live="polite">
          {pub.etat.phase === 'fait' ? '✓ ' : ''}
          {pub.etat.texte}
        </p>
      )}
    </div>
  )
}

// ---------- lanceur ----------

/** Classe proposée au lancement : celle de l'heure en cours, sinon la dernière choisie, sinon « Sans classe ». */
export function useClasseLanceur(chapter: ChapterContent) {
  const compte = useCompte()
  const [classes, setClasses] = useState<ClasseCarnet[]>([])
  const [classe, setClasse] = useState<string | null>(() => {
    const d = lireDerniereClasse(chapter)
    return d && d !== 'aucune' ? d : null
  })
  const touche = useRef(false)
  const client = compte.client
  useEffect(() => {
    if (!client || compte.etat !== 'connecte') return
    let vivant = true
    void (async () => {
      try {
        const [liste, horaire, agenda] = await Promise.all([listerClasses(client), chargerHoraire(client).catch(() => null), chargerAgenda(client).catch(() => AGENDA_INACTIF)])
        if (!vivant) return
        const cls = liste.map((c) => ({ id: c.id, nom: c.nom, niveau: c.niveau }))
        setClasses(cls)
        let deLHeure: string | null = null
        if (horaire?.actif) {
          const maintenant = new Date()
          const minutes = maintenant.getHours() * 60 + maintenant.getMinutes()
          const t = creneauDeLaProjection({
            date: dateIso(maintenant),
            debut: minutes,
            // Une classe dont le cours commence dans les 10 minutes compte aussi (on prépare la projection à la sonnerie).
            fin: minutes + 10,
            niveau: chapter.levelSlug,
            classes: liste,
            grilles: horaire.grilles,
            cases: horaire.cases,
            supprimee: suppressionDe({ horaire, agenda, classes: liste }),
          })
          deLHeure = t?.classe.id ?? null
        }
        if (!touche.current) setClasse(classeProposee({ classes: cls, niveau: chapter.levelSlug, classeDeLHeure: deLHeure, derniere: lireDerniereClasse(chapter) }))
      } catch {
        // carnet absent ou panne : « Sans classe », comme avant
      }
    })()
    return () => {
      vivant = false
    }
  }, [client, compte.etat, chapter])
  const annee = useMemo(() => classesDeLAnnee(classes, chapter.levelSlug), [classes, chapter.levelSlug])
  // Une classe mémorisée qui n'est plus dans l'année du chapitre (supprimée…) : « Sans classe ».
  const effective = classe && (classes.length === 0 || annee.some((c) => c.id === classe)) ? classe : null
  return {
    classes: annee,
    classe: annee.length ? effective : null,
    choisir: (c: string | null) => {
      touche.current = true
      setClasse(c)
    },
    synchro: useCompteAnnotations('seul'),
  }
}

export function ChoixClasseLanceur({ classes, classe, choisir }: { classes: ClasseCarnet[]; classe: string | null; choisir: (c: string | null) => void }) {
  const id = useId()
  if (classes.length === 0) return null
  return (
    <fieldset className="lanceur-groupe">
      <legend className="lanceur-legende">Classe</legend>
      <label className="lanceur-classe" htmlFor={id}>
        <select id={id} value={classe ?? ''} onChange={(e) => choisir(e.target.value || null)}>
          <option value="">Sans classe</option>
          {classes.map((c) => (
            <option key={c.id} value={c.id}>
              {c.nom}
            </option>
          ))}
        </select>
        <small>Les annotations sont gardées séparément pour chaque classe (et dans votre compte).</small>
      </label>
    </fieldset>
  )
}

/** Lanceur : « Reprendre l'autre » écrit l'autre version dans ce navigateur et l'envoie au compte. */
export async function reprendreAutreLanceur(synchro: SynchroCompte, cible: CibleSynchro): Promise<DonneesAnnotations | null> {
  const d = await synchro.reprendreAutre(cible.cle)
  if (!d) return null
  await enregistrerAnnotationsCle(cible.cle, d)
  synchro.signaler(cible, d)
  void synchro.vider()
  return d
}
