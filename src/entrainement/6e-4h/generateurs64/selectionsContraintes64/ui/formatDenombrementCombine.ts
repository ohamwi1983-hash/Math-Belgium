// Copie 6e (4h) de `6e-6h/ui6e/formatDenombrementCombine.ts` (64gen75 ← 6gen44, « Analyse combinatoire », chantier GÉNÉRATEURS A du chapitre 6, 14/12/2026) — copiée pour que les deux années puissent diverger.
import type { ExerciceDenombrementCombine, SousTypeDenombCombB } from "../core/denombrementCombine.types";
import type { PhaseDenombrementCombine } from "../moteur/typesDenombrementCombine";
import { vaut } from "../../../../6e-6h/moteur6e/saisieCombinatoire";
import { f, milliers, t } from "../../../../6e-6h/ui6e/fragmentsCombinatoire";
import { RENVOI_PERMUTATIONS_REP_64 } from "../../../commun64/coursPointsCombinatoire64";
import type { FormatCombinatoire, FragmentConsigne } from "../../../../6e-6h/ui6e/fragmentsCombinatoire";

/**
 * Textes de `6gen44` (6e ch. 7, § 2) — audit, lots B et C : consignes, options et libellés en KaTeX
 * (plus de « C(n1,k1)×C(n2,k2) », « 10!/(3!*3!*4!) » ni « Cₙ₊₁² » en Unicode), aucun exemple de champ
 * qui soit une réponse, réponse attendue de l'écran « formule » = la FORMULE (avant : le nombre, affiché
 * aussi dans « Ce qu'on sait déjà »), aides à deux niveaux sans la réponse, messages ciblés.
 * Copie 6e (4h) `64gen75` : textes des familles C (répétition sans ordre) et E (anagrammes) retirés ; notation Q du manuel dans l'aide de A.
 */

type E = ExerciceDenombrementCombine;
type P = PhaseDenombrementCombine;

const OPTIONS_B: Record<SousTypeDenombCombB, string> = {
  roleDistingue: "Un rôle à part, puis un groupe : $n\\times C_{n-1}^{k}$",
  poolsSepares: "Deux choix indépendants : $C_{n_1}^{k_1}\\times C_{n_2}^{k_2}$",
  memeContrainte: "L'un ou l'autre groupe : $C_{n_1}^{k}+C_{n_2}^{k}$",
  partitionComplementaire: "Un seul choix, le reste suit : $C_n^{k}$",
};

function formuleMultinomiale(n: number, tailles: number[]): string {
  return `\\dfrac{${n}!}{${tailles.map((x) => `${x}!`).join("\\times ")}}`;
}

function formuleB(e: E & { famille: "B" }): string {
  switch (e.sousType) {
    case "roleDistingue":
      return `${e.n}\\times C_{${e.n - 1}}^{${e.k}}`;
    case "poolsSepares":
      return `C_{${e.n1}}^{${e.k1}}\\times C_{${e.n2}}^{${e.k2}}`;
    case "memeContrainte":
      return `C_{${e.n1}}^{${e.k}}+C_{${e.n2}}^{${e.k}}`;
    case "partitionComplementaire":
      return `C_{${e.n}}^{${e.k}}`;
  }
}

function termesD(e: E & { famille: "D" }): [string, string] {
  return e.typeContrainte === "exclusion" ? [`C_{${e.n}}^{${e.k}}`, `C_{${e.n - 2}}^{${e.k - 2}}`] : [`C_{${e.n - 2}}^{${e.k - 2}}`, `C_{${e.n - 2}}^{${e.k}}`];
}

