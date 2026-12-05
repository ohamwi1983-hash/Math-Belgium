import type { Frag } from "../../5e-4h/ui5e/ecransTrigo.types";
import { tx } from "../../5e-4h/ui5e/ecransTrigo.types";

/**
 * Consigne d'ÉCRAN (`DefinitionEcrans.consigneEcran`) = consigne du papier + la précision attendue, quand le placeholder
 * ne la porte plus (lot 4 de la saisie : « nombre exact », « valeur exacte » remplacés par un EXEMPLE « ex : 3√11 ou
 * 3sqrt(11) » ; la précision va dans la consigne, A-0.1). Le papier lit toujours `consigne` : il ne change pas.
 */
export function avecValeurExacte<E, P extends string>(consigne: (e: E, p: P) => Frag[], demandeExacte: (e: E, p: P) => boolean, phrase = " Donne la valeur exacte."): (e: E, p: P) => Frag[] {
  return (e, p) => (demandeExacte(e, p) ? [...consigne(e, p), tx(phrase)] : consigne(e, p));
}
