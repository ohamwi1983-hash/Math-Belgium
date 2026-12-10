import type { ProfilInstance } from "./genererFeuilleExercices";
import { avecGraine, tirerGraine } from "./codeExercice";

/**
 * « Cas particulier facultatif PARTOUT » (décision du professeur, 10/12/2026 — voir
 * `.claude/rules/feuilles-evaluations.md`, section « Cas particulier facultatif partout ») : un cas
 * particulier (paramètre nul ou égal à 1 qui supprime une étape, données directes, solution lisible sans
 * calcul…) n'est plus tiré PAR DÉFAUT nulle part — générateur en ligne, feuille d'exercices, évaluation,
 * examen — ; il reste disponible derrière la case « Inclure un cas particulier » du panneau.
 *
 * Module LÉGER (aucun adaptateur, aucun `docx`) : les applis des générateurs l'importent.
 *
 * Règle d'or : une graine donne TOUJOURS la même instance. On ne filtre JAMAIS au rejeu d'une graine
 * (`?code=` imprimé, plan du coffre) : on filtre au CHOIX d'une graine neuve — tirer une graine, rejouer la
 * génération sous `avecGraine`, consulter le profil, recommencer si c'est un cas particulier. Le
 * générateur lui-même n'est pas modifié.
 */

/** Paramètre au choix d'un adaptateur (`AdaptateurFeuilleExercices.parametresAuChoix`). `variete` :
 * choix de DIFFICULTÉ (racines irrationnelles, a entier, centre entier, dérivée donnée…), pas un cas
 * dégénéré — hors évaluation (où sa case garde son sens), son absence n'est jamais un cas particulier. */
export interface ParametreAuChoix {
  id: string;
  label: string;
  variete?: boolean;
}

/** Ce qu'une appli passe pour brancher le filtre : l'id du générateur (clé du cache), la fonction de
 * profil de SON adaptateur (`profilInstance`, mêmes instances que `genererAvecCode`) et ses paramètres
 * au choix s'il en a. */
export interface CasParticulierFacultatif<T> {
  id: string;
  profil: (instance: T) => ProfilInstance;
  parametres?: readonly ParametreAuChoix[];
}

/** Raccourci de déclaration (une ligne par appli). */
export function casParticulierFacultatif<T>(id: string, profil: (instance: T) => ProfilInstance, parametres?: readonly ParametreAuChoix[]): CasParticulierFacultatif<T> {
  return { id, profil, parametres };
}

/** L'instance est-elle un cas particulier facultatif ? Même règle que l'exercice « complet » de
 * l'évaluation par défaut (`evaluationLocal.ts::respecteContrainte`, `cas: 'complet'`, tous les
 * paramètres présents), sauf les paramètres `variete` : un identifiant qui n'est pas un paramètre au
 * choix → oui ; un paramètre absent (hors `parametresNonApplicables`) → oui, sauf s'il est `variete`. */
export function estCasParticulierFacultatif(profil: ProfilInstance, parametres?: readonly ParametreAuChoix[]): boolean {
  if (!profil.casParticulier) return false;
  const nonApplicables = profil.parametresNonApplicables ?? [];
  return profil.casParticulier.split("+").some((id) => {
    const parametre = parametres?.find((p) => p.id === id);
    if (!parametre) return true;
    return !parametre.variete && !nonApplicables.includes(id);
  });
}

/** Budget de la recherche : au moins `ESSAIS_MIN` tirages (un générateur lent ne s'arrête pas après un
 * seul essai), puis jusqu'à `ESSAIS_MAX` tant que le temps reste sous `BUDGET_MS`. Au-delà : la dernière
 * instance tirée (jamais de blocage, jamais d'exception). */
const ESSAIS_MIN = 12;
const ESSAIS_MAX = 400;
const BUDGET_MS = 40;
/** Une variante (ou un tirage libre) dont ce nombre de tirages consécutifs sont TOUS des cas
 * particuliers est retenue « entièrement particulière » (mis en cache : plus aucun filtre ni surcoût). */
const ESSAIS_TOUJOURS = 60;
const toujoursParticulier = new Set<string>();

/** Mesures (tests, page de contrôle) : nombre de tirages faits par le dernier appel. */
export const statistiquesTirage = { essais: 0 };

/**
 * Tirage NEUF sans cas particulier (générateur en ligne : premier exercice sans `?code=`, « Nouvel
 * exercice », variante choisie dans le sélecteur). `cle` : variante choisie, `null` / absente = tirage
 * libre — sert au cache des tirages ENTIÈREMENT particuliers (variante dont le nom annonce le cas,
 * générateur dont toutes les instances le sont) : choisie, elle continue à sortir.
 * `cas` absent : `generer()` tel quel (générateur sans profil).
 */
export function tirerSansCasParticulier<T>(cas: CasParticulierFacultatif<T> | undefined, generer: () => T, cle?: string | null): T {
  statistiquesTirage.essais = 0;
  if (!cas) return generer();
  const cleCache = `${cas.id}::${cle ?? "libre"}`;
  if (toujoursParticulier.has(cleCache)) return trace(cas, cleCache, generer());
  const fin = Date.now() + BUDGET_MS;
  let derniere: T | undefined;
  let essais = 0;
  while (essais < ESSAIS_MAX && (essais < ESSAIS_MIN || Date.now() < fin)) {
    const instance = avecGraine(tirerGraine(), generer);
    essais++;
    statistiquesTirage.essais = essais;
    let particulier: boolean;
    try {
      particulier = estCasParticulierFacultatif(cas.profil(instance), cas.parametres);
    } catch {
      return instance;
    }
    if (!particulier) return trace(cas, cleCache, instance);
    derniere = instance;
  }
  if (essais >= ESSAIS_TOUJOURS) toujoursParticulier.add(cleCache);
  return trace(cas, cleCache, derniere as T);
}

/** Trace de contrôle (build de développement / de test SEULEMENT : `window.__MB_TIRAGES_CAS__`, lue par les
 * vérifications Playwright) — rien en production. */
function trace<T>(cas: CasParticulierFacultatif<T>, cle: string, instance: T): T {
  if (import.meta.env?.DEV && typeof window !== "undefined") {
    let profil: ProfilInstance | null = null;
    try {
      profil = cas.profil(instance);
    } catch {
      /* profil illisible : rien à tracer */
    }
    const w = window as unknown as { __MB_TIRAGES_CAS__?: unknown[] };
    (w.__MB_TIRAGES_CAS__ ??= []).push({ cle, essais: statistiquesTirage.essais, casParticulier: profil?.casParticulier ?? null, facultatif: !!profil && estCasParticulierFacultatif(profil, cas.parametres) });
  }
  return instance;
}

/** Même chose, en fonction de génération (pour les applis qui passent un générateur à leur session :
 * `demarrerSession…(reglages, sansCasParticulier(CAS, genererLibre))`). */
export function sansCasParticulier<T>(cas: CasParticulierFacultatif<T> | undefined, generer: () => T, cle?: string | null): () => T {
  return () => tirerSansCasParticulier(cas, generer, cle);
}
