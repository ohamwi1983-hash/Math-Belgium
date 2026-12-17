import { useEffect, useId, useRef, useState } from 'react'
import type { SupabaseClient } from '@supabase/supabase-js'
import type { CartoucheEcole } from '../../entrainement/export/cartouche'
import { enregistrerFigees, lireFigeesDuPlan, MESSAGE_0019 } from '../../lib/coffreFigees'
import type { PlanCoffre } from '../../lib/compteDonnees'
import { messageErreur } from '../../lib/compteValidation'
import { decoderQuestionsFigees, documentParDefaut, documentsDeLaSerie, nomFichierFige, nomTypeDocument, seriesFigees, type InstantaneQuestions } from '../../lib/questionsFigees'
import { figerDocumentsGeneres, htmlDocumentFige } from '../../lib/questionsFigeesDocuments'
import { avecTitreHtml, quoiDuDocument, titreFichierDocument, type SeparateurNom } from '../../lib/nomDocument'

/** Largeur de mise en page des documents (viewport `width=820` des documents générés), comme l'aperçu
 * du panneau (`ApercuDocument`). */
const LARGEUR_DOCUMENT = 820
const HAUTEUR_DOCUMENT = 1060

export type EtatTableFigees = 'chargement' | 'actif' | 'absent' | 'erreur'

/** Instantanés déjà décodés (clé : enregistrement + date de la copie) : revenir sur une fiche ne
 * relit rien. Rien n'est recalculé : c'est le texte stocké, décompressé. */
const CACHE = new Map<string, InstantaneQuestions>()

type Lecture = { etat: 'chargement' } | { etat: 'pret'; inst: InstantaneQuestions } | { etat: 'erreur'; texte: string }

