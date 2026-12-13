import type { NatureDesignation } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lireNomsDesignation } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { Droite, Plan, Scene } from "./index";
import { P, alignes } from "./index";

/**
 * Lecture des DÉSIGNATIONS de 56gen126–56gen129 (points touchés sur la figure, ou noms tapés « AG », « (BDE) ») :
 * `null` = illisible (caractère qui n'est pas une lettre, point absent de la figure, nombre de points incomplet, même
 * point deux fois) — refusée SANS tentative ; sinon les noms. Trois points alignés pour un plan : lisible (c'est une
 * erreur de géométrie, jugée par la vérification).
 */

export function lireDesignation(s: Scene, nature: NatureDesignation, texte: string): string[] | null {
  const noms = lireNomsDesignation(texte ?? "");
  if (!noms) return null;
  const attendu = nature === "droite" ? 2 : nature === "plan" ? 3 : 1;
  if (noms.length !== attendu) return null;
  if (noms.some((n) => !s.points[n])) return null;
  if (new Set(noms).size !== noms.length) return null;
  return noms;
}

export const lireDroiteDesignee = (s: Scene, t: string) => lireDesignation(s, "droite", t) as Droite | null;
export function lirePlanDesigne(s: Scene, t: string): { plan: Plan; alignes: boolean } | null {
  const n = lireDesignation(s, "plan", t);
  if (!n) return null;
  return { plan: n, alignes: alignes(P(s, n[0]), P(s, n[1]), P(s, n[2])) };
}

export const FIN = " Cette saisie ne compte pas comme une tentative.";

export function messageIllisibleDesignation(nature: NatureDesignation, exemple: string): string {
  if (nature === "droite") return `Droite non reconnue : touche deux points de la figure, ou écris leurs deux noms, par exemple ${exemple}.${FIN}`;
  if (nature === "plan") return `Plan non reconnu : touche trois points de la figure, ou écris leurs trois noms, par exemple ${exemple}.${FIN}`;
  return `Point non reconnu : touche un point de la figure, ou écris son nom, par exemple ${exemple}.${FIN}`;
}
