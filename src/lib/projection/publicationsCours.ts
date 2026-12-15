/**
 * « Cours projetés » publiés sur la page de classe (09/12/2026, migration 0020) — accès Supabase, client injecté.
 *
 * Professeur : `publierCours` (COPIE FIGÉE des annotations de la classe au moment de publier + PDF fabriqué sur son
 * appareil, envoyé dans le seau privé `projections`, chemin `<prof>/<classe>/<publication>.pdf` ; republier le même jour
 * le même chapitre REMPLACE), `listerCoursClasse`, `retirerCours` (ligne ET fichier), `renouvelerUrls` (URL signée du
 * PDF, 365 jours, renouvelée quand il lui reste moins de 60 jours).
 * Élève (sans compte) : `lireCoursProjetes(code)` / `lireCoursProjete(code, id)` — fonctions SECURITY DEFINER qui
 * vérifient le code de classe (mêmes protections et limite d'essais que `lire_page_classe`) et ne renvoient que les
 * publications de cette classe.
 */
import { cleDiapoActuelleDe, pointsActuelsDe } from '../correspondancePointsSite'
import type { SupabaseClient } from '@supabase/supabase-js'
import { traduireAnnotations, valider, type DonneesAnnotations } from './annotations'
import { migration0020Absente } from './annotationsCompte'
import {
  DUREE_URL_PDF_JOURS,
  RENOUVELER_URL_PDF_JOURS,
  TAILLE_MAX_COMPTE,
  TAILLE_MAX_PDF,
  cheminPdf,
  decoderTexte,
  encoderAnnotations,
  jourBruxelles,
  lireChoixPublie,
  lireCoursProjetes as lireListe,
  tailleLisible,
  type ChoixPublie,
  type CoursProjete,
} from './synchroAnnotations'

export const SEAU_PROJECTIONS = 'projections'

export interface CoursProjeteProf extends CoursProjete {
  pdfTaille: number | null
  pdfChemin: string | null
  taille: number
}

export type ResultatPublication =
  | { etat: 'ok'; id: string; remplace: boolean; pdf: 'ok' | 'trop-gros' | 'echec' | 'sans'; pdfTaille?: number; message: string }
  | { etat: 'absente' }
  | { etat: 'erreur'; message: string }

const messageErreur = (e: { code?: string; message?: string } | null | undefined): string => {
  const m = String(e?.message ?? '')
  if (String(e?.code) === '23514' && /200|250|retirez/i.test(m)) return m
  if (/fetch|network|load failed/i.test(m)) return 'Serveur injoignable : vérifiez la connexion, puis réessayez.'
  return 'Le serveur a refusé la publication.'
}

/**
 * Publie (ou remplace, même jour et même chapitre) la projection annotée d'une classe. `pdf` : fabriqué par l'appelant
 * (`telechargerProjection(…, { sortie: 'blob' })`) ; null : pas de PDF (les élèves peuvent le fabriquer eux-mêmes).
 */
