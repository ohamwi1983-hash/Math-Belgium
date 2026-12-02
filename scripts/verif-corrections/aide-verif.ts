// Aide du parcours Playwright `verif-editeur.mjs` (esbuild → node) : textes du CODE des chapitres et empreintes,
// pour comparer avec ce que l'éditeur insère en base. NON importé par l'application.
import { findChapter } from '../../src/content/chaptersIndex'
import { ciblesModifiables, empreinteTexte, lireTexte } from '../../src/lib/correctionsCours'

export function texteDuCode(niveau: string, slug: string, cible: string): string | null {
  const c = findChapter(niveau, slug)
  return c ? lireTexte(c, cible) : null
}

export function empreinte(texte: string): string {
  return empreinteTexte(texte)
}

/** Toutes les cibles modifiables d'un chapitre, avec leur texte du code. */
export function ciblesAvecTexte(niveau: string, slug: string): { cible: string; texte: string }[] {
  const c = findChapter(niveau, slug)
  if (!c) return []
  return ciblesModifiables(c)
    .map((cible) => ({ cible, texte: lireTexte(c, cible) }))
    .filter((x): x is { cible: string; texte: string } => x.texte !== null)
}

/** Sections d'un chapitre (id, numéro). */
export function sections(niveau: string, slug: string): { id: string; number: number | string }[] {
  return (findChapter(niveau, slug)?.sections ?? []).map((s) => ({ id: s.id, number: s.number }))
}
