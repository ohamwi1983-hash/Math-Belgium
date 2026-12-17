/**
 * Format du nom des documents enregistrés DU PROFESSEUR (17/12/2026) : lu une fois par session dans son compte
 * (`carnet_reglages.nom_documents`, migration 0025 facultative) et gardé dans ce module, pour le panneau de conception
 * (nom proposé, fichiers téléchargés) et Mes documents (copies figées téléchargées). Réglé dans « Mon profil »
 * (`components/compte/NomDocumentsCarte.tsx`), qui le met à jour ici après l'enregistrement.
 *
 * Sans 0025 (ou sans compte) : le format choisi sur CET appareil (`localStorage`, commodité, try / catch), sinon le format
 * par défaut « numéro – classe – titre ». Le réglage ne renomme jamais un document déjà enregistré.
 */
import { useEffect, useSyncExternalStore } from 'react'
import type { SupabaseClient } from '@supabase/supabase-js'
import { lireFormatNomDocuments } from './compteDonnees'
import { FORMAT_NOM_DEFAUT, formatNomValide, lireFormatNom, type FormatNom } from './nomDocument'

const CLE_APPAREIL = 'math-belgium-format-nom-documents'

export type SourceFormatNom = 'defaut' | 'compte' | 'appareil'

interface Etat {
  format: FormatNom
  source: SourceFormatNom
  /** Professeur dont le format a été lu (une lecture par session et par compte). */
  proprietaire: string | null
}

let etat: Etat = { format: FORMAT_NOM_DEFAUT, source: 'defaut', proprietaire: null }
const abonnes = new Set<() => void>()
let enCours: string | null = null

function publier(suivant: Etat) {
  etat = suivant
  for (const f of abonnes) f()
}

/** Format choisi sur cet appareil (repli sans 0025). */
export function formatAppareil(): FormatNom | null {
  try {
    const brut = localStorage.getItem(CLE_APPAREIL)
    if (!brut) return null
    const f = JSON.parse(brut) as unknown
    return formatNomValide(f) ? lireFormatNom(f) : null
  } catch {
    return null
  }
}

export function garderFormatAppareil(f: FormatNom | null): void {
  try {
    if (f) localStorage.setItem(CLE_APPAREIL, JSON.stringify({ elements: f.elements, separateur: f.separateur }))
    else localStorage.removeItem(CLE_APPAREIL)
  } catch {
    /* stockage indisponible : le réglage vaut pour cette visite */
  }
}

export function formatNomCourant(): FormatNom {
  return etat.format
}

/** Après un enregistrement dans « Mon profil » : le panneau et Mes documents suivent tout de suite. */
export function definirFormatNomCourant(format: FormatNom, source: SourceFormatNom, proprietaire: string | null): void {
  publier({ format: lireFormatNom(format), source, proprietaire })
}

function sAbonner(f: () => void) {
  abonnes.add(f)
  return () => abonnes.delete(f)
}

/** Format du professeur connecté (`client` + `proprietaire`), sinon celui de l'appareil, sinon le défaut. */
export function useFormatNomDocuments(client: SupabaseClient | null, proprietaire: string | null): FormatNom {
  const courant = useSyncExternalStore(sAbonner, () => etat, () => etat)
  useEffect(() => {
    if (!client || !proprietaire) {
      const local = formatAppareil()
      const source: SourceFormatNom = local ? 'appareil' : 'defaut'
      if (etat.proprietaire !== null || etat.source !== source) publier({ format: local ?? FORMAT_NOM_DEFAUT, source, proprietaire: null })
      return
    }
    if (etat.proprietaire === proprietaire || enCours === proprietaire) return
    enCours = proprietaire
    lireFormatNomDocuments(client)
      .then((l) => {
        if (l.actif) publier({ format: l.format ?? FORMAT_NOM_DEFAUT, source: l.format ? 'compte' : 'defaut', proprietaire })
        else {
          const local = formatAppareil()
          publier({ format: local ?? FORMAT_NOM_DEFAUT, source: local ? 'appareil' : 'defaut', proprietaire })
        }
      })
      .catch(() => {
        // Panne de lecture : le format par défaut (ou celui de l'appareil) — jamais de blocage du panneau.
        const local = formatAppareil()
        publier({ format: local ?? FORMAT_NOM_DEFAUT, source: local ? 'appareil' : 'defaut', proprietaire })
      })
      .finally(() => {
        if (enCours === proprietaire) enCours = null
      })
  }, [client, proprietaire])
  return courant.format
}