export async function publierCours(
  c: SupabaseClient,
  uid: string,
  p: { classeId: string; chapitre: string; titre: string; choix: ChoixPublie; donnees: DonneesAnnotations; pdf: Blob | null; maintenant?: number },
): Promise<ResultatPublication> {
  try {
    const enc = await encoderAnnotations(p.donnees)
    if (enc.taille > TAILLE_MAX_COMPTE) return { etat: 'erreur', message: `Annotations trop volumineuses pour être publiées (${tailleLisible(enc.taille)}, 2 Mo au plus).` }
    const jour = jourBruxelles(p.maintenant ?? Date.now())
    const existe = await c.from('projection_publications').select('id, pdf_chemin').eq('classe_id', p.classeId).eq('chapitre', p.chapitre).eq('jour', jour).maybeSingle()
    if (existe.error) return migration0020Absente(existe.error) ? { etat: 'absente' } : { etat: 'erreur', message: messageErreur(existe.error) }
    let id: string
    const valeurs = { titre: p.titre.slice(0, 200), choix: p.choix, format: enc.format, donnees: enc.donnees, taille: enc.taille }
    const ancienne = existe.data as { id: string; pdf_chemin: string | null } | null
    if (ancienne) {
      id = ancienne.id
      const { error } = await c.from('projection_publications').update(valeurs).eq('id', id)
      if (error) return { etat: 'erreur', message: messageErreur(error) }
    } else {
      const { data, error } = await c.from('projection_publications').insert({ classe_id: p.classeId, chapitre: p.chapitre, ...valeurs }).select('id').single()
      if (error) return migration0020Absente(error) ? { etat: 'absente' } : { etat: 'erreur', message: messageErreur(error) }
      id = (data as { id: string }).id
    }
    // PDF : remplacé au même chemin (`upsert`) ; un PDF trop lourd ou refusé n'empêche pas la publication.
    let pdf: 'ok' | 'trop-gros' | 'echec' | 'sans' = 'sans'
    let pdfTaille: number | undefined
    if (p.pdf) {
      pdfTaille = p.pdf.size
      if (p.pdf.size > TAILLE_MAX_PDF) pdf = 'trop-gros'
      else {
        const chemin = cheminPdf(uid, p.classeId, id)
        const seau = c.storage.from(SEAU_PROJECTIONS)
        const envoi = await seau.upload(chemin, p.pdf, { upsert: true, contentType: 'application/pdf', cacheControl: '3600' })
        const signe = envoi.error ? null : await seau.createSignedUrl(chemin, DUREE_URL_PDF_JOURS * 86400)
        if (envoi.error || !signe || signe.error || !signe.data?.signedUrl) pdf = 'echec'
        else {
          const { error } = await c
            .from('projection_publications')
            .update({ pdf_chemin: chemin, pdf_taille: p.pdf.size, pdf_url: signe.data.signedUrl, pdf_expire: new Date(Date.now() + DUREE_URL_PDF_JOURS * 86400000).toISOString() })
            .eq('id', id)
          if (error) {
            pdf = 'echec'
            await seau.remove([chemin])
          } else pdf = 'ok'
        }
      }
    }
    if (pdf !== 'ok' && ancienne?.pdf_chemin) {
      // L'ancien PDF ne correspond plus aux annotations republiées : retiré.
      await c.storage.from(SEAU_PROJECTIONS).remove([ancienne.pdf_chemin])
      await c.from('projection_publications').update({ pdf_chemin: null, pdf_taille: null, pdf_url: null, pdf_expire: null }).eq('id', id)
    }
    const message =
      pdf === 'trop-gros'
        ? `Publié, sans PDF : il pèse ${tailleLisible(pdfTaille ?? 0)} (15 Mo au plus). Les élèves peuvent revoir le cours et fabriquer le PDF sur leur appareil.`
        : pdf === 'echec'
          ? 'Publié, mais le PDF n’a pas pu être envoyé : les élèves peuvent revoir le cours et fabriquer le PDF sur leur appareil.'
          : ancienne
            ? 'Publication du jour remplacée.'
            : 'Publié.'
    return { etat: 'ok', id, remplace: !!ancienne, pdf, ...(pdfTaille ? { pdfTaille } : {}), message }
  } catch (e) {
    return { etat: 'erreur', message: messageErreur(e as { message?: string }) }
  }
}

export type ListeCoursProf = { etat: 'absente' } | { etat: 'erreur'; message: string } | { etat: 'ok'; cours: CoursProjeteProf[] }

export async function listerCoursClasse(c: SupabaseClient, classeId: string): Promise<ListeCoursProf> {
  try {
    const { data, error } = await c
      .from('projection_publications')
      .select('id, chapitre, titre, jour, publie_le, pdf_url, pdf_taille, pdf_chemin, pdf_expire, taille')
      .eq('classe_id', classeId)
      .order('jour', { ascending: false })
    if (error) return migration0020Absente(error) ? { etat: 'absente' } : { etat: 'erreur', message: messageErreur(error) }
    const lignes = (data ?? []) as { id: string; pdf_taille: number | null; pdf_chemin: string | null; taille: number }[]
    const liste = lireListe(lignes)
    return {
      etat: 'ok',
      cours: liste.map((x) => {
        const l = lignes.find((y) => y.id === x.id)!
        return { ...x, pdfTaille: l.pdf_taille ?? null, pdfChemin: l.pdf_chemin ?? null, taille: Number(l.taille) || 0 }
      }),
    }
  } catch (e) {
    return { etat: 'erreur', message: messageErreur(e as { message?: string }) }
  }
}

/** Place occupée par les PDF publiés du professeur (toutes classes ; 250 Mo au plus, 0020). */
export async function placePdf(c: SupabaseClient): Promise<number | null> {
  try {
    const { data, error } = await c.from('projection_publications').select('pdf_taille')
    if (error) return null
    return ((data ?? []) as { pdf_taille: number | null }[]).reduce((s, x) => s + (x.pdf_taille ?? 0), 0)
  } catch {
    return null
  }
}

/** « Retirer » : la publication ET son PDF (l'URL signée meurt avec le fichier). */
export async function retirerCours(c: SupabaseClient, cours: Pick<CoursProjeteProf, 'id' | 'pdfChemin'>): Promise<string | null> {
  try {
    if (cours.pdfChemin) {
      const r = await c.storage.from(SEAU_PROJECTIONS).remove([cours.pdfChemin])
      if (r.error) return 'Le PDF n’a pas pu être supprimé : réessayez.'
    }
    const { error } = await c.from('projection_publications').delete().eq('id', cours.id)
    return error ? messageErreur(error) : null
  } catch (e) {
    return messageErreur(e as { message?: string })
  }
}

