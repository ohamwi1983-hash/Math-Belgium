/**
 * Saisie illisible (`parse_error`) dans un générateur — règle du professeur (`saisie-reponses.md`, A-0.5) :
 * rien n'est transmis au moteur, AUCUNE tentative n'est comptée, la réponse n'est jamais révélée et rien
 * n'est noté dans « Ma progression ». Le message suit le gabarit « <Nature> non reconnu(e) : écris …, par
 * exemple … . Cette saisie ne compte pas comme une tentative. », avec un exemple propre AU CHAMP (en
 * pratique : celui de son placeholder « ex : … », déjà choisi hors des tirages).
 *
 * Ce module ne dépend d'aucun générateur : les écrans de 4e, 5e et 6e l'importent (via
 * `useTentativeLisible`, `4e/components/RetourSaisie.tsx`, qui signale lui-même chaque refus).
 */

/** Fin commune de tous les messages de saisie illisible. */
export const FIN_ILLISIBLE = " Cette saisie ne compte pas comme une tentative.";

/**
 * Événement émis (sur `window`) à chaque saisie illisible refusée — signal d'ÉTAT lu par « Je bloque »
 * (`JeBloque.tsx`), qui compte les essais sans réussite de l'écran en cours sans lire le texte des messages.
 */
export const EVENEMENT_SAISIE_ILLISIBLE = "generateur:saisie-illisible";

export function signalerSaisieIllisible(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(EVENEMENT_SAISIE_ILLISIBLE));
}

/** « ex : 13/7 ou 2,4 » → « 13/7 ou 2,4 » (le placeholder sans son « ex : »). */
export function exempleDuPlaceholder(placeholder: string): string {
  return placeholder.replace(/^\s*ex\s*\.?\s*:\s*/i, "").trim();
}

/**
 * Message au gabarit du professeur. `debut` = « Effectif non reconnu : écris un nombre entier » ;
 * `exemple` = un exemple (ou un placeholder « ex : … », dont on garde l'exemple).
 * → « Effectif non reconnu : écris un nombre entier, par exemple 3. Cette saisie ne compte pas comme une tentative. »
 */
export function messageIllisible(debut: string, exemple: string, precision?: string): string {
  const ex = exempleDuPlaceholder(exemple);
  return `${debut}, par exemple ${ex}${precision ? ` ${precision}` : ""}.${FIN_ILLISIBLE}`;
}

/** Lettres qui ne sont pas une variable dans un exemple (fonctions, constantes, mots de liaison). */
const MOTS_NON_VARIABLES = /\b(?:pi|sqrt|rac|cbrt|ln|log|exp|sin|cos|tan|arcsin|arccos|arctan|abs|ou|et|e)\b/gi;

/**
 * Message construit à partir du placeholder du champ quand l'écran n'a pas de nature plus précise :
 * « Expression non reconnue : écris-la comme l'exemple, … » si l'exemple contient une variable (x, n, t, z…),
 * sinon « Nombre non reconnu : écris un nombre, … ».
 */
export function messageIllisibleSelonPlaceholder(placeholder: string): string {
  const exemple = exempleDuPlaceholder(placeholder);
  const lettres = exemple.replace(MOTS_NON_VARIABLES, "").replace(/[^A-Za-z]/g, "");
  if (lettres.length > 0) {
    return messageIllisible("Expression non reconnue : écris-la avec les signes du clavier (vérifie les parenthèses et les signes)", exemple);
  }
  return messageIllisible("Nombre non reconnu : écris un nombre (virgule ou point, ou une fraction avec /)", exemple);
}

/**
 * Écran à plusieurs cases (une réponse par case) : message construit à partir des exemples des cases.
 * Toutes les cases attendent un nombre → « Nombre non reconnu : écris un nombre dans chaque case … » ;
 * sinon → « Écriture non reconnue : écris chaque case comme son exemple … ». L'exemple cité est celui de la
 * première case qui en a un.
 */
export function messageIllisibleChamps(placeholders: readonly (string | undefined)[]): string {
  const exemples = placeholders.map((p) => exempleDuPlaceholder(p ?? "")).filter((e) => e !== "");
  if (exemples.length === 0) return messageIllisible("Écriture non reconnue : écris chaque réponse avec les signes du clavier (virgule ou point, fraction avec /)", "13/7 ou 2,4");
  const nombre = (e: string) => e.replace(MOTS_NON_VARIABLES, "").replace(/[^A-Za-z]/g, "").length === 0;
  if (exemples.every(nombre)) return messageIllisible("Nombre non reconnu : écris un nombre dans chaque case (virgule ou point, ou une fraction avec /)", exemples[0]);
  return messageIllisible("Écriture non reconnue : écris chaque case comme son exemple, avec les signes du clavier (vérifie les parenthèses)", exemples[0]);
}