export const FORMAT_6GEN44: FormatCombinatoire<E, P> = {
  consigneGenerale(e) {
    switch (e.famille) {
      case "A":
        return [t("Répartis les personnes dans les groupes de tailles imposées : écris la formule, puis calcule.")];
      case "B":
        return [t("Reconnais comment la sélection se construit (et, ou, un rôle à part, un seul choix), puis calcule.")];
      case "D":
        return [t("Deux personnes précises sont soumises à une contrainte : reconnais-la, calcule les deux termes, puis combine-les.")];
    }
  },
  donnees(e) {
    switch (e.famille) {
      case "A": {
        const liste = e.noms.map((nom, i) => `${e.tailles[i]} dans l'équipe ${nom}`).join(", ");
        return [[t(`On répartit ${e.n} ${e.objets} en ${e.k} équipes : ${liste}.`)], [t("De combien de façons peut-on former ces équipes ?")]];
      }
      case "B":
        return [f(e.contexte), [t("De combien de façons peut-on faire ce choix ?")]];
      case "D":
        return [[t(e.contexte)], [t("Combien de choix sont possibles ?")]];
    }
  },
  consigneEcran(e, p) {
    switch (e.famille) {
      case "A":
        return p === "aEcran1" ? [t("Écris la formule du nombre de répartitions, sans la calculer.")] : [t("Calcule ce nombre.")];
      case "B":
        return p === "bEcran1" ? [t("Quelle formule correspond à cette sélection ?")] : [t("Calcule le nombre de choix.")];
      case "D":
        if (p === "dEcran1") return [t("Comment traite-t-on cette contrainte ?")];
        if (p === "dEcran2") return [t("Calcule les deux termes de cette formule.")];
        return [t("Combine les deux termes : combien de choix sont possibles ?")];
    }
  },
  champs(e, p) {
    switch (e.famille) {
      case "A":
        return p === "aEcran1" ? [{ type: "texte", label: "Formule", apercu: true, nature: "formule" }] : [{ type: "texte", label: "Nombre de répartitions" }];
      case "B":
        return p === "bEcran1" ? [{ type: "choix", label: "", options: (Object.keys(OPTIONS_B) as SousTypeDenombCombB[]).map((v) => ({ valeur: v, label: OPTIONS_B[v] })) }] : [{ type: "texte", label: "Nombre de choix" }];
      case "D": {
        if (p === "dEcran1")
          return [
            {
              type: "choix",
              label: "",
              options: [
                { valeur: "exclusion", label: "Tous les choix, moins ceux qui contiennent les deux : $C_n^{k}-C_{n-2}^{k-2}$" },
                { valeur: "indissociable", label: "Les deux, plus aucun des deux : $C_{n-2}^{k-2}+C_{n-2}^{k}$" },
              ],
            },
          ];
        if (p === "dEcran2") {
          const [a, b] = termesD(e);
          return [
            { type: "texte", label: `$${a}$` },
            { type: "texte", label: `$${b}$` },
          ];
        }
        return [{ type: "texte", label: "Nombre de choix" }];
      }
    }
  },
  aides(e, p) {
    switch (e.famille) {
      case "A":
        if (p === "aEcran1") return [{ texte: `Répartir $n$ personnes en groupes nommés de tailles $n_1, n_2, \\ldots$ (sans ordre dans un groupe) : permutation avec répétition (${RENVOI_PERMUTATIONS_REP_64}).`, latex: "Q_n^{n_1,n_2,\\ldots}=\\dfrac{n!}{n_1!\\times n_2!\\times\\cdots}" }, { texte: `Ici $n=${e.n}$ et les tailles sont ${e.tailles.join(", ")}. Utilise « ! » et des parenthèses autour du dénominateur.` }];
        return [{ texte: "Calcule chaque factorielle (ou utilise la touche $x!$ de la calculatrice), puis divise." }, { texte: "Tu peux aussi choisir les groupes l'un après l'autre : $C_n^{n_1}\\times C_{n-n_1}^{n_2}\\times\\cdots$" }];
      case "B":
        if (p === "bEcran1") return [{ texte: "« Et » (deux choix faits ensemble) se traduit par une multiplication, « ou » (l'un, ou bien l'autre) par une addition ; choisir une partie fixe aussi le reste." }, { texte: e.sousType === "roleDistingue" ? "Une personne a-t-elle un rôle différent des autres ?" : e.sousType === "poolsSepares" ? "Les deux choix se font-ils tous les deux, dans deux ensembles différents ?" : e.sousType === "memeContrainte" ? "Faut-il choisir dans un groupe ou bien dans l'autre, jamais dans les deux ?" : "Une fois le premier groupe choisi, reste-t-il un choix à faire pour l'autre ?" }];
        return [{ texte: "Calcule chaque combinaison avec $C_n^k=\\dfrac{n!}{k!\\,(n-k)!}$ (touche nCr)." }, { texte: `Formule de la situation : $${formuleB(e)}$.` }];
      case "D":
        if (p === "dEcran1") return [{ texte: "« Jamais ensemble » : on compte tout, puis on retire les choix où les deux sont présents. « Ensemble ou pas du tout » : on additionne les deux cas permis." }, { texte: "Relis la contrainte : interdit-elle un cas, ou n'en permet-elle que deux ?" }];
        if (p === "dEcran2") return [{ texte: "$C_n^k=\\dfrac{n!}{k!\\,(n-k)!}$ (touche nCr)." }, { texte: "Les deux personnes placées (ou écartées), il reste $n-2$ personnes." }];
        return [{ texte: e.typeContrainte === "exclusion" ? "Retire du total les choix qui contiennent les deux personnes." : "Additionne les choix « avec les deux » et « sans aucun des deux »." }, { texte: "Utilise les deux termes de l'écran précédent." }];
    }
  },
  reponseAttendue(e, p) {
    switch (e.famille) {
      case "A":
        return p === "aEcran1" ? [formuleMultinomiale(e.n, e.tailles)] : [milliers(e.resultat)];
      case "B":
        return p === "bEcran1" ? [formuleB(e)] : [milliers(e.resultat)];
      case "D":
        if (p === "dEcran1") return [e.typeContrainte === "exclusion" ? `C_{${e.n}}^{${e.k}}-C_{${e.n - 2}}^{${e.k - 2}}` : `C_{${e.n - 2}}^{${e.k - 2}}+C_{${e.n - 2}}^{${e.k}}`];
        if (p === "dEcran2") {
          const [a, b] = termesD(e);
          return [`${a}=${milliers(e.terme1)}`, `${b}=${milliers(e.terme2)}`];
        }
        return [milliers(e.resultatFinal)];
    }
  },
  explication(e, p) {
    switch (e.famille) {
      case "A":
        return p === "aEcran1"
          ? [f(`Groupes nommés de tailles ${e.tailles.join(", ")} parmi ${e.n} : $${formuleMultinomiale(e.n, e.tailles)}$.`)]
          : [f(`$${formuleMultinomiale(e.n, e.tailles)}=${milliers(e.resultat)}$.`)];
      case "B": {
        const raisons: Record<SousTypeDenombCombB, string> = {
          roleDistingue: "On choisit d'abord la personne qui a le rôle à part (n façons), puis le groupe parmi les autres : multiplication.",
          poolsSepares: "On fait les deux choix, dans deux ensembles différents : multiplication.",
          memeContrainte: "On choisit dans un groupe ou bien dans l'autre, jamais dans les deux : addition.",
          partitionComplementaire: "Choisir le premier groupe fixe le second : une seule combinaison.",
        };
        return p === "bEcran1" ? [[t(raisons[e.sousType])], f(`Ici : $${formuleB(e)}$.`)] : [f(`$${formuleB(e)}=${milliers(e.resultat)}$.`)];
      }
      case "D": {
        const [a, b] = termesD(e);
        if (p === "dEcran1") return [[t(e.typeContrainte === "exclusion" ? "Les deux personnes ne doivent pas être ensemble : on retire du total les choix qui les contiennent toutes les deux." : "Les deux personnes sont ensemble ou absentes : on additionne les deux cas permis.")]];
        if (p === "dEcran2") return [f(`$${a}=${milliers(e.terme1)}$ et $${b}=${milliers(e.terme2)}$.`)];
        return [f(e.typeContrainte === "exclusion" ? `$${milliers(e.terme1)}-${milliers(e.terme2)}=${milliers(e.resultatFinal)}$.` : `$${milliers(e.terme1)}+${milliers(e.terme2)}=${milliers(e.resultatFinal)}$.`)];
      }
    }
  },
  libellePhase(e, p) {
    switch (e.famille) {
      case "A":
        return p === "aEcran1" ? "Formule" : "Calcul";
      case "B":
        return p === "bEcran1" ? "Structure" : "Calcul";
      case "D":
        return p === "dEcran1" ? "Contrainte" : p === "dEcran2" ? "Deux termes" : "Résultat";
    }
  },
  messageCible(e, p, valeurs): FragmentConsigne[] | null {
    const v = valeurs[valeurs.length - 1] ?? "";
    switch (e.famille) {
      case "B":
        if (p !== "bEcran2") return null;
        if (e.sousType === "poolsSepares" && vaut(v, coef(e.n1, e.k1) + coef(e.n2, e.k2))) return [t("Les deux choix se font ensemble : on multiplie, on n'additionne pas.")];
        if (e.sousType === "memeContrainte" && vaut(v, coef(e.n1, e.k) * coef(e.n2, e.k))) return [t("L'équipe vient d'un club ou bien de l'autre : on additionne.")];
        if (e.sousType === "roleDistingue" && vaut(v, coef(e.n, e.k + 1))) return [t("Le capitaine a un rôle à part : il se choisit d'abord, séparément.")];
        return null;
      case "D":
        if (p === "dEcran3" && e.typeContrainte === "exclusion" && vaut(v, e.terme1 + e.terme2)) return [t("Les choix qui contiennent les deux personnes sont interdits : on les retire.")];
        if (p === "dEcran3" && e.typeContrainte === "indissociable" && vaut(v, e.terme2 - e.terme1)) return [t("Les deux cas permis s'ajoutent.")];
        return null;
      default:
        return null;
    }
  },
};

function coef(n: number, k: number): number {
  let r = 1;
  for (let i = 0; i < k; i++) r = (r * (n - i)) / (i + 1);
  return Math.round(r);
}

// ============================================================================
// Papier (lot E) : la situation (données de l'écran, déjà en prose, avec leur question) + consigne globale
// ============================================================================

export const CONSIGNE_PAPIER_44 = "Réponds en justifiant ta démarche.";

export function situationPapier44(e: E): FragmentConsigne[] {
  const r: FragmentConsigne[] = [];
  FORMAT_6GEN44.donnees(e).forEach((l, i) => {
    if (i > 0) r.push(t(" "));
    r.push(...l);
  });
  return r;
}

export { formuleB as formuleB44, formuleMultinomiale as formuleMultinomiale44, termesD as termesD44 };
