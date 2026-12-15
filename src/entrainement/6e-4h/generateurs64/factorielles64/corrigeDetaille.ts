// Copie 6e (4h) de `6e-6h/generateurs6e/equationsCombinatoires/corrigeDetaille.ts` (64gen72 ← 6gen101, « Analyse combinatoire », chantier GÉNÉRATEURS A du chapitre 6, 14/12/2026) — copiée pour que les deux années puissent diverger.
import type { EtapeCorrection, FragmentConsigne, LigneCalcul } from "../../../export/genererFeuilleExercices";
import { calcul, lettreEtape, ligne, piege, resultat, utilise, verification } from "../../../export/corrigeTableau";
import type { Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { Exercice101 } from "./core/equationsCombinatoires";
import { haut, nMin, phases101 } from "./core/equationsCombinatoires";
import { AL, CL, mil } from "../../../6e-6h/ui6e/nombresCombinatoireLotH";
import { membreGauche, membreValeur, nPlus, polynomeFactorise, polynomeLatex, produitValeur, reponse101 } from "./ui/formatEquationsCombinatoires";
import { RENVOI_ARRANGEMENTS_64, RENVOI_COMBINAISONS_64, RENVOI_PERMUTATIONS_64 } from "../../commun64/coursPointsCombinatoire64";

/**
 * Corrigé détaillé « comme au tableau » de `64gen72` (copie ajustée de `6gen101`), une lettre par écran : a) factorielles
 * écrites jusqu'au plus petit facteur puis simplifiées, polynôme (comme 6gen101) ; b) le polynôme donne la valeur du
 * quotient numérique (n remplacé par la bonne valeur), vérifiée en simplifiant directement les factorielles.
 */

type E = Exercice101;
const fr = (f: Frag[]): FragmentConsigne[] => f as FragmentConsigne[];
const t = tx;
const l = lx;
const par = (s: number) => (s === 0 ? "n" : `(${nPlus(s)})`);
const fac = (s: number) => (s === 0 ? "n!" : `(${nPlus(s)})!`);

function lignesPolynome(e: E): LigneCalcul[] {
  switch (e.variante) {
    case "quotient":
      return [
        ligne(`${membreGauche(e)}=\\dfrac{${par(e.s)}\\times ${par(e.s - 1)}\\times ${fac(e.s - 2)}}{${fac(e.s - 2)}}`, "factorielle écrite jusqu'au dénominateur"),
        ligne(`=${polynomeFactorise(e)}`, `on simplifie par ${e.s - 2 === 0 ? "n!" : `(${nPlus(e.s - 2)})!`}`),
        ligne(`=${polynomeLatex(e)}`, "on développe"),
      ];
    case "arrangement":
      return [ligne(`${AL("n", 2)}=\\dfrac{n!}{(n-2)!}`, "définition"), ligne(`=\\dfrac{n(n-1)\\times(n-2)!}{(n-2)!}`), ligne("=n(n-1)", "on simplifie par (n − 2)!"), ligne(`=${polynomeLatex(e)}`)];
    case "combinaison":
      return [ligne(`${CL("n", 2)}=\\dfrac{n!}{2!\\times(n-2)!}`, "définition"), ligne(`=\\dfrac{n(n-1)\\times(n-2)!}{2\\times(n-2)!}`), ligne("=\\dfrac{n(n-1)}{2}", "on simplifie par (n − 2)!"), ligne(`=${polynomeLatex(e)}`)];
  }
}

/** Valeur du polynôme en n = sol, écrite avec la forme factorisée. */
function lignesValeur(e: E): LigneCalcul[] {
  const h = haut(e);
  const n = e.sol;
  const lignes: LigneCalcul[] = [];
  if (e.variante === "quotient" && e.s !== 0) lignes.push(ligne(`${nPlus(e.s)}=${h}`, "le nombre du haut"), ligne(`n=${n}`));
  else lignes.push(ligne(`n=${n}`, "le nombre du haut"));
  lignes.push(ligne(`${membreValeur(e)}=${produitValeur(e)}`, `forme factorisée en n = ${n}`), ligne(`=${mil(e.V)}`));
  return lignes;
}

/** Vérification directe : on écrit la grande factorielle jusqu'à la petite. */
function verificationDirecte(e: E): string {
  const h = haut(e);
  const quot = `\\dfrac{${h}!}{${h - 2}!}=\\dfrac{${h}\\times ${h - 1}\\times ${h - 2}!}{${h - 2}!}=${h}\\times ${h - 1}`;
  if (e.variante === "combinaison") return `${CL(h, 2)}=\\dfrac{${h}!}{2!\\times ${h - 2}!}=\\dfrac{${h}\\times ${h - 1}}{2}=${mil(e.V)}`;
  if (e.variante === "arrangement") return `${AL(h, 2)}=${quot}=${mil(e.V)}`;
  return `${quot}=${mil(e.V)}`;
}

export function correctionDetaillee101(e: E): EtapeCorrection[] {
  const out: EtapeCorrection[] = [];
  const renvoi = e.variante === "quotient" ? RENVOI_PERMUTATIONS_64 : e.variante === "arrangement" ? RENVOI_ARRANGEMENTS_64 : RENVOI_COMBINAISONS_64;
  phases101(e).forEach((ph, i) => {
    const sq = lettreEtape(i);
    if (ph === "polynome") {
      out.push(
        utilise(sq, fr(e.variante === "quotient" ? [t(`Factorielle (${renvoi}) : `), l("(m+1)!=(m+1)\\times m!"), t(" ; on descend jusqu'à la factorielle du dénominateur.")] : [t(`Définitions (${renvoi}) : `), l(`${AL("n", "k")}=\\dfrac{n!}{(n-k)!}`), t(", "), l(`${CL("n", "k")}=\\dfrac{${AL("n", "k")}}{k!}`), t(".")])),
        calcul(sq, lignesPolynome(e)),
        resultat(sq, fr(reponse101(e, ph))),
      );
      return;
    }
    out.push(
      utilise(sq, fr([t("Le polynôme de l'étape précédente vaut pour tout nombre naturel "), l(`n\\ge ${nMin(e)}`), t(" : on remplace "), l("n"), t(" par la valeur qui donne "), l(membreValeur(e)), t(", sans calculer de factorielle.")])),
      calcul(sq, lignesValeur(e)),
      resultat(sq, fr(reponse101(e, ph))),
      verification(sq, fr([l(verificationDirecte(e))]), undefined),
      piege(
        sq,
        fr(
          e.variante === "quotient" && e.s !== 0
            ? [t("Remplacer "), l("n"), t(" par "), l(`${haut(e)}`), t(" : c'est "), l(nPlus(e.s)), t(" qui vaut "), l(`${haut(e)}`), t(".")]
            : e.variante === "combinaison"
              ? [t("Oublier de diviser par "), l("2!=2"), t(" : une combinaison ne tient pas compte de l'ordre.")]
              : [t("Calculer les deux factorielles en entier : c'est long et inutile, elles se simplifient.")],
        ),
      ),
    );
  });
  return out;
}
