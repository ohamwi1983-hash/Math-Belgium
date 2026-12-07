import type { EtapeCorrection } from "../../../export/genererFeuilleExercices";
import { calcul, latex, ligne, piege, resultat, texte, utilise } from "../../../export/corrigeTableau";
import type { ExercicePuissances } from "./index";
import { expL, nbFr, puissanceDeX, radicalDeX } from "./index";
import { affirmationDe, COURS_3, reponse } from "./format";
import { addF, fr56 } from "../../commun56/fraction56";

/**
 * Corrigé détaillé « comme au tableau » de `56gen102`, une lettre par écran (a, b) : « Ce qu'on utilise », « Calcul »,
 * « Résultat », un « Piège ».
 */

const t = texte;
const f = latex;
type E = ExercicePuissances;

export function correctionDetailleePuissances(e: E): EtapeCorrection[] {
  switch (e.variante) {
    case "calculer": {
      const c = e.calcul!;
      return [
        utilise("a", [t(`Pour a > 0 : ⁿ√(aᵐ) est a exposant m ⁄ n ${COURS_3}. Règles des puissances : on additionne les exposants d'un produit, on multiplie ceux d'une puissance de puissance, un inverse change le signe.`)]),
        calcul("a", c.lignes.map(([l, j]) => ligne(l, j))),
        resultat("a", reponse(e, "exposant")),
        piege("a", c.forme === "produitRadicaux" || c.forme === "quotientRadicaux" ? [t("Multiplier les exposants d'un produit : "), f("a^{p}\\cdot a^{q}=a^{p+q}"), t(", pas "), f("a^{pq}"), t(".")] : [t("Additionner les exposants d'une puissance de puissance : "), f("\\left(a^{p}\\right)^{q}=a^{pq}"), t(".")]),
        utilise("b", [t(c.r < 0 ? "Un exposant négatif donne l'inverse : k⁻ⁿ = 1 ⁄ kⁿ." : "Un exposant entier positif : on multiplie k par lui-même.")]),
        calcul("b", [ligne(`A=${c.k}^{${c.r}}${c.r < 0 ? `=\\dfrac{1}{${c.k}^{${-c.r}}}` : ""}=${nbFr(c.valeur)}`, c.r < 0 ? "inverse de la puissance positive" : "on calcule la puissance")]),
        resultat("b", reponse(e, "valeur")),
        piege("b", [t("Écrire un nombre négatif pour un exposant négatif : "), f("2^{-3}=\\dfrac{1}{8}"), t(", pas "), f("-8"), t(".")]),
      ];
    }
    case "ecrire": {
      const w = e.ecrire!;
      const s = w.s;
      const p = Math.abs(s.n);
      return [
        utilise("a", [t(`Pour x > 0 : ⁿ√(xᵐ) est x exposant m ⁄ n ${COURS_3}, puis les règles des puissances (même base).`)]),
        calcul("a", w.lignes.map(([l, j]) => ligne(l, j))),
        resultat("a", reponse(e, "versPuissance")),
        piege("a", [t("Échanger l'indice et la puissance : dans "), f("\\sqrt[n]{x^{m}}=x^{\\frac{m}{n}}"), t(", l'indice "), f("n"), t(" va au dénominateur.")]),
        utilise("b", [t("Le dénominateur de l'exposant est l'indice de la racine, le numérateur la puissance ; un exposant négatif donne un inverse.")]),
        calcul("b", [ligne(`g(x)=x^{${expL(s)}}${s.n < 0 ? `=\\dfrac{1}{x^{${expL(fr56(p, s.d))}}}` : ""}`, s.n < 0 ? "exposant négatif : inverse" : "dénominateur = indice de la racine"), ligne(`g(x)=${radicalDeX(s)}`, `racine d'indice ${s.d}, puissance ${p}`)]),
        resultat("b", reponse(e, "versRadical")),
        piege("b", [t("Laisser l'exposant fractionnaire, ou écrire "), f(`\\sqrt[${p === 1 ? 2 : p}]{x^{${s.d}}}`), t(" en échangeant les deux nombres.")]),
      ];
    }
    case "deriver": {
      const d = e.deriver!;
      const e1 = fr56(d.m, d.n);
      const lignesA =
        d.forme === "inverse"
          ? [ligne(`f(x)=\\dfrac{${d.c}}{x^{${expL(e1)}}}`, "ⁿ√(xᵐ) s'écrit x exposant m ⁄ n"), ligne(`f(x)=${puissanceDeX(d.r, d.coef)}`, "un inverse change le signe de l'exposant")]
          : d.forme === "produit"
            ? [ligne(`f(x)=${d.c === 1 ? "" : d.c === -1 ? "-" : d.c}x^{${d.a}}\\cdot x^{${expL(e1)}}`, "ⁿ√(xᵐ) s'écrit x exposant m ⁄ n"), ligne(`f(x)=${puissanceDeX(addF(fr56(d.a), e1), d.coef)}`, "même base : on additionne les exposants")]
            : [ligne(`f(x)=${puissanceDeX(d.r, d.coef)}`, "ⁿ√(xᵐ) s'écrit x exposant m ⁄ n")];
      return [
        utilise("a", [t(`Pour x > 0 : ⁿ√(xᵐ) est x exposant m ⁄ n ${COURS_3} ; un inverse change le signe de l'exposant.`)]),
        calcul("a", lignesA),
        resultat("a", reponse(e, "exposant")),
        piege("a", [t("Écrire "), f(`x^{\\frac{${d.n}}{${d.m}}}`), t(" : l'indice de la racine va au dénominateur.")]),
        utilise("b", [t(`Dérivée d'une puissance, pour tout exposant rationnel r ${COURS_3} : la dérivée de xʳ est r·xʳ⁻¹ ; un facteur constant reste devant.`)]),
        calcul("b", [
          ligne(`f'(x)=${nbFr(d.coef)}\\cdot ${d.r.d === 1 ? expL(d.r) : `\\dfrac{${d.r.n}}{${d.r.d}}`.replace("\\dfrac{-", "\\left(-\\dfrac{") + (d.r.n < 0 ? "\\right)" : "")}\\, x^{${expL(d.r)}-1}`.replace(/^f'\(x\)=1\\cdot /, "f'(x)=").replace(/\\left\(-\\dfrac\{(\d+)\}\{(\d+)\}\\right\)/, "\\left(-\\dfrac{$1}{$2}\\right)"), "on multiplie par l'exposant, puis on le diminue de 1"),
          ligne(`f'(x)=${puissanceDeX(d.rD, d.coefD)}`, "on simplifie"),
          ligne(`f'(x)=${radicalDeX(d.rD, d.coefD)}`, "avec un radical"),
        ]),
        resultat("b", reponse(e, "derivee")),
        piege("b", [t("Oublier le facteur "), f(expL(d.r)), t(" : c'est l'erreur du manuel pour la racine onzième de x⁷, dont la dérivée est "), f("\\dfrac{7}{11\\sqrt[11]{x^{4}}}"), t(".")]),
      ];
    }
    case "vraiFaux": {
      const etape = (lettre: string, p: "vf1" | "vf2"): EtapeCorrection[] => {
        const a = affirmationDe(e, p);
        return [
          utilise(lettre, [t(a.justifT)]),
          calcul(lettre, [ligne(a.justifL, a.vrai ? "les deux membres sont égaux" : a.theme === "valeurAbsolue" ? "contre-exemple" : "le membre de droite est différent")]),
          resultat(lettre, reponse(e, p)),
          piege(lettre, a.theme === "valeurAbsolue" ? [t("Oublier que la racine d'indice pair est toujours positive.")] : a.theme === "produit" || a.theme === "puissance" ? [t("Confondre « additionner » (produit) et « multiplier » (puissance de puissance) les exposants.")] : [t("Échanger l'indice de la racine et la puissance, ou confondre inverse et opposé.")]),
        ];
      };
      return [...etape("a", "vf1"), ...etape("b", "vf2")];
    }
  }
}
