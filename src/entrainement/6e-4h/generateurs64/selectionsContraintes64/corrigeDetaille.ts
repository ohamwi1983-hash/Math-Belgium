// Copie 6e (4h) de `6e-6h/generateurs6e/denombrementCombine/corrigeDetaille.ts` (64gen75 ← 6gen44, « Analyse combinatoire », chantier GÉNÉRATEURS A du chapitre 6, 14/12/2026) — copiée pour que les deux années puissent diverger.
import type { EtapeCorrection, LigneCalcul } from "../../../export/genererFeuilleExercices";
import type { ExerciceDenombCombA, ExerciceDenombCombB, ExerciceDenombCombD, ExerciceDenombrementCombine, SousTypeDenombCombB } from "./core/denombrementCombine.types";
import { combinaisonBig, factorielleBig } from "../../../6e-6h/moteur6e/saisieCombinatoire";
import { milliers } from "../../../6e-6h/ui6e/fragmentsCombinatoire";
import { formuleB44, formuleMultinomiale44, termesD44 } from "./ui/formatDenombrementCombine";
import { RENVOI_COMBINAISONS_64, RENVOI_GROUPEMENTS_64, RENVOI_PERMUTATIONS_REP_64 } from "../../commun64/coursPointsCombinatoire64";
import { CC, calcul, finaliserCombinatoire, fx, ligne, lignesCombinaison, piege, produit, resultat, utiliseCours, verification } from "../../../6e-6h/ui6e/corrigeCombinatoire";

/**
 * Corrigé détaillé « comme au tableau » de `6gen44` (6e ch. 7, § 2), une lettre par écran — MÊME
 * source pour l'écran révélé (`AppCombinatoire.corrigeDetaille`) et pour le papier :
 * A) formule multinomiale, puis calcul par les choix successifs des groupes ; B) structure (et / ou /
 * rôle à part / un seul choix), puis calcul ; D) contrainte, deux termes, combinaison des termes. Copie 6e (4h)
 * `64gen75` : familles C et E retirées, renvois au cours par notion, notation Q du manuel.
 */

type E = ExerciceDenombrementCombine;

function corrigeA(e: ExerciceDenombCombA): EtapeCorrection[] {
  const formule = formuleMultinomiale44(e.n, e.tailles);
  const cs: { n: number; k: number }[] = [];
  let reste = e.n;
  e.tailles.slice(0, -1).forEach((t) => {
    cs.push({ n: reste, k: t });
    reste -= t;
  });
  const valeurs = cs.map((c) => combinaisonBig(c.n, c.k));
  const dernier = e.noms[e.noms.length - 1];
  const lignesB: LigneCalcul[] = [ligne(`N=${cs.map((c) => CC(c.n, c.k)).join("\\times ")}`, `les équipes l'une après l'autre ; l'équipe ${dernier} est formée des ${e.tailles[e.tailles.length - 1]} restants`)];
  if (cs.length > 1) lignesB.push(ligne(`=${produit(valeurs)}`, fx(cs.map((c, i) => `$${CC(c.n, c.k)}=${milliers(valeurs[i])}$`).join(" ; "))));
  else lignesB.push(...lignesCombinaison(cs[0].n, cs[0].k, false));
  if (cs.length > 1) lignesB.push(ligne(`=${milliers(e.resultat)}`));
  const out: EtapeCorrection[] = [
    utiliseCours("a", fx("Répartition de $n$ personnes en groupes nommés de tailles imposées, sans ordre dans un groupe : permutation avec répétition $Q_n^{n_1,n_2,\\ldots}=\\dfrac{n!}{n_1!\\times n_2!\\times\\cdots}$"), RENVOI_PERMUTATIONS_REP_64),
    calcul("a", [ligne(`${e.tailles.join("+")}=${e.n}`, `${e.objets} : ${e.noms.map((nom, i) => `${nom} ${e.tailles[i]}`).join(", ")}`), ligne(`N=${formule}`, "permutation avec répétition")]),
    resultat("a", fx(`$N=${formule}$`)),
    utiliseCours("b", fx("Même nombre en choisissant les équipes l'une après l'autre parmi les personnes restantes, par le principe multiplicatif"), RENVOI_GROUPEMENTS_64),
    calcul("b", lignesB),
    resultat("b", fx(`$N=${milliers(e.resultat)}$ répartitions.`)),
  ];
  if (e.n <= 10) {
    const num = factorielleBig(e.n);
    const den = e.tailles.reduce((a, t) => a * factorielleBig(t), 1n);
    out.push(verification("b", fx(`Par les factorielles : $${formule}=\\dfrac{${milliers(num)}}{${milliers(den)}}=${milliers(e.resultat)}$.`)));
  }
  out.push(piege("b", fx(`Calculer $${e.n}!$ sans diviser : $${e.n}!$ compte aussi l'ordre des personnes à l'intérieur de chaque équipe.`)));
  return out;
}

const RAISON_B: Record<SousTypeDenombCombB, string> = {
  roleDistingue: "une personne a un rôle à part : on la choisit d'abord, puis les autres (et → produit)",
  poolsSepares: "deux choix faits ensemble, dans deux ensembles différents (et → produit)",
  memeContrainte: "on choisit dans un groupe ou bien dans l'autre, jamais dans les deux (ou → somme)",
  partitionComplementaire: "choisir le premier groupe fixe le second : un seul choix",
};

