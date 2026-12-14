import type { AideEcran, Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { EtapeCorrection } from "../../../export/genererFeuilleExercices";
import { calcul, ligne, utilise } from "../../../export/corrigeTableau";
import type { Saisie } from "../../../5e-6h/generateurs56/communSystemes";
import { affineL, champN, combinaisonL, equationL, l, lireEquationPlan, ligneMatL, matriceL, opt, proportionnels, q, qL, remonter, saisieChoix, saisieEquationPlan, saisieNombres, signe, t, VARS3 } from "../../../5e-6h/generateurs56/communSystemes";
import { profond } from "../../commun64/parametresManuel64";
import { COURS_EQUATIONS_PLAN_64, COURS_INTERPRETATION_64, COURS_METHODE_GAUSS_64, COURS_VECTEUR_NORMAL_64 } from "../../commun64/coursPointsAnalytique64";
import type { ExerciceDA, VarianteDA } from "./index";

/**
 * Modèle de `64gen55` (copie de celui de `56gen175`, quatre erreurs gardées ; textes en r, s par `profond` et renvois au
 * cours par notion) : à partir des données de l'instance, l'exercice de l'élève fictif, SA copie (cohérente avec son
 * erreur : les lignes suivantes en découlent), la ligne fausse, la ligne refaite, la règle juste et la correction (même
 * source pour l'écran, le papier et le corrigé).
 */

type E = ExerciceDA;

export const DESCRIPTIONS: Record<VarianteDA, string> = {
  normalDirecteur: "Le vecteur normal du plan a été pris pour un vecteur directeur du plan.",
  elimination: "Le paramètre a été éliminé deux fois avec le même groupe d'équations.",
  gaussIndependant: "L'opération sur la ligne n'a pas été appliquée au terme indépendant.",
  zeroImpossible: "L'équation 0z = 0 a été prise pour une équation impossible.",
};

export interface Copie {
  enonce: Frag[];
  lignes: Frag[][];
  ligneFausse: number;
  regles: string[];
  regleCours: AideEcran;
  refaite: Frag[];
  consigneCorrection: Frag[];
  correction: Saisie;
  reponseCorrection: Frag[];
  aideCorrection: AideEcran;
  corrigeC: EtapeCorrection[];
}

const pt = (n: string, p: number[]) => `${n}(${p.join("\\,;")})`;
const col = (u: number[]) => `\\begin{pmatrix}${u.join("\\\\")}\\end{pmatrix}`;
const CACHE = new WeakMap<object, Copie>();

export function copie(e: E): Copie {
  let c = CACHE.get(e);
  if (!c) {
    // Paramètres du manuel 4h (r, s) dans tout ce qui est montré ; les corrections ne lisent aucun paramètre tapé.
    c = profond(construireCopie(e));
    CACHE.set(e, c);
  }
  return c;
}

function choixCorrection(e: E, textes: string[], explication: string): Saisie {
  // textes[0] = la bonne ; ordre d'affichage tiré (ordreCorrection).
  const options = e.ordreCorrection.map((k) => opt(`C${k}`, t(textes[k])));
  return saisieChoix(options, "C0", explication);
}

function construireCopie(e: E): Copie {
  const av = e.av;
  const avec = (donnees: Frag[], lignes: Frag[][], regles: string[], fausse: number) => ({
    lignes: av ? [donnees, ...lignes] : lignes,
    regles: av ? ["recopie des données", ...regles] : regles,
    ligneFausse: fausse + av,
  });
  switch (e.variante) {
    case "normalDirecteur": {
      const u = e.n.map((x) => e.k * x);
      const piL = `\\pi\\equiv ${equationL(e.n, VARS3, e.d)}`;
      const s = avec(
        [t("Données : "), l(piL), t(" ; d passe par "), l(pt("P", e.P)), t(" et a pour vecteur directeur "), l(`\\vec{u}${col(u)}`), t(".")],
        [
          [t("Un vecteur normal de π est "), l(`\\vec{n}${col(e.n)}`), t(".")],
          [l(`\\vec{u}=${e.k}\\,\\vec{n}`), t(" : "), l("\\vec{u}"), t(" est donc un vecteur directeur du plan π.")],
          [t("Conclusion : la droite d est parallèle au plan π.")],
        ],
        ["vecteur normal lu dans l'équation", "lien entre u et n", "conclusion"],
        1,
      );
      return {
        enonce: [t("Quelle est la position relative de la droite d, de vecteur directeur "), l(`\\vec{u}${col(u)}`), t(", et du plan "), l(piL), t(" ?")],
        ...s,
        regleCours: { texte: [t(`Vecteur normal ${COURS_VECTEUR_NORMAL_64} : un vecteur normal est orthogonal à tous les vecteurs directeurs du plan.`), t(" Si un vecteur directeur de d est un multiple du vecteur normal, d est perpendiculaire au plan.")] },
        refaite: [l(`\\vec{u}=${e.k}\\,\\vec{n}`), t(" : "), l("\\vec{u}"), t(" est parallèle au vecteur normal ; d est donc perpendiculaire à π.")],
        consigneCorrection: [t("Quelle est la bonne conclusion ?")],
        correction: choixCorrection(e, ["d est perpendiculaire à π.", "d est parallèle à π, sans point commun.", "d est incluse dans π.", "d coupe π sans lui être perpendiculaire."], "u⃗ est un multiple du vecteur normal."),
        reponseCorrection: [t("d est perpendiculaire à π.")],
        aideCorrection: { texte: [t("Un vecteur directeur de d parallèle au vecteur normal de π : que dire de d et de π ?")] },
        corrigeC: [utilise(undefined, [t("Vecteur directeur de d multiple du vecteur normal ⇒ d ⊥ π.")])],
      };
    }
    case "elimination": {
      const [u, v] = e.M;
      const P0 = e.P;
      const lettre = (k: number, p0: number) => `${["x", "y", "z"][k]}=${combinaisonL([p0, u[k], v[k]], ["", "\\lambda", "\\mu"]).replace(/^0(?=[+-])/, "")}`;
      const systemeP = `\\begin{cases}${[0, 1, 2].map((k) => `${lettre(k, P0[k])}\\quad(${k + 1})`).join("\\\\")}\\end{cases}`;
      const cmu = u[1] * v[0] - u[0] * v[1];
      const E1 = [u[1], -u[0], -cmu, u[1] * P0[0] - u[0] * P0[1]];
      const E2 = E1.map((x) => e.k * x);
      const eqL = (E: number[]) => `${combinaisonL(E.slice(0, 3), ["x", "y", "\\mu"])}=${E[3]}`;
      const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
      const d = n[0] * P0[0] + n[1] * P0[1] + n[2] * P0[2];
      const att = [...n, d].map((x) => q(x));
      let ex = "ex : 3x − 7y + 11z = 13";
      for (const cand of ["3x − 7y + 11z = 13", "5x + 9y − 2z = 17"]) {
        const lu = lireEquationPlan(cand);
        if (lu && !proportionnels(lu, att)) {
          ex = `ex : ${cand}`;
          break;
        }
      }
      const s = avec(
        [t("On numérote les équations (1), (2) et (3) du système.")],
        [
          [t("On élimine λ entre (1) et (2) : "), l(eqL(E1)), t(".")],
          [t("On élimine λ entre (2) et (1) : "), l(eqL(E2)), t(".")],
          [t("On élimine μ entre ces deux équations : "), l("0=0"), t(".")],
          [t("Conclusion : le plan π n'a pas d'équation cartésienne.")],
        ],
        ["élimination de λ", "élimination de λ", "élimination de μ", "conclusion"],
        1,
      );
      return {
        enonce: [t("Écris une équation cartésienne du plan "), l(`\\pi\\equiv${systemeP}`), t(".")],
        ...s,
        regleCours: { texte: [t(`Équation cartésienne d'un plan ${COURS_EQUATIONS_PLAN_64} : `), t("pour éliminer λ et μ, on combine les équations deux à deux en utilisant les trois : (1) et (2), puis (2) et (3) (ou (1) et (3)). Reprendre deux fois le même groupe ne donne rien de nouveau.")] },
        refaite: [t("On élimine λ entre (2) et (3) (ou entre (1) et (3)) : la troisième équation doit servir.")],
        consigneCorrection: [t("Corrige la résolution : écris une équation cartésienne de π.")],
        correction: saisieEquationPlan(att, ex),
        reponseCorrection: [l(`\\pi\\equiv ${equationL(n, VARS3, d)}`)],
        aideCorrection: { texte: [t("Élimine λ entre (2) et (3), puis μ entre les deux équations obtenues ; ou utilise un vecteur normal orthogonal aux deux vecteurs directeurs.")] },
        corrigeC: [utilise(undefined, [t("Élimination avec les trois équations ; on obtient (à un facteur près) :")]), calcul(undefined, [ligne(`\\pi\\equiv ${equationL(n, VARS3, d)}`)])],
      };
    }
    case "gaussIndependant": {
      const M = e.M;
      const g1 = M[0][0];
      const op = (i: number, a: number, bb: number, j: number, X: number[][]) => X[i].map((x, k) => a * x - bb * X[j][k]);
      const L2v = op(1, g1, M[1][0], 0, M);
      const L2f = [...L2v.slice(0, 3), M[1][3]];
      const Mf1 = [M[0], L2f, M[2]];
      const L3 = op(2, g1, M[2][0], 0, Mf1);
      const Mf2 = [M[0], L2f, L3];
      const L3b = op(2, L2f[1], L3[1], 1, Mf2);
      const Ef = [M[0], L2f, L3b];
      const remF = remonter(Ef, VARS3)!;
      const solF = remF.valeurs.map((p) => p.get("") ?? q(0));
      const opL = (i: number, a: number, bb: number, j: number) => `L_{${i + 1}}\\leftarrow ${combinaisonL([a, -bb], [`L_{${i + 1}}`, `L_{${j + 1}}`])}`;
      const s = avec(
        [t("Matrice du système : "), l(matriceL(M, 3)), t(".")],
        [
          [l(opL(1, g1, M[1][0], 0)), t(" : "), l(ligneMatL(L2f))],
          [l(opL(2, g1, M[2][0], 0)), t(" : "), l(ligneMatL(L3))],
          [l(opL(2, L2f[1], L3[1], 1)), t(" : "), l(ligneMatL(L3b))],
          [t("En remontant : "), l(`S=\\left\\{\\left(${solF.map((x) => qL(x)).join("\\,;\\,")}\\right)\\right\\}`)],
        ],
        ["opération sur L₂", "opération sur L₃", "opération sur L₃", "remontée"],
        0,
      );
      return {
        enonce: [t("Résous par la méthode de Gauss le système "), l(`\\begin{cases}${M.map((r) => equationL(r.slice(0, 3), VARS3, r[3])).join("\\\\")}\\end{cases}`), t(".")],
        ...s,
        regleCours: { texte: [t(`Méthode de Gauss ${COURS_METHODE_GAUSS_64} : `), t("une opération sur une ligne s'applique à toute la ligne, terme indépendant (après la barre) compris.")] },
        refaite: [l(opL(1, g1, M[1][0], 0)), t(" : "), l(ligneMatL(L2v)), t(" (terme indépendant : "), l(`${g1}\\cdot ${signe(M[1][3])}-${signe(M[1][0])}\\cdot ${signe(M[0][3])}=${L2v[3]}`), t(")")],
        consigneCorrection: [t("Corrige la résolution : donne la solution du système.")],
        correction: saisieNombres(VARS3.map((x, i) => champN(`${x}=`, e.P[i], "ex : 13/97", x)), { enLigne: true }),
        reponseCorrection: [l(`S=\\left\\{\\left(${e.P.join("\\,;\\,")}\\right)\\right\\}`)],
        aideCorrection: { texte: [t("Refais les opérations avec la bonne ligne "), l(ligneMatL(L2v)), t(", puis remonte.")] },
        corrigeC: [calcul(undefined, [ligne(`L_2:\\;${ligneMatL(L2v)}`), ligne(`S=\\left\\{\\left(${e.P.join("\\,;\\,")}\\right)\\right\\}`, "remontée")])],
      };
    }
    case "zeroImpossible": {
      const E = e.M;
      const rem = remonter(E, VARS3)!;
      const s = avec(
        [t("Matrice échelonnée : "), l(matriceL(E, 3)), t(".")],
        [[t("La dernière ligne correspond à "), l("0x+0y+0z=0"), t(".")], [t("Cette équation n'a pas de solution : le système est impossible.")], [l("S=\\varnothing")]],
        ["lecture de la dernière ligne", "conclusion", "ensemble des solutions"],
        1,
      );
      const S = `S=\\left\\{\\left(${rem.valeurs.map((p) => affineL(p)).join("\\,;\\,")}\\right)\\;\\middle|\\;\\lambda\\in\\mathbb{R}\\right\\}`;
      return {
        enonce: [t("En résolvant un système de trois équations à trois inconnues par la méthode de Gauss, on obtient la matrice échelonnée "), l(matriceL(E, 3)), t(". Donne l'ensemble des solutions.")],
        ...s,
        regleCours: { texte: [t(`Interpréter les solutions ${COURS_INTERPRETATION_64} : `), t("« 0 = 0 » est toujours vraie : l'équation disparaît, une inconnue devient libre. Seule « 0 = k » avec k ≠ 0 est impossible.")] },
        refaite: [t("L'équation 0x + 0y + 0z = 0 est vérifiée par tous les triplets : elle ne contraint rien.")],
        consigneCorrection: [t("Quelle est la bonne conclusion ?")],
        correction: choixCorrection(e, ["Le système est simplement indéterminé : une infinité de solutions.", "Le système est impossible.", "Le système a une seule solution, avec z = 0.", "Le système est doublement indéterminé."], "Deux équations utiles pour trois inconnues : une inconnue libre."),
        reponseCorrection: [t("Simplement indéterminé : "), l(S)],
        aideCorrection: { texte: [t("Combien d'équations utiles reste-t-il pour trois inconnues ?")] },
        corrigeC: [calcul(undefined, rem.lignes.map((x) => ligne(x))), utilise(undefined, [l(S)])],
      };
    }
  }
}

export function descriptionFragments(v: VarianteDA): Frag[] {
  return [t(DESCRIPTIONS[v])];
}
