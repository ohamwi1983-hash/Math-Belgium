import type { Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { calcul, ligne, piege, resultat, utilise } from "../../../export/corrigeTableau";
import type { EtapeS } from "../communSystemes";
import { l, matriceL, opt, polyUneL, q, saisieChoix, saisieExpressionM, saisieListe, systemeL, t, termeL, VARS2, VARS3 } from "../communSystemes";
import type { ExerciceDS, MatM } from "./index";
import { evalM, evalV, natureEn, polyDet } from "./index";

type E = ExerciceDS;
const vars = (e: E) => (e.A.length === 2 ? VARS2 : VARS3);
/** α + βm en KaTeX : « 2m-1 », « -m », « 3 ». */
export const exprL = ([a, c]: [number, number]) => polyUneL([q(a), q(c)], "m");
function membreL(l: [number, number][], vs: string[]): string {
  let s = "";
  l.forEach(([a, c], j) => {
    if (a === 0 && c === 0) return;
    if (c === 0) s += termeL(a, vs[j], s === "");
    // Monôme en m (« 2mx », « -mz ») : sans parenthèses ; binôme : « (m-1)z ».
    else if (a === 0) s += termeL(c, `m${vs[j]}`, s === "");
    else s += `${s === "" ? "" : "+"}(${exprL([a, c])})${vs[j]}`;
  });
  return s === "" ? "0" : s;
}
export const systemeML = (e: E) => `\\begin{cases}${e.A.map((r, i) => `${membreL(r, vars(e))}=${exprL(e.b[i])}`).join("\\\\")}\\end{cases}`;
const detML = (A: MatM) => `\\begin{vmatrix}${A.map((r) => r.map(exprL).join("&")).join("\\\\")}\\end{vmatrix}`;

const LIB = { unique: "Une solution unique.", vide: "Aucune solution (impossible).", droite: "Simplement indéterminé (une infinité de solutions, en fonction de λ).", plan: "Doublement indéterminé (en fonction de λ et μ)." };
type Nat = keyof typeof LIB;

export function donnees(e: E): Frag[] {
  return [t("On donne le système "), l(systemeML(e)), t(", où m est un paramètre réel.")];
}
export function consignePapier(_e: E): Frag[] {
  return [t("Discute ce système en fonction de m : pour quelles valeurs de m a-t-il une solution unique ? Que se passe-t-il pour les autres valeurs ?")];
}

/** Exemple d'expression lisible et FAUSSE (|A| de l'instance différent). */
function exemplePoly(P: number[]): string {
  for (const [ex, c] of [
    ["7m^2 − 13m + 5", [5, -13, 7]],
    ["11m − 17", [-17, 11, 0]],
  ] as [string, number[]][])
    if (c.some((x, i) => x !== (P[i] ?? 0))) return `ex : ${ex}`;
  return "ex : 3m^2 + 19";
}

export function etapesDS(e: E): EtapeS[] {
  const P = polyDet(e.A).slice(0, 3);
  while (P.length > 1 && P[P.length - 1] === 0) P.pop();
  const PQ = P.map((x) => q(x));
  const sA: EtapeS = {
    id: "detA",
    libelle: "|A| en fonction de m",
    consigne: [t("Calcule le déterminant "), l("|A|"), t(" de la matrice des coefficients, en fonction de m (développe et réduis).")],
    ...saisieExpressionM("|A|=", "déterminant de A", PQ, exemplePoly(P)),
    aide1: { texte: [t(e.A.length === 2 ? "Ordre 2 : ad − cb, avec des termes qui contiennent m." : "Ordre 3 : règle de Sarrus (ou cofacteurs), puis développe et réduis en m.")] },
    aide2: { texte: [l(`|A|=${detML(e.A)}`)] },
    reponse: [l(`|A|=${polyUneL(PQ, "m")}`)],
    recap: [l(`|A|=${polyUneL(PQ, "m")}`)],
    corrige: [utilise(undefined, [t("Matrice des coefficients ; son déterminant décide : |A| ≠ 0 ⇔ solution unique.")]), calcul(undefined, [ligne(`|A|=${detML(e.A)}=${polyUneL(PQ, "m")}`)])],
  };
  const R = e.racines.map((x) => q(x));
  const sV: EtapeS = {
    id: "valeurs",
    libelle: "Valeurs qui annulent |A|",
    consigne: [t("Pour quelles valeurs de m a-t-on "), l("|A|=0"), t(" ?")],
    ...saisieListe("m", R, "ex : 13/7"),
    aide1: { texte: [t("Résous l'équation |A| = 0 (premier degré, ou second degré avec Δ).")] },
    aide2: { texte: [l(`${polyUneL(PQ, "m")}=0`)] },
    reponse: [l(e.racines.map((x) => `m=${x}`).join("\\;\\text{ ou }\\;"))],
    recap: [l(`|A|=0\\iff ${e.racines.map((x) => `m=${x}`).join("\\text{ ou }")}`)],
    corrige: [
      calcul(undefined, [ligne(`${polyUneL(PQ, "m")}=0`), ligne(`\\iff ${e.racines.map((x) => `m=${x}`).join("\\text{ ou }")}`)]),
      resultat(undefined, [t("Si "), l(e.racines.map((x) => `m\\neq ${x}`).join("\\text{ et }")), t(" : |A| ≠ 0, solution unique (règle de Cramer).")]),
    ],
  };
  const sN = e.racines.map((m0, k) => {
    const nat = natureEn(e, m0) as Nat;
    const A0 = evalM(e.A, m0);
    const b0 = evalV(e.b, m0);
    const s: EtapeS = {
      id: `nature${k + 1}`,
      libelle: `Pour m = ${m0}`,
      consigne: [t("Pour "), l(`m=${m0}`), t(", le système devient "), l(systemeL(A0, b0, vars(e))), t(". Que peut-on en dire ?")],
      ...saisieChoix((Object.keys(LIB) as Nat[]).filter((x) => e.A.length === 3 || x !== "plan").map((x) => opt(x, t(LIB[x]))), nat, LIB[nat], {
        unique: "Pour cette valeur, |A| = 0 : le système n'a pas une solution unique.",
        vide: "Les équations ne se contredisent pas : le système a des solutions.",
        droite: nat === "vide" ? "Deux équations (ou une combinaison) se contredisent : 0 = un nombre non nul." : "Compte les équations qui restent après échelonnement.",
      }),
      aide1: { texte: [t("|A| = 0 : pas de solution unique. Échelonne le système (ou compare les équations) : « 0 = k ≠ 0 » ⇒ impossible ; « 0 = 0 » ⇒ indéterminé.")] },
      aide2: { texte: [t("Matrice du système pour cette valeur : "), l(matriceL(A0.map((r, i) => [...r, b0[i]]), A0.length))] },
      reponse: [t(LIB[nat])],
      recap: [l(`m=${m0}`), t(` : ${LIB[nat].toLowerCase()}`)],
      corrige: [
        calcul(undefined, [ligne(`${matriceL(A0.map((r, i) => [...r, b0[i]]), A0.length)}`)], [t(`Pour m = ${m0} :`)]),
        resultat(undefined, [l(`m=${m0}`), t(` : ${LIB[nat].toLowerCase()}`)]),
        piege(undefined, [t("|A| = 0 ne veut pas dire « aucune solution » : il faut étudier le système.")]),
      ],
    };
    return s;
  });
  return [sA, sV, ...sN];
}

export function reponseBreve(e: E): Frag[] {
  return [
    t("Si "),
    l(e.racines.map((x) => `m\\neq ${x}`).join("\\text{ et }")),
    t(" : solution unique ; "),
    ...e.racines.flatMap((m0, k) => [l(`m=${m0}`), t(` : ${LIB[natureEn(e, m0) as Nat].toLowerCase()}${k < e.racines.length - 1 ? " ; " : ""}`)]),
  ];
}
