import type { Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { calcul, ligne, piege, resultat, utilise, verification } from "../../../export/corrigeTableau";
import type { EtapeS } from "../communSystemes";
import { champN, det, detL, divQ, l, q, qL, remplacerColonne, saisieNombres, signe, systemeL, t, VARS2, VARS3 } from "../communSystemes";
import { sommeProduitsL } from "../determinantCalcul/etapes";
import { sarrus } from "../communSystemes";
import type { ExerciceCR } from "./index";
import { remplacerLigne } from "./index";

type E = ExerciceCR;
const vars = (e: E) => (e.A.length === 2 ? VARS2 : VARS3);
const n = (e: E) => e.A.length;
/** Développement du calcul d'un déterminant (ordre 2 : ad − cb ; ordre 3 : Sarrus). */
function lignesDet(nom: string, M: number[][]): string[] {
  const v = det(M);
  if (M.length === 2) return [`${nom}=${detL(M)}=${signe(M[0][0])}\\cdot ${signe(M[1][1])}-${signe(M[1][0])}\\cdot ${signe(M[0][1])}=${v}`];
  const s = sarrus(M);
  const sD = s.desc.map((p) => p.reduce((a, b) => a * b, 1)).reduce((a, b) => a + b, 0);
  const sM = s.mont.map((p) => p.reduce((a, b) => a * b, 1)).reduce((a, b) => a + b, 0);
  // Produits descendants, puis montants, sur toute la largeur, chacun suivi de sa somme (d'un seul tenant, la ligne sortait
  // de la page).
  return [`${nom}=${detL(M)}`, sommeProduitsL(s.desc), `=${sD}`, sommeProduitsL(s.mont), `=${sM}`, `${nom}=${sD}-${signe(sM)}=${v}`];
}

export function donnees(e: E): Frag[] {
  return [t("On donne le système "), l(systemeL(e.A, e.b, vars(e))), t(".")];
}
export function consignePapier(_e: E): Frag[] {
  return [t("Résous ce système par la règle de Cramer.")];
}

export function etapesCR(e: E): EtapeS[] {
  const d = det(e.A);
  const sA: EtapeS = {
    id: "detA",
    libelle: "|A|",
    consigne: [t("Calcule d'abord le déterminant "), l("|A|"), t(" de la matrice des coefficients.")],
    ...saisieNombres([champN("|A|=", d, "ex : 1037", "déterminant de A")]),
    aide1: { texte: [t("A est formée des coefficients des inconnues (sans les termes indépendants). Si |A| ≠ 0, le système est de Cramer.")] },
    aide2: { texte: [l(`|A|=${detL(e.A)}`), t(n(e) === 2 ? " : ad − cb." : " : règle de Sarrus.")] },
    reponse: [l(`|A|=${d}`)],
    recap: [l(`|A|=${d}\\neq 0`), t(" : système de Cramer")],
    corrige: [
      utilise(undefined, [t("On commence toujours par |A| : |A| ≠ 0 ⇔ système de Cramer.")]),
      calcul(undefined, lignesDet("|A|", e.A).map((x) => ligne(x))),
      resultat(undefined, [l(`|A|=${d}\\neq 0`), t(" : la règle de Cramer s'applique.")]),
    ],
  };
  const etDet = vars(e).map((x, i) => {
    const Ai = remplacerColonne(e.A, i, e.b);
    const v = det(Ai);
    const ligneFausse = det(remplacerLigne(e.A, i, e.b));
    const nom = `|A_{${i + 1}}|`;
    const s: EtapeS = {
      id: `detA${i + 1}`,
      libelle: `|A${i + 1}|`,
      consigne: [t("Calcule "), l(nom), t(` (matrice A dont la colonne de ${x} est remplacée par les termes indépendants).`)],
      ...saisieNombres([champN(`${nom}=`, v, "ex : 1037", `déterminant de A${i + 1}`, ligneFausse !== v ? [[ligneFausse, "Les termes indépendants remplacent une colonne de A (celle de l'inconnue cherchée), pas une ligne."]] : [])]),
      aide1: { texte: [l(`A_{${i + 1}}`), t(` : on remplace la colonne des coefficients de ${x} par la colonne des termes indépendants ; les autres colonnes restent.`)] },
      aide2: { texte: [l(`${nom}=${detL(Ai)}`), t(" ; calcule.")] },
      reponse: [l(`${nom}=${v}`)],
      recap: [l(`${nom}=${v}`)],
      corrige: [calcul(undefined, lignesDet(nom, Ai).map((y) => ligne(y)))],
    };
    return { s, v };
  });
  const sol = etDet.map((x) => divQ(q(x.v), q(d)));
  const sS: EtapeS = {
    id: "solution",
    libelle: "Solution",
    consigne: [t("Déduis-en la solution du système.")],
    ...saisieNombres(
      vars(e).map((x, i) =>
        champN(`${x}=`, sol[i], "ex : 13/97", x, etDet[i].v !== 0 ? [[divQ(q(d), q(etDet[i].v)), `On divise |A${i + 1}| par |A|, pas l'inverse : ${x} = |A${i + 1}| / |A|.`]] : []),
      ),
      { enLigne: true },
    ),
    aide1: { texte: [t("Règle de Cramer : "), l("x_i=\\dfrac{|A_i|}{|A|}"), t(".")] },
    aide2: { texte: [l(vars(e).map((x, i) => `${x}=\\dfrac{${etDet[i].v}}{${d}}`).join("\\;;\\;")), t(" ; simplifie.")] },
    reponse: [l(`S=\\left\\{\\left(${sol.map((x) => qL(x)).join("\\,;\\,")}\\right)\\right\\}`)],
    recap: [l(`S=\\left\\{\\left(${sol.map((x) => qL(x)).join("\\,;\\,")}\\right)\\right\\}`)],
    corrige: [
      utilise(undefined, [l("x_i=\\dfrac{|A_i|}{|A|}")]),
      calcul(undefined, vars(e).map((x, i) => ligne(`${x}=\\dfrac{${etDet[i].v}}{${d}}=${qL(sol[i])}`))),
      resultat(undefined, [l(`S=\\left\\{\\left(${sol.map((x) => qL(x)).join("\\,;\\,")}\\right)\\right\\}`)]),
      verification(undefined, [t("Dans la première équation : ")], [ligne(`${e.A[0].map((a, j) => `${signe(a)}\\cdot ${sol[j].n < 0 || sol[j].d !== 1 ? `\\left(${qL(sol[j])}\\right)` : qL(sol[j])}`).join("+")}=${e.b[0]}`)]),
      piege(undefined, [t("Les termes indépendants remplacent une colonne, celle de l'inconnue cherchée.")]),
    ],
  };
  return [sA, ...etDet.map((x) => x.s), sS];
}

export function reponseBreve(e: E): Frag[] {
  const et = etapesCR(e);
  return et[et.length - 1].reponse;
}
