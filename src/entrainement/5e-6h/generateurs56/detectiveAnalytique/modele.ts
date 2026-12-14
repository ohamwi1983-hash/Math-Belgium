import type { AideEcran, Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { EtapeCorrection } from "../../../export/genererFeuilleExercices";
import { calcul, ligne, utilise } from "../../../export/corrigeTableau";
import type { Saisie } from "../communSystemes";
import { affineL, champN, combinaisonL, det, equationL, l, lireEquationPlan, ligneMatL, matriceL, opt, proportionnels, q, qL, remonter, saisieChoix, saisieEquationPlan, saisieNombres, signe, t, VARS3 } from "../communSystemes";
import { sommeProduitsL } from "../determinantCalcul/etapes";
import { sarrus, produit } from "../communSystemes";
import type { ExerciceDA, VarianteDA } from "./index";

/**
 * Modèle de `56gen175` : à partir des données de l'instance, l'exercice de l'élève fictif, SA copie (cohérente avec son
 * erreur : les lignes suivantes en découlent), la ligne fausse, la ligne refaite, la règle juste et la correction (même
 * source pour l'écran, le papier et le corrigé).
 */

type E = ExerciceDA;

export const DESCRIPTIONS: Record<VarianteDA, string> = {
  normalDirecteur: "Le vecteur normal du plan a été pris pour un vecteur directeur du plan.",
  pointNormal: "Les coefficients (a ; b ; c) de l'équation ont été pris pour les coordonnées d'un point du plan.",
  elimination: "Le paramètre a été éliminé deux fois avec le même groupe d'équations.",
  distanceAbsolue: "La valeur absolue du numérateur a été oubliée : une distance n'est jamais négative.",
  distanceRacine: "La racine carrée du dénominateur a été oubliée.",
  sarrusSigne: "Les produits montants ont été ajoutés au lieu d'être soustraits.",
  cofacteurSigne: "Les mineurs ont été utilisés sans le signe (−1)^(i+j) des cofacteurs.",
  gaussIndependant: "L'opération sur la ligne n'a pas été appliquée au terme indépendant.",
  zeroImpossible: "L'équation 0z = 0 a été prise pour une équation impossible.",
  cramerNul: "La règle de Cramer a été appliquée alors que |A| = 0.",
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
    c = construireCopie(e);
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
        regleCours: { texte: [t("Un vecteur normal est orthogonal à tous les vecteurs directeurs du plan. Si un vecteur directeur de d est un multiple du vecteur normal, d est perpendiculaire au plan.")] },
        refaite: [l(`\\vec{u}=${e.k}\\,\\vec{n}`), t(" : "), l("\\vec{u}"), t(" est parallèle au vecteur normal ; d est donc perpendiculaire à π.")],
        consigneCorrection: [t("Quelle est la bonne conclusion ?")],
        correction: choixCorrection(e, ["d est perpendiculaire à π.", "d est parallèle à π, sans point commun.", "d est incluse dans π.", "d coupe π sans lui être perpendiculaire."], "u⃗ est un multiple du vecteur normal."),
        reponseCorrection: [t("d est perpendiculaire à π.")],
        aideCorrection: { texte: [t("Un vecteur directeur de d parallèle au vecteur normal de π : que dire de d et de π ?")] },
        corrigeC: [utilise(undefined, [t("Vecteur directeur de d multiple du vecteur normal ⇒ d ⊥ π.")])],
      };
    }
    case "pointNormal":
    case "distanceAbsolue":
    case "distanceRacine": {
      const [a, b, cc] = e.n;
      const num = a * e.P[0] + b * e.P[1] + cc * e.P[2] - e.d;
      const S = a * a + b * b + cc * cc;
      const N = Math.round(Math.sqrt(S));
      const dist = q(Math.abs(num), N);
      const piL = `\\pi\\equiv ${equationL(e.n, VARS3, e.d)}`;
      // Produits déjà effectués (« -16-8+1-12 ») : la ligne de la copie tient dans une colonne de la feuille en deux colonnes.
      const subst = [a * e.P[0], b * e.P[1], cc * e.P[2], -e.d].map((x, i) => (i > 0 && x >= 0 ? `+${x}` : `${x}`)).join("");
      const donnees: Frag[] = [t("Données : "), l(pt("P", e.P)), t(" et "), l(piL), t(".")];
      let s: ReturnType<typeof avec>;
      let refaite: Frag[];
      if (e.variante === "pointNormal") {
        const PQ = e.n.map((x, i) => x - e.P[i]);
        const s2 = PQ.reduce((x, y) => x + y * y, 0);
        s = avec(
          donnees,
          [
            [t("Le plan π passe par le point "), l(pt("Q", e.n)), t(".")],
            [l(`\\overrightarrow{PQ}${col(PQ)}`)],
            [l(`d(P\\,;\\pi)=|PQ|=\\sqrt{${s2}}`)],
          ],
          ["un point du plan", "composantes de PQ", "distance"],
          0,
        );
        refaite = [l(pt("Q", e.n)), t(" n'est pas un point de π ("), l(`${a}\\cdot ${signe(a)}+${signe(b)}\\cdot ${signe(b)}+${signe(cc)}\\cdot ${signe(cc)}=${S}\\neq ${e.d}`), t(") : "), l("(a\\,;b\\,;c)"), t(" donne un vecteur normal, pas un point.")];
      } else if (e.variante === "distanceAbsolue") {
        s = avec(
          donnees,
          [[l(`d(P\\,;\\pi)=\\dfrac{${subst}}{\\sqrt{${a * a}+${b * b}+${cc * cc}}}`)], [l(`=\\dfrac{${num}}{${N}}`)], [l(`=${qL(q(num, N))}`)]],
          ["formule de la distance", "calcul", "simplification"],
          0,
        );
        refaite = [l(`d(P\\,;\\pi)=\\dfrac{\\left|${subst}\\right|}{\\sqrt{${S}}}`), t(" : la valeur absolue rend la distance positive.")];
      } else {
        s = avec(
          donnees,
          [[l(`d(P\\,;\\pi)=\\dfrac{\\left|${subst}\\right|}{${a * a}+${b * b}+${cc * cc}}`)], [l(`=\\dfrac{${Math.abs(num)}}{${S}}`)], [l(`=${qL(q(Math.abs(num), S))}`)]],
          ["formule de la distance", "calcul", "simplification"],
          0,
        );
        refaite = [l(`d(P\\,;\\pi)=\\dfrac{\\left|${subst}\\right|}{\\sqrt{${S}}}`), t(" : il faut la racine carrée de a² + b² + c².")];
      }
      return {
        enonce: [t("Calcule la distance du point "), l(pt("P", e.P)), t(" au plan "), l(piL), t(".")],
        ...s,
        regleCours: { texte: [t("Distance d'un point P au plan ax + by + cz = d :")], latex: "d(P\\,;\\pi)=\\dfrac{|ax_P+by_P+cz_P-d|}{\\sqrt{a^2+b^2+c^2}}" },
        refaite,
        consigneCorrection: [t("Corrige la résolution : donne la distance exacte "), l("d(P\\,;\\pi)"), t(".")],
        correction: saisieNombres([champN("d(P\\,;\\pi)=", dist, "ex : 19/11", "distance de P à π")]),
        reponseCorrection: [l(`d(P\\,;\\pi)=${qL(dist)}`)],
        aideCorrection: { texte: [l(`d(P\\,;\\pi)=\\dfrac{\\left|${subst}\\right|}{\\sqrt{${S}}}`), t(" ; calcule.")] },
        corrigeC: [calcul(undefined, [ligne(`d(P\\,;\\pi)=\\dfrac{\\left|${subst}\\right|}{\\sqrt{${S}}}`), ligne(`=\\dfrac{${Math.abs(num)}}{${N}}`), ligne(`=${qL(dist)}`)])],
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
        regleCours: { texte: [t("Pour éliminer λ et μ, on combine les équations deux à deux en utilisant les trois : (1) et (2), puis (2) et (3) (ou (1) et (3)). Reprendre deux fois le même groupe ne donne rien de nouveau.")] },
        refaite: [t("On élimine λ entre (2) et (3) (ou entre (1) et (3)) : la troisième équation doit servir.")],
        consigneCorrection: [t("Corrige la résolution : écris une équation cartésienne de π.")],
        correction: saisieEquationPlan(att, ex),
        reponseCorrection: [l(`\\pi\\equiv ${equationL(n, VARS3, d)}`)],
        aideCorrection: { texte: [t("Élimine λ entre (2) et (3), puis μ entre les deux équations obtenues ; ou utilise un vecteur normal orthogonal aux deux vecteurs directeurs.")] },
        corrigeC: [utilise(undefined, [t("Élimination avec les trois équations ; on obtient (à un facteur près) :")]), calcul(undefined, [ligne(`\\pi\\equiv ${equationL(n, VARS3, d)}`)])],
      };
    }
    case "sarrusSigne": {
      const s0 = sarrus(e.M);
      const D = s0.desc.map(produit).reduce((a, b) => a + b, 0);
      const Mt = s0.mont.map(produit).reduce((a, b) => a + b, 0);
      const s = avec(
        [t("Règle de Sarrus : on recopie les deux premières colonnes à droite.")],
        [[t("Produits descendants : "), l(`${sommeProduitsL(s0.desc)}=${D}`)], [t("Produits montants : "), l(`${sommeProduitsL(s0.mont)}=${Mt}`)], [l(`|A|=${D}+${signe(Mt)}=${D + Mt}`)]],
        ["produits descendants", "produits montants", "déterminant"],
        2,
      );
      return {
        enonce: [t("Calcule le déterminant de "), l(`A=${matriceL(e.M)}`), t(".")],
        ...s,
        regleCours: { texte: [t("Règle de Sarrus : |A| = (somme des produits descendants) − (somme des produits montants).")] },
        refaite: [l(`|A|=${D}-${signe(Mt)}=${D - Mt}`)],
        consigneCorrection: [t("Corrige la résolution : donne "), l("|A|"), t(".")],
        correction: saisieNombres([champN("|A|=", D - Mt, "ex : 1037", "déterminant de A")]),
        reponseCorrection: [l(`|A|=${D - Mt}`)],
        aideCorrection: { texte: [l(`|A|=${D}-${signe(Mt)}`)] },
        corrigeC: [calcul(undefined, [ligne(`|A|=${D}-${signe(Mt)}`), ligne(`=${D - Mt}`)])],
      };
    }
    case "cofacteurSigne": {
      const M = e.M;
      const mins = [0, 1, 2].map((j) => det(M.slice(1).map((r) => r.filter((_, k) => k !== j))));
      const faux = M[0][0] * mins[0] + M[0][1] * mins[1] + M[0][2] * mins[2];
      const vrai = det(M);
      const s = avec(
        [t("On développe selon la première ligne.")],
        [[l(`|A|=${M[0][0]}\\cdot ${signe(mins[0])}+${signe(M[0][1])}\\cdot ${signe(mins[1])}+${signe(M[0][2])}\\cdot ${signe(mins[2])}`)], [l(`=${faux}`)]],
        ["termes × mineurs", "calcul"],
        0,
      );
      return {
        enonce: [t("Calcule le déterminant de "), l(`A=${matriceL(M)}`), t(" en développant selon la première ligne.")],
        ...s,
        regleCours: { texte: [t("|A| = somme des termes × leurs cofacteurs ; cofacteur = (−1)^(i+j) × mineur : signes + − + sur la première ligne.")] },
        refaite: [l(`|A|=${M[0][0]}\\cdot ${signe(mins[0])}-${signe(M[0][1])}\\cdot ${signe(mins[1])}+${signe(M[0][2])}\\cdot ${signe(mins[2])}`)],
        consigneCorrection: [t("Corrige la résolution : donne "), l("|A|"), t(".")],
        correction: saisieNombres([champN("|A|=", vrai, "ex : 1037", "déterminant de A")]),
        reponseCorrection: [l(`|A|=${vrai}`)],
        aideCorrection: { texte: [t("Le terme du milieu de la première ligne prend le signe « − ».")] },
        corrigeC: [calcul(undefined, [ligne(`|A|=${M[0][0]}\\cdot ${signe(mins[0])}-${signe(M[0][1])}\\cdot ${signe(mins[1])}+${signe(M[0][2])}\\cdot ${signe(mins[2])}`), ligne(`=${vrai}`)])],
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
        regleCours: { texte: [t("Une opération sur une ligne s'applique à toute la ligne, terme indépendant (après la barre) compris.")] },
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
        regleCours: { texte: [t("« 0 = 0 » est toujours vraie : l'équation disparaît, une inconnue devient libre. Seule « 0 = k » avec k ≠ 0 est impossible.")] },
        refaite: [t("L'équation 0x + 0y + 0z = 0 est vérifiée par tous les triplets : elle ne contraint rien.")],
        consigneCorrection: [t("Quelle est la bonne conclusion ?")],
        correction: choixCorrection(e, ["Le système est simplement indéterminé : une infinité de solutions.", "Le système est impossible.", "Le système a une seule solution, avec z = 0.", "Le système est doublement indéterminé."], "Deux équations utiles pour trois inconnues : une inconnue libre."),
        reponseCorrection: [t("Simplement indéterminé : "), l(S)],
        aideCorrection: { texte: [t("Combien d'équations utiles reste-t-il pour trois inconnues ?")] },
        corrigeC: [calcul(undefined, rem.lignes.map((x) => ligne(x))), utilise(undefined, [l(S)])],
      };
    }
    case "cramerNul": {
      const [[a, b, c], [a2, b2, c2]] = e.M;
      const sysL = `\\begin{cases}${equationL([a, b], ["x", "y"], c)}\\\\${equationL([a2, b2], ["x", "y"], c2)}\\end{cases}`;
      const s = avec(
        [t("Système : "), l(sysL), t(".")],
        [[l(`|A|=${a}\\cdot ${signe(b2)}-${signe(a2)}\\cdot ${signe(b)}=0`)], [l(`|A_1|=0`), t(" et "), l(`|A_2|=0`)], [l("x=\\dfrac{0}{0}"), t(" et "), l("y=\\dfrac{0}{0}"), t(" : on ne peut pas diviser, donc "), l("S=\\varnothing"), t(".")]],
        ["déterminant", "déterminants de Cramer", "conclusion"],
        2,
      );
      return {
        enonce: [t("Résous le système "), l(sysL), t(".")],
        ...s,
        regleCours: { texte: [t("La règle de Cramer ne s'applique que si |A| ≠ 0. Si |A| = 0, on étudie le système autrement (comparer les équations, Gauss).")] },
        refaite: [t("|A| = 0 : la règle de Cramer ne s'applique pas ; la deuxième équation vaut "), l(`${a2 / a}`), t(" fois la première, elles sont équivalentes.")],
        consigneCorrection: [t("Quelle est la bonne conclusion ?")],
        correction: choixCorrection(e, ["Une infinité de solutions : les deux équations sont proportionnelles (droites confondues).", "Aucune solution : S = ∅.", "Une seule solution : (0 ; 0).", "Une seule solution : (1 ; 1)."], "Les équations sont proportionnelles, seconds membres compris."),
        reponseCorrection: [t("Une infinité de solutions (droites confondues).")],
        aideCorrection: { texte: [t("Compare les deux équations, seconds membres compris.")] },
        corrigeC: [utilise(undefined, [t("|A| = 0 : pas de règle de Cramer ; équations proportionnelles ⇒ une infinité de solutions.")])],
      };
    }
  }
}

export function descriptionFragments(v: VarianteDA): Frag[] {
  return [t(DESCRIPTIONS[v])];
}
