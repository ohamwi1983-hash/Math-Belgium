// Copie 6e (4h) de `6e-6h/generateurs6e/quelleFormule/corrigeDetaille.ts` (64gen71 ← 6gen100, « Analyse combinatoire », chantier GÉNÉRATEURS A du chapitre 6, 14/12/2026) — copiée pour que les deux années puissent diverger.
import type { EtapeCorrection, FragmentConsigne, LigneCalcul } from "../../../export/genererFeuilleExercices";
import { calcul, lettreEtape, ligne, piege, resultat, utilise, verification } from "../../../export/corrigeTableau";
import type { Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { Exercice100 } from "./core/quelleFormule";
import { REPONSES_100, phases100, valeur100 } from "./core/quelleFormule";
import { AL, CL, arr, comb, fact, mil, multinomialeLatex, produitDecroissant } from "../../../6e-6h/ui6e/nombresCombinatoireLotH";
import { formuleType, nomType, raisons100, reponse100 } from "./ui/formatQuelleFormule";
import { RENVOI_ARRANGEMENTS_64, RENVOI_COMBINAISONS_64, RENVOI_PERMUTATIONS_64, RENVOI_PERMUTATIONS_REP_64, RENVOI_RECONNAITRE_64 } from "../../commun64/coursPointsCombinatoire64";

/**
 * Corrigé détaillé « comme au tableau » de `6gen100`, une lettre par écran : les trois questions du
 * cours (décisions justifiées par le contexte), le type lu dans le tableau, puis le calcul (formule,
 * substitution, simplification, résultat) avec une vérification et le piège du type. Même source
 * que l'écran (`raisons100`, `reponse100`). Copie 6e (4h) `64gen71` : cinq types (sans combinaison avec répétition ni
 * permutation circulaire), questions 2 et 3 seulement si l'ordre compte, renvois au cours par notion.
 */

type E = Exercice100;
const RENVOI_TYPE: Record<E["type"], string> = { arrangement: RENVOI_ARRANGEMENTS_64, arrRep: RENVOI_ARRANGEMENTS_64, combinaison: RENVOI_COMBINAISONS_64, permutation: RENVOI_PERMUTATIONS_64, permRep: RENVOI_PERMUTATIONS_REP_64 };
const fr = (f: Frag[]): FragmentConsigne[] => f as FragmentConsigne[];
const t = tx;
const l = lx;

function lignesCalcul(e: E): LigneCalcul[] {
  const { n, p } = e;
  const v = valeur100(e);
  switch (e.type) {
    case "arrangement":
      return [ligne(`${AL(n, p)}=\\dfrac{${n}!}{(${n}-${p})!}`, "définition"), ligne(`=${produitDecroissant(n, p)}`, `on simplifie par ${n - p}!`), ligne(`=${mil(v)}`)];
    case "combinaison":
      return [
        ligne(`${CL(n, p)}=\\dfrac{${AL(n, p)}}{${p}!}`, "l'ordre ne compte pas"),
        ligne(`=\\dfrac{${produitDecroissant(n, p)}}{${produitDecroissant(p, p)}}`),
        ligne(`=\\dfrac{${mil(arr(n, p))}}{${fact(p)}}`),
        ligne(`=${mil(v)}`),
      ];
    case "permutation":
      return [ligne(`P_{${n}}=${n}!`), ligne(`=${produitDecroissant(n, n)}`), ligne(`=${mil(v)}`)];
    case "arrRep":
      return [ligne(`B_{${n}}^{${p}}=${n}^{${p}}`, `${n} choix pour chacune des ${p} positions`), ligne(`=${mil(v)}`)];
    case "permRep": {
      const ef = (e.effectifs ?? []).filter((x) => x > 1);
      const den = ef.reduce((a, x) => a * fact(x), 1);
      return [
        ligne(`N=${multinomialeLatex(n, e.effectifs ?? [])}`, "n! divisé par les factorielles des répétitions"),
        ligne(`=\\dfrac{${mil(fact(n))}}{${ef.map((x) => fact(x)).join("\\times ")}}`),
        ...(ef.length > 1 ? [ligne(`=\\dfrac{${mil(fact(n))}}{${mil(den)}}`)] : []),
        ligne(`=${mil(v)}`),
      ];
    }
  }
}

function verificationCalcul(e: E): Frag[] {
  const { n, p } = e;
  switch (e.type) {
    case "arrangement":
      return [l(`${AL(n, p)}=${CL(n, p)}\\times ${p}!=${mil(comb(n, p))}\\times ${fact(p)}=${mil(arr(n, p))}`), t(" (un groupe, puis son ordre).")];
    case "combinaison":
      return [t("Par la symétrie : "), l(`${CL(n, p)}=${CL(n, n - p)}`), t(" ; et "), l(`${CL(n, p)}\\times ${p}!=${AL(n, p)}=${mil(arr(n, p))}`), t(".")];
    case "permutation":
      return [l(`P_{${n}}=${AL(n, n)}`), t(" : un arrangement de tous les éléments.")];
    case "arrRep":
      return [t("Plus grand que "), l(`${AL(n, p)}=${mil(arr(n, p))}`), t(", qui interdit la répétition : normal.")];
    case "permRep":
      return [t("Plus petit que "), l(`${n}!=${mil(fact(n))}`), t(", qui compterait comme différents des éléments identiques : normal.")];
  }
}

function piegeType(e: E): Frag[] {
  switch (e.type) {
    case "arrangement":
      return [t("Prendre "), l(`${CL(e.n, e.p)}`), t(" : une combinaison oublie que l'ordre compte.")];
    case "combinaison":
      return [t("Prendre "), l(`${AL(e.n, e.p)}`), t(" : chaque groupe serait compté une fois par ordre.")];
    case "permutation":
      return [t("Diviser par un ordre : ici, deux rangements des mêmes éléments dans un autre ordre sont différents.")];
    case "arrRep":
      return [t("Prendre "), l(AL(e.n, e.p)), t(" (pas de répétition) ou inverser base et exposant ("), l(`${e.p}^{${e.n}}`), t(").")];
    case "permRep":
      return [t("Prendre "), l(`${e.n}!`), t(" : permuter deux éléments identiques ne donne rien de nouveau.")];
  }
}

export function correctionDetaillee100(e: E): EtapeCorrection[] {
  const out: EtapeCorrection[] = [];
  const r = raisons100(e);
  const rep = REPONSES_100[e.type];
  phases100(e).forEach((ph, i) => {
    const sq = lettreEtape(i);
    if (ph === "ordre") out.push(utilise(sq, fr([t(`Question 1 (${RENVOI_RECONNAITRE_64}) : si on échange deux éléments choisis, le résultat change-t-il ?`)])), resultat(sq, fr([t(r.ordre)])));
    else if (ph === "repetition") out.push(utilise(sq, fr([t(`Question 2 (${RENVOI_RECONNAITRE_64}), posée car l'ordre compte : un même élément peut-il être choisi, ou apparaître, plusieurs fois ?`)])), resultat(sq, fr([t(r.repetition)])));
    else if (ph === "tous") out.push(utilise(sq, fr([t(`Question 3 (${RENVOI_RECONNAITRE_64}), posée car l'ordre compte : place-t-on tous les éléments disponibles ?`)])), resultat(sq, fr([t(r.tous)])));
    else if (ph === "type") {
      const oui = (b: boolean | null) => (b ? "oui" : "non");
      out.push(
        utilise(sq, fr([t(`Schéma des groupements (${RENVOI_RECONNAITRE_64}) : si l'ordre ne compte pas, c'est une combinaison ; sinon, la répétition et « tous les éléments » donnent la case.`)])),
        resultat(
          sq,
          fr([
            t(`Ordre ${oui(rep.ordre)}, répétition ${oui(rep.repetition)}${rep.tous === null ? "" : `, tous ${oui(rep.tous)}`}${e.contexte === "groupes" ? ", groupes nommés" : ""} : ${nomType(e.type)}, `),
            l(formuleType(e.type)),
            t("."),
          ]),
        ),
      );
    } else {
      out.push(
        utilise(sq, fr([t(`${nomType(e.type)} (${RENVOI_TYPE[e.type]}) : `), l(formuleType(e.type)), t(".")])),
        calcul(sq, lignesCalcul(e)),
        resultat(sq, fr(reponse100(e, "calcul"))),
        verification(sq, fr(verificationCalcul(e))),
        piege(sq, fr(piegeType(e))),
      );
    }
  });
  return out;
}