/** « mercredi 2 décembre 2026 à 15 h 40 » (heure de Bruxelles). */
export function dateFigeeTexte(iso: string): string {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  const jour = d.toLocaleDateString('fr-BE', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Brussels' })
  const [h, m] = d.toLocaleTimeString('fr-BE', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Europe/Brussels' }).split(':')
  return `${jour} à ${Number(h)} h ${m}`
}

/**
 * Section « Questions » de la fiche du coffre (« copie figée des questions », 02/12/2026) : les documents
 * gardés à l'enregistrement (copie de chaque série, corrigé, grille, aménagée…), montrés et imprimés TELS
 * QUELS — rien n'est recalculé. Enregistrement d'avant : « Figer les questions » produit les documents à
 * partir des graines (pipeline du panneau, école par défaut) et les garde. 0019 absente : message.
 */
export function QuestionsFigeesBloc({
  plan,
  client,
  etatTable,
  figeLe,
  cartouche,
  onFige,
  onTableAbsente,
  separateur,
}: {
  plan: PlanCoffre
  client: SupabaseClient
  etatTable: EtatTableFigees
  /** Date de la copie figée (`undefined` : pas encore figé). */
  figeLe: string | undefined
  /** École par défaut + nom (+ logo) : cartouche des documents produits par « Figer les questions ». */
  cartouche: CartoucheEcole
  onFige: (planId: string, figeLe: string) => void
  onTableAbsente: () => void
  /** Séparateur du format du nom (17/12/2026) : « 12 – … – série A – énoncé.html ». */
  separateur?: SeparateurNom
}) {
  const id = useId()
  const cle = figeLe ? `${plan.id}|${figeLe}` : null
  const [lecture, setLecture] = useState<Lecture>(() => (cle && CACHE.has(cle) ? { etat: 'pret', inst: CACHE.get(cle)! } : { etat: 'chargement' }))
  const [choix, setChoix] = useState<number | null>(null)
  const [figeage, setFigeage] = useState<{ enCours: boolean; texte: string | null; erreur?: boolean }>({ enCours: false, texte: null })

  // Lecture de la copie figée de CET enregistrement (une ligne), puis décompression.
  useEffect(() => {
    setChoix(null)
    if (!cle) return
    const deja = CACHE.get(cle)
    if (deja) {
      setLecture({ etat: 'pret', inst: deja })
      return
    }
    let actif = true
    setLecture({ etat: 'chargement' })
    void (async () => {
      try {
        const r = await lireFigeesDuPlan(client, plan.id)
        if (!actif) return
        if (!r.actif) {
          onTableAbsente()
          return
        }
        if (!r.figees) {
          setLecture({ etat: 'erreur', texte: 'Copie figée illisible : utilisez « Figer à nouveau » pour la refaire à partir des exercices enregistrés.' })
          return
        }
        const d = await decoderQuestionsFigees(r.figees)
        if (!actif) return
        if (d.ok) {
          CACHE.set(cle, d.instantane)
          setLecture({ etat: 'pret', inst: d.instantane })
        } else
          setLecture({
            etat: 'erreur',
            texte:
              d.raison === 'navigateur'
                ? 'Ce navigateur ne sait pas ouvrir la copie figée (compression non prise en charge) : ouvrez Mes documents avec un navigateur à jour (Chrome, Edge, Firefox, Safari 16.4 ou plus récent).'
                : 'Copie figée illisible : utilisez « Figer à nouveau » pour la refaire à partir des exercices enregistrés.',
          })
      } catch (e) {
        if (actif) setLecture({ etat: 'erreur', texte: messageErreur(e) })
      }
    })()
    return () => {
      actif = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- une lecture par copie (enregistrement + date)
  }, [cle, client])

  useEffect(() => setFigeage({ enCours: false, texte: null }), [plan.id])

  async function figer() {
    setFigeage({ enCours: true, texte: 'Préparation des documents à partir des exercices enregistrés…' })
    try {
      // Pipeline du panneau (LOURD : adaptateurs, tirage par graines), chargé seulement ici.
      const { genererDocumentsDepuisPlan } = await import('../../lib/evaluationLocal')
      const contenu = { ...plan.contenu, entete: { ...plan.contenu.entete, cartouche } }
      const docs = await genererDocumentsDepuisPlan(contenu)
      const r = await figerDocumentsGeneres(docs)
      if (!r.ok) {
        setFigeage({ enCours: false, texte: 'Documents trop volumineux pour en garder une copie : les réglages et les exercices enregistrés suffisent à les retrouver (« Ouvrir dans le panneau »).', erreur: true })
        return
      }
      const date = await enregistrerFigees(client, plan.id, r.figees)
      if (date === null) {
        onTableAbsente()
        setFigeage({ enCours: false, texte: null })
        return
      }
      const d = await decoderQuestionsFigees(r.figees)
      if (d.ok) CACHE.set(`${plan.id}|${date}`, d.instantane)
      setFigeage({ enCours: false, texte: 'Questions figées : elles ne changeront plus, même si le site est mis à jour.' })
      onFige(plan.id, date)
    } catch (e) {
      console.error(e)
      setFigeage({ enCours: false, texte: `Impossible de figer les questions : ${messageErreur(e)}`, erreur: true })
    }
  }

  const titreId = `${id}-questions`
  const boutonFiger = (texte: string) => (
    <div className="profil-actions">
      <button type="button" className="carnet-bouton" data-action="figer" disabled={figeage.enCours} onClick={() => void figer()}>
        {figeage.enCours ? 'Préparation…' : texte}
      </button>
    </div>
  )
  const avis = figeage.texte && (
    <p className={`coffre-note${figeage.erreur ? ' compte-erreur-champ' : ''}`} role={figeage.erreur ? 'alert' : 'status'}>
      {figeage.texte}
    </p>
  )

  return (
    <section className="coffre-fiche-bloc coffre-figees-bloc" aria-labelledby={titreId} data-bloc="questions">
      <div className="coffre-fiche-ligne-titre">
        <h3 id={titreId} className="coffre-etiquette-bloc">
          Questions
        </h3>
      </div>
      {etatTable === 'chargement' ? (
        <p className="coffre-note">Chargement…</p>
      ) : etatTable === 'absent' ? (
        <p className="coffre-note">{MESSAGE_0019}</p>
      ) : etatTable === 'erreur' ? (
        <p className="coffre-note">Copie figée des questions momentanément indisponible : rechargez la page dans un instant.</p>
      ) : !figeLe ? (
        <>
          <p className="coffre-note">
            Questions pas encore figées : cet enregistrement garde ses réglages et ses exercices (mêmes graines). « Figer les questions » produit maintenant ses documents, avec votre
            école par défaut, et en garde le texte exact pour les voir et les imprimer d'ici.
          </p>
          {avis}
          {boutonFiger('Figer les questions')}
        </>
      ) : (
        <>
          <p className="coffre-note coffre-figees-date">
            Questions figées le {dateFigeeTexte(figeLe)} : le texte exact des documents, tel qu'à l'enregistrement. Une mise à jour du site ne le change pas.
          </p>
          {avis}
          {lecture.etat === 'chargement' ? (
            <p className="coffre-note" role="status">
              Ouverture des documents…
            </p>
          ) : lecture.etat === 'erreur' ? (
            <>
              <p className="coffre-note compte-erreur-champ" role="alert">
                {lecture.texte}
              </p>
              {boutonFiger('Figer à nouveau')}
            </>
          ) : (
            <Documents inst={lecture.inst} choix={choix} onChoix={setChoix} titre={plan.titre} idBase={id} separateur={separateur} />
          )}
        </>
      )}
    </section>
  )
}

/** Choix du document (série, puis copie / corrigé / grille / aménagée), aperçu, Imprimer, Télécharger. */
function Documents({ inst, choix, onChoix, titre, idBase, separateur }: { inst: InstantaneQuestions; choix: number | null; onChoix: (i: number) => void; titre: string; idBase: string; separateur?: SeparateurNom }) {
  const docs = inst.documents
  const i = choix !== null && docs[choix] ? choix : documentParDefaut(docs)
  const doc = docs[i]
  const series = seriesFigees(docs)
  const serie = doc.serie ?? ''
  const duSerie = documentsDeLaSerie(docs, serie)

  const [html, setHtml] = useState<{ i: number; texte: string } | null>(null)
  useEffect(() => {
    let actif = true
    void htmlDocumentFige(inst, i).then((texte) => {
      if (actif) setHtml({ i, texte })
    })
    return () => {
      actif = false
    }
  }, [inst, i])
  const pret = html && html.i === i ? html.texte : null
  // Aperçu : sans le script « #imprimer » (l'iframe est isolée, `sandbox` : il ne s'exécuterait pas et le
  // navigateur le signalerait) ; Imprimer / Télécharger gardent le document entier.
  const apercu = pret ? pret.replace(/<script>[\s\S]*?<\/script>/g, '') : null

  // URL blob du document choisi (Imprimer, Télécharger, Ouvrir en grand) ; libérée plus tard : un onglet
  // ouvert par un lien doit avoir eu le temps de la lire.
  const [url, setUrl] = useState<string | null>(null)
  const titreOnglet = titreFichierDocument(titre, quoiDuDocument({ type: doc.type, serieLettre: doc.serie, suffixe: doc.suffixe }, separateur), separateur)
  useEffect(() => {
    if (!pret) {
      setUrl(null)
      return
    }
    // Titre de l'onglet = nom du fichier (17/12/2026) : le navigateur le propose pour le PDF (« Imprimer »).
    const u = URL.createObjectURL(new Blob([avecTitreHtml(pret, titreOnglet)], { type: 'text/html;charset=utf-8' }))
    setUrl(u)
    return () => {
      window.setTimeout(() => URL.revokeObjectURL(u), 60_000)
    }
  }, [pret, titreOnglet])

  const cadre = useRef<HTMLDivElement>(null)
  const [largeur, setLargeur] = useState(LARGEUR_DOCUMENT)
  useEffect(() => {
    const el = cadre.current
    if (!el || typeof ResizeObserver === 'undefined') return
    const obs = new ResizeObserver(([e]) => setLargeur(e.contentRect.width))
    obs.observe(el)
    return () => obs.disconnect()
  }, [])
  const echelle = Math.min(1, largeur / LARGEUR_DOCUMENT)

  const choisirSerie = (s: string) => {
    const memeType = documentsDeLaSerie(docs, s).find((j) => docs[j].type === doc.type)
    onChoix(memeType ?? documentsDeLaSerie(docs, s)[0] ?? 0)
  }

  return (
    <div className="coffre-figees">
      {series.length > 1 && (
        <div className="coffre-pastilles coffre-figees-choix" role="group" aria-label="Série">
          {series.map((s) => (
            <button key={s || 'unique'} type="button" className="coffre-pastille" aria-pressed={s === serie} onClick={() => choisirSerie(s)}>
              {s ? `Série ${s}` : 'Document'}
            </button>
          ))}
        </div>
      )}
      {duSerie.length > 1 && (
        <div className="coffre-pastilles coffre-figees-choix" role="group" aria-label="Document">
          {duSerie.map((j) => (
            <button key={j} type="button" className="coffre-pastille" aria-pressed={j === i} onClick={() => onChoix(j)}>
              {nomTypeDocument(docs[j].type)}
            </button>
          ))}
        </div>
      )}
      <div className="coffre-apercu" ref={cadre} style={{ height: Math.round(HAUTEUR_DOCUMENT * echelle) }}>
        {pret ? (
          <iframe
            title={`Aperçu : ${doc.libelle}`}
            srcDoc={apercu ?? ''}
            sandbox=""
            tabIndex={0}
            style={{ width: LARGEUR_DOCUMENT, height: HAUTEUR_DOCUMENT, transform: `scale(${echelle})` }}
          />
        ) : (
          <p className="coffre-note" role="status">
            Ouverture du document…
          </p>
        )}
      </div>
      <p className="coffre-note" id={`${idBase}-doc`}>
        {doc.libelle}
      </p>
      <div className="profil-actions coffre-figees-actions">
        {url ? (
          <>
            <a className="carnet-bouton" href={`${url}#imprimer`} target="_blank" rel="noopener" aria-describedby={`${idBase}-doc`} data-action="imprimer-fige">
              Imprimer
            </a>
            <a className="carnet-bouton" href={url} download={nomFichierFige(titre, doc, separateur)} aria-describedby={`${idBase}-doc`} data-action="telecharger-fige">
              Télécharger (HTML)
            </a>
            <a className="carnet-bouton" href={url} target="_blank" rel="noopener" aria-describedby={`${idBase}-doc`}>
              Ouvrir en grand
            </a>
          </>
        ) : (
          <button type="button" className="carnet-bouton" disabled>
            Imprimer
          </button>
        )}
      </div>
    </div>
  )
}