const PIEGE_B: Record<SousTypeDenombCombB, string> = {
  roleDistingue: "Choisir tous les membres d'un coup : le membre au rôle à part se choisit séparément.",
  poolsSepares: "Additionner les deux choix : ils se font ensemble, on multiplie.",
  memeContrainte: "Multiplier : le choix se fait dans un groupe ou bien dans l'autre, on additionne.",
  partitionComplementaire: "Multiplier par le choix du second groupe : il est fixé par le premier.",
};

function corrigeB(e: ExerciceDenombCombB): EtapeCorrection[] {
  const formule = formuleB44(e);
  let lignesB: LigneCalcul[];
  switch (e.sousType) {
    case "roleDistingue": {
      const c = combinaisonBig(e.n - 1, e.k);
      lignesB = [...lignesCombinaison(e.n - 1, e.k), ligne(`N=${e.n}\\times ${milliers(c)}`, "rôle à part, puis le groupe"), ligne(`=${milliers(e.resultat)}`)];
      break;
    }
    case "poolsSepares": {
      const c1 = combinaisonBig(e.n1, e.k1);
      const c2 = combinaisonBig(e.n2, e.k2);
      lignesB = [...lignesCombinaison(e.n1, e.k1), ...lignesCombinaison(e.n2, e.k2), ligne(`N=${milliers(c1)}\\times ${milliers(c2)}`, "et : produit"), ligne(`=${milliers(e.resultat)}`)];
      break;
    }
    case "memeContrainte": {
      const c1 = combinaisonBig(e.n1, e.k);
      const c2 = combinaisonBig(e.n2, e.k);
      lignesB = [...lignesCombinaison(e.n1, e.k), ...lignesCombinaison(e.n2, e.k), ligne(`N=${milliers(c1)}+${milliers(c2)}`, "ou : somme"), ligne(`=${milliers(e.resultat)}`)];
      break;
    }
    case "partitionComplementaire":
      lignesB = lignesCombinaison(e.n, e.k).map((l, i) => (i === 0 ? { ...l, latex: `N=${l.latex}` } : l));
      break;
  }
  return [
    utiliseCours("a", fx("« Et » (deux choix faits ensemble) se traduit par un produit, « ou » (l'un, ou bien l'autre) par une somme ; un rôle à part se choisit d'abord ; choisir une partie peut fixer le reste"), RENVOI_GROUPEMENTS_64),
    calcul("a", [ligne(`N=${formule}`, RAISON_B[e.sousType])]),
    resultat("a", fx(`$N=${formule}$`)),
    utiliseCours("b", fx("On calcule chaque combinaison $C_n^k=\\dfrac{n!}{k!\\,(n-k)!}$, puis on les combine"), RENVOI_COMBINAISONS_64),
    calcul("b", lignesB),
    resultat("b", fx(`$N=${milliers(e.resultat)}$ choix.`)),
    piege("b", fx(PIEGE_B[e.sousType])),
  ];
}

function corrigeD(e: ExerciceDenombCombD): EtapeCorrection[] {
  const [a, b] = termesD44(e);
  const exclusion = e.typeContrainte === "exclusion";
  const formule = exclusion ? `${a}-${b}` : `${a}+${b}`;
  const [n1, k1, n2, k2] = exclusion ? [e.n, e.k, e.n - 2, e.k - 2] : [e.n - 2, e.k - 2, e.n - 2, e.k];
  return [
    utiliseCours("a", fx("« Jamais ensemble » : on compte tout, puis on retire les choix où les deux sont présents ; « ensemble ou pas du tout » : on additionne les deux cas permis"), RENVOI_GROUPEMENTS_64),
    calcul("a", [ligne(`N=${formule}`, exclusion ? "tous les choix, moins ceux qui contiennent les deux" : "les deux choisis (il reste k − 2 places), plus aucun des deux")]),
    resultat("a", fx(`$N=${formule}$`)),
    utiliseCours("b", fx("$C_n^k=\\dfrac{n!}{k!\\,(n-k)!}$ ; une fois les deux personnes placées ou écartées, il reste $n-2$ personnes"), RENVOI_COMBINAISONS_64),
    calcul("b", [...lignesCombinaison(n1, k1), ...lignesCombinaison(n2, k2)]),
    resultat("b", fx(`$${a}=${milliers(e.terme1)}$ ; $${b}=${milliers(e.terme2)}$`)),
    utiliseCours("c", fx(exclusion ? "On retire du total les choix interdits" : "On additionne les deux cas permis"), RENVOI_GROUPEMENTS_64),
    calcul("c", [ligne(`N=${milliers(e.terme1)}${exclusion ? "-" : "+"}${milliers(e.terme2)}`), ligne(`=${milliers(e.resultatFinal)}`)]),
    resultat("c", fx(`$N=${milliers(e.resultatFinal)}$ choix.`)),
    piege("c", fx(exclusion ? "Additionner les choix interdits au lieu de les retirer." : `Retirer $${a}$ du total : ici les deux personnes peuvent venir, à condition de venir ensemble.`)),
  ];
}

export function correctionDetailleeDenombrementCombine(e: E): EtapeCorrection[] {
  switch (e.famille) {
    case "A":
      return finaliserCombinatoire(corrigeA(e));
    case "B":
      return finaliserCombinatoire(corrigeB(e));
    case "D":
      return finaliserCombinatoire(corrigeD(e));
  }
}