/** URL signée du PDF bientôt expirée : renouvelée (ouverture de la page des élèves du carnet). */
export async function renouvelerUrls(c: SupabaseClient, classeId: string): Promise<void> {
  try {
    const limite = new Date(Date.now() + RENOUVELER_URL_PDF_JOURS * 86400000).toISOString()
    const { data } = await c.from('projection_publications').select('id, pdf_chemin, pdf_expire').eq('classe_id', classeId)
    for (const l of (data ?? []) as { id: string; pdf_chemin: string | null; pdf_expire: string | null }[]) {
      if (!l.pdf_chemin || (l.pdf_expire && l.pdf_expire > limite)) continue
      const s = await c.storage.from(SEAU_PROJECTIONS).createSignedUrl(l.pdf_chemin, DUREE_URL_PDF_JOURS * 86400)
      if (s.error || !s.data?.signedUrl) continue
      await c.from('projection_publications').update({ pdf_url: s.data.signedUrl, pdf_expire: new Date(Date.now() + DUREE_URL_PDF_JOURS * 86400000).toISOString() }).eq('id', l.id)
    }
  } catch {
    // rien : l'élève garde « fabriquer le PDF sur mon appareil »
  }
}

// ---------- côté élève (sans compte) ----------

export type LectureCoursEleve =
  | { statut: 'ok'; cours: CoursProjete[] }
  | { statut: 'inconnu' }
  | { statut: 'trop_essais'; reessayerDans: number }
  | { statut: 'absente' }
  | { statut: 'injoignable' }

export async function lireCoursProjetes(c: SupabaseClient, code: string): Promise<LectureCoursEleve> {
  try {
    const { data, error } = await c.rpc('lire_cours_projetes', { p_code: code })
    if (error) return migration0020Absente(error) ? { statut: 'absente' } : { statut: 'injoignable' }
    const r = (data ?? {}) as { statut?: string; cours?: unknown; reessayer_dans?: number }
    if (r.statut === 'ok') return { statut: 'ok', cours: lireListe(r.cours) }
    if (r.statut === 'trop_essais') return { statut: 'trop_essais', reessayerDans: Number(r.reessayer_dans) || 60 }
    if (r.statut === 'inconnu') return { statut: 'inconnu' }
    return { statut: 'injoignable' }
  } catch {
    return { statut: 'injoignable' }
  }
}

export interface CoursProjeteLu {
  id: string
  niveau: string
  slug: string
  titre: string
  jour: string
  choix: ChoixPublie | null
  donnees: DonneesAnnotations | null
  pdfUrl: string | null
}

export type LectureUnCours = { statut: 'ok'; cours: CoursProjeteLu } | { statut: 'absent' } | { statut: 'inconnu' } | { statut: 'trop_essais'; reessayerDans: number } | { statut: 'absente' } | { statut: 'injoignable' }

/** Choix d'un cours publié AVANT le redécoupage du chapitre (`correspondancePoints.ts`) : points → héritiers, clés de
 * pages → clés actuelles (comme les annotations, `annotations.ts::traduireAnnotations`). */
function choixTraduit(choix: ChoixPublie | null, niveau: string, slug: string): ChoixPublie | null {
  if (!choix || !niveau || !slug) return choix
  const page = (cle: string) => (cle.startsWith('d:') ? `d:${cleDiapoActuelleDe(niveau, slug, cle.slice(2))}` : cle)
  const pages = choix.pages && ('sauf' in choix.pages ? { sauf: choix.pages.sauf.map(page) } : { seulement: choix.pages.seulement.map(page) })
  return { ...choix, etapes: pointsActuelsDe(niveau, slug, choix.etapes), ...(pages ? { pages } : {}) }
}

export async function lireCoursProjete(c: SupabaseClient, code: string, id: string): Promise<LectureUnCours> {
  try {
    const { data, error } = await c.rpc('lire_cours_projete', { p_code: code, p_id: id })
    if (error) return migration0020Absente(error) ? { statut: 'absente' } : { statut: 'injoignable' }
    const r = (data ?? {}) as Record<string, unknown>
    if (r.statut === 'trop_essais') return { statut: 'trop_essais', reessayerDans: Number(r.reessayer_dans) || 60 }
    if (r.statut === 'inconnu') return { statut: 'inconnu' }
    if (r.statut !== 'ok') return { statut: 'absent' }
    const chapitre = typeof r.chapitre === 'string' ? r.chapitre : ''
    const [niveau, slug] = chapitre.split('/')
    const texte = typeof r.format === 'string' && typeof r.donnees === 'string' ? await decoderTexte(r.format, r.donnees) : null
    let donnees: DonneesAnnotations | null = null
    try {
      donnees = texte ? traduireAnnotations(valider(JSON.parse(texte)), chapitre) : null
    } catch {
      donnees = null
    }
    const pdf = typeof r.pdf_url === 'string' && r.pdf_url.startsWith('https://') ? r.pdf_url : null
    return {
      statut: 'ok',
      cours: { id: String(r.id), niveau: niveau ?? '', slug: slug ?? '', titre: typeof r.titre === 'string' ? r.titre : '', jour: typeof r.jour === 'string' ? r.jour : '', choix: choixTraduit(lireChoixPublie(r.choix), niveau ?? '', slug ?? ''), donnees, pdfUrl: pdf },
    }
  } catch {
    return { statut: 'injoignable' }
  }
}
