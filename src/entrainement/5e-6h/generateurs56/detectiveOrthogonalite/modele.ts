import { ligne } from "../../../export/corrigeTableau";
import type { Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { StatutVerification } from "../../../5e-4h/moteur/statutVerification";
import { estDecimaleApprochee56, pgcd, proche } from "../../commun56/lecture56";
import type { CorrectionDetective, ScenarioDetective } from "../communDetective56";
import { fragsMini } from "../communDetective56";
import { FIN, lireNombreUnite } from "../communDetective56/saisie";
import type { Droite, Scene, V3 } from "../communOrthogonalite";
import { creerScene, droitesDesSommets, droitesDuPlan, droiteDansPlan, memePlan, orthogonales, P, position, v3 } from "../communOrthogonalite";
import { COULEURS, construireFigure } from "../communOrthogonalite/figure";
import { lireDroiteDesignee, lirePlanDesigne, messageIllisibleDesignation } from "../communOrthogonalite/designation";
import type { ExerciceDO, VarianteDO } from "./index";

/**
 * Modèle de `56gen179` « Détective d'erreurs : orthogonalité dans l'espace ». Configurations écrites dans le cube
 * ABCDEFGH « canonique » (base ABCD, E au-dessus de A…), puis renommées par une symétrie du cube (`renommer`) : toutes les
 * propriétés (orthogonalité, perpendicularité, distances) sont conservées. Une seule source pour l'écran, le papier et le
 * corrigé. Renvois au cours : chapitre « Orthogonalité dans l'espace », points 1 à 7.
 */

type E = ExerciceDO;
const t = tx;
const l = lx;

/* ----------------------------------------------------------------------------------------------
 * Symétries du cube
 * -------------------------------------------------------------------------------------------- */

const COORD: Record<string, [number, number, number]> = { A: [0, 0, 0], B: [1, 0, 0], C: [1, 1, 0], D: [0, 1, 0], E: [0, 0, 1], F: [1, 0, 1], G: [1, 1, 1], H: [0, 1, 1] };
const PERMS = [
  [0, 1, 2],
  [0, 2, 1],
  [1, 0, 2],
  [1, 2, 0],
  [2, 0, 1],
  [2, 1, 0],
];
/** Symétrie du cube (permutation des axes, puis symétries) appliquée aux NOMS des sommets ; « O » et autres inchangés. */
export function renommer(perm: number, flip: number): (nom: string) => string {
  const p = PERMS[perm]!;
  return (n) => {
    const c = COORD[n];
    if (!c) return n;
    const q = [0, 1, 2].map((i) => ((flip >> i) & 1 ? 1 - c[p[i]!]! : c[p[i]!]!));
    return Object.keys(COORD).find((k) => COORD[k]!.every((x, i) => x === q[i]))!;
  };
}

/* ----------------------------------------------------------------------------------------------
 * Descriptions (écran 2)
 * -------------------------------------------------------------------------------------------- */

export const NB_CONFIGS: Record<VarianteDO, number> = { uneSeuleDroite: 6, parallelesEspace: 2, gauchesOrthogonales: 2, plansSansDroite: 2, distanceOblique: 2, perpendiculaireCommune: 2, planMediateur: 1 };

export const LEURRES: Record<VarianteDO, string[]> = {
  uneSeuleDroite: ["usParallele", "usFausse", "usPlan"],
  parallelesEspace: ["peAngle", "peSecantes", "peFaces"],
  gauchesOrthogonales: ["goSecantes", "goParalleles", "goAngle"],
  plansSansDroite: ["psDroites", "psCommune", "psJamais"],
  distanceOblique: ["doPythagore", "doArete", "doPlan"],
  perpendiculaireCommune: ["pcParalleles", "pcPythagore", "pcUnique"],
  planMediateur: ["pmMilieu", "pmDistance", "pmTrois"],
};

const DESCRIPTIONS: Record<string, string> = {
  uneSeuleDroite: "Une seule droite du plan ne suffit pas : le critère demande deux droites sécantes du plan, orthogonales à la droite.",
  usParallele: "La droite et le plan sont parallèles : ils n'ont aucun point commun.",
  usFausse: "Les deux droites citées ne sont pas orthogonales.",
  usPlan: "La droite citée n'est pas incluse dans le plan.",
  parallelesEspace: "Dans l'espace, deux droites perpendiculaires à une même droite ne sont pas forcément parallèles : c'est vrai seulement dans un plan.",
  peAngle: "Les deux angles droits annoncés sont faux.",
  peSecantes: "Les deux droites se coupent : elles ne peuvent pas être parallèles.",
  peFaces: "Deux arêtes d'un cube sont toujours parallèles.",
  gauchesOrthogonales: "Deux droites gauches ne sont pas toujours orthogonales : il faut vérifier l'angle avec une parallèle.",
  goSecantes: "Les deux droites se coupent : elles ne sont pas gauches.",
  goParalleles: "Les deux droites sont parallèles.",
  goAngle: "Deux droites gauches ne forment jamais d'angle.",
  plansSansDroite: "Il faut une droite de l'un des plans perpendiculaire à l'autre plan, pas seulement à une droite de ce plan.",
  psDroites: "Les deux droites citées ne sont pas perpendiculaires.",
  psCommune: "Les deux plans n'ont aucune droite commune : ils sont parallèles.",
  psJamais: "Deux plans qui se coupent ne sont jamais perpendiculaires.",
  distanceOblique: "La droite choisie n'est pas perpendiculaire au plan : la distance se mesure sur la perpendiculaire, jusqu'à son pied.",
  doPythagore: "Le théorème de Pythagore est mal appliqué.",
  doArete: "La longueur de l'arête est mal lue.",
  doPlan: "Le point appartient au plan : la distance est nulle.",
  perpendiculaireCommune: "La droite choisie est perpendiculaire à une seule des deux droites : ce n'est pas leur perpendiculaire commune.",
  pcParalleles: "Les deux droites sont parallèles : elles n'ont pas de perpendiculaire commune.",
  pcPythagore: "Le théorème de Pythagore est mal appliqué.",
  pcUnique: "Deux droites gauches ont plusieurs perpendiculaires communes : on peut choisir n'importe laquelle.",
  planMediateur: "Un des trois points n'est pas à égale distance des extrémités du segment : il n'est pas dans le plan médiateur.",
  pmMilieu: "Le plan médiateur ne passe pas par le milieu du segment.",
  pmDistance: "Les distances égales à l'arête sont mal calculées.",
  pmTrois: "Trois points ne suffisent pas pour déterminer un plan.",
};

export const description = (id: string): Frag[] => fragsMini(DESCRIPTIONS[id] ?? id);

/* ----------------------------------------------------------------------------------------------
 * Outils
 * -------------------------------------------------------------------------------------------- */

const li = (f: Frag[], regle: string) => ({ f, regle });
const dL = (n: string) => `(${n})`;
const scene = (extras: Record<string, V3> = {}) => creerScene([6, 6, 6], extras);
const centre = (s: Scene, noms: string[]): V3 => {
  const ps = noms.map((n) => P(s, n));
  return v3(ps.reduce((a, p) => a + p.x, 0) / ps.length, ps.reduce((a, p) => a + p.y, 0) / ps.length, ps.reduce((a, p) => a + p.z, 0) / ps.length);
};
const st = (ok: boolean): StatutVerification => (ok ? "correct" : "not_equivalent");

interface Ren {
  R: (n: string) => string;
  /** Nom renommé et rangé : droite et plan de trois points dans l'ordre alphabétique, face (quatre points) qui commence
   * par sa plus petite lettre (ordre du polygone gardé). */
  N: (noms: string) => string;
  /** Nom renommé, lettres dans l'ordre d'origine (quand la position compte : « (FG) coupe (GD) en G »). */
  Nb: (noms: string) => string;
}
function rang(s: string): string {
  if (s.length === 2 || s.length === 3) return [...s].sort().join("");
  if (s.length === 4) {
    const i = s.indexOf([...s].sort()[0]!);
    return s.slice(i) + s.slice(0, i);
  }
  return s;
}
function ren(e: E): Ren {
  const R = renommer(e.d.perm!, e.d.flip!);
  const Nb = (noms: string) => noms.split("").map(R).join("");
  return { R, Nb, N: (noms) => rang(Nb(noms)) };
}

/** Longueur exacte k·a·√r ⁄ q (a entier) : valeur, KaTeX. */
function longueur(a: number, r: number, q: number): { v: number; l: string; t: string } {
  const g = pgcd(a, q);
  const num = a / g;
  const den = q / g;
  const rac = r === 1 ? "" : `\\sqrt{${r}}`;
  const racT = r === 1 ? "" : `√${r}`;
  const n = r === 1 ? `${num}` : num === 1 ? "" : `${num}`;
  const lt = den === 1 ? `${n}${rac}` : `\\dfrac{${n}${rac}}{${den}}`;
  const tt = den === 1 ? `${n}${racT}` : `${n}${racT}/${den}`;
  return { v: (a * Math.sqrt(r)) / q, l: lt || "1", t: tt || "1" };
}

const PH_LONGUEUR = "ex : 4√7 ou 4sqrt(7)";
function correctionLongueur(nom: string, juste: { v: number; l: string }, copieV: number, piegeCopie: Frag[]): CorrectionDetective {
  const lire = (s: string) => lireNombreUnite(s ?? "");
  return {
    genre: "champs",
    consigne: [t("calcule la distance "), l(nom), t(" (valeur exacte, en cm).")],
    champs: [{ label: "d", labelLatex: `${nom}=`, unite: "cm", placeholder: PH_LONGUEUR }],
    diagnostiquer: (v) => {
      const x = lire(v[0] ?? "");
      return [x === null ? "parse_error" : st(proche(x, juste.v))];
    },
    approchee: (v) => (estDecimaleApprochee56((v[0] ?? "").replace(/\s*cm\s*$/i, ""), juste.v) ? `C'est une valeur approchée : on demande la valeur exacte (par exemple 4√7 ou 4sqrt(7)).${FIN}` : null),
    piege: (v) => {
      const x = lire(v[0] ?? "");
      if (x !== null && proche(x, copieV)) return piegeCopie;
      return null;
    },
    messageIllisible: `Longueur non reconnue : écris une valeur exacte, par exemple 4√7 (ou 4sqrt(7)) ou 5/2.${FIN}`,
    reponse: [l(`${nom}=${juste.l}`), t(" cm")],
  };
}

/** Options « position de deux droites » (la première est la bonne). */
function optionsPositions(m: string, n: string, bonne: "go" | "gpo", justification: Frag[]): Frag[][] {
  const M = l(dL(m));
  const Nn = l(dL(n));
  const go: Frag[] = [M, t(" et "), Nn, t(" sont gauches et orthogonales")];
  const gpo: Frag[] = [M, t(" et "), Nn, t(" sont gauches, mais pas orthogonales")];
  const autres: Frag[][] = [
    [M, t(" et "), Nn, t(" sont parallèles.")],
    [M, t(" et "), Nn, t(" sont sécantes et perpendiculaires.")],
    [M, t(" et "), Nn, t(" sont sécantes, mais pas perpendiculaires.")],
  ];
  return bonne === "go" ? [[...go, t(" : "), ...justification], [...gpo, t(".")], ...autres] : [[...gpo, t(" : "), ...justification], [...go, t(".")], ...autres];
}

/* ----------------------------------------------------------------------------------------------
 * Scénarios
 * -------------------------------------------------------------------------------------------- */

interface ConfigUne {
  d: string;
  plan: string;
  l1: string;
  raison: (N: (s: string) => string) => Frag[];
}
const CONFIGS_UNE: ConfigUne[] = [
  { d: "AB", plan: "BCG", l1: "BC", raison: (N) => [t("angle droit en "), l(N("B")), t(" dans le carré "), l(N("ABCD"))] },
  { d: "AE", plan: "ABC", l1: "AB", raison: (N) => [t("angle droit en "), l(N("A")), t(" dans le carré "), l(N("ABFE"))] },
  { d: "AC", plan: "BDH", l1: "BD", raison: (N) => [t("diagonales du carré "), l(N("ABCD"))] },
  { d: "EG", plan: "BDH", l1: "FH", raison: (N) => [t("diagonales du carré "), l(N("EFGH"))] },
  { d: "AG", plan: "BDE", l1: "BD", raison: (N) => [l(dL(N("BD"))), t(" est perpendiculaire au plan "), l(dL(N("ACG"))), t(", qui contient "), l(dL(N("AG")))] },
  { d: "BH", plan: "ACF", l1: "AC", raison: (N) => [l(dL(N("AC"))), t(" est perpendiculaire au plan "), l(dL(N("BDH"))), t(", qui contient "), l(dL(N("BH")))] },
];

function uneSeuleDroite(e: E): ScenarioDetective {
  const { N } = ren(e);
  const cfg = CONFIGS_UNE[e.d.cfg!]!;
  const s = scene();
  const d = N(cfg.d).split("") as Droite;
  const pl = N(cfg.plan).split("");
  const l1 = N(cfg.l1).split("") as Droite;
  const valides = droitesDuPlan(s, pl).filter((g) => orthogonales(s, g, d) && position(s, g, l1) === "secantes");
  const ex = droitesDesSommets().find((g) => !droiteDansPlan(s, g, pl) && position(s, g, d) !== "confondues")!;
  const exT = ex.join("");
  const { svg, touchable } = construireFigure(s, { droites: [{ d, couleur: COULEURS.d1, nom: "d" }, { d: l1, couleur: COULEURS.d2 }], plans: [{ pl, couleur: COULEURS.alpha, nom: "α" }], extras: [] });
  const alpha = `\\alpha=${dL(pl.join(""))}`;
  const regle = { texte: [t("Critère (cours, point 2) : une droite est perpendiculaire à un plan si et seulement si elle est orthogonale à deux droites sécantes de ce plan. Une seule droite ne suffit pas.")] };
  return {
    enonce: [t("Exercice : dans le cube "), l("ABCDEFGH"), t(", montre que la droite "), l(`d=${dL(d.join(""))}`), t(" est perpendiculaire au plan "), l(alpha), t(".")],
    figure: svg,
    avant: [
      li([t("Le plan "), l("\\alpha"), t(" passe par les sommets "), l(pl.join(",\\,")), t(".")], "lecture du plan"),
      li([l(dL(l1.join(""))), t(" joint deux points de "), l("\\alpha"), t(" : "), l(`${dL(l1.join(""))}\\subset\\alpha`), t(".")], "droite du plan"),
      li([l(`${dL(d.join(""))}\\perp ${dL(l1.join(""))}`), t(" : "), ...cfg.raison(N), t(".")], "orthogonalité de deux droites"),
    ],
    fausse: li([l(dL(d.join(""))), t(" est orthogonale à "), l(dL(l1.join(""))), t(", une droite de "), l("\\alpha"), t(" : donc "), l(`${dL(d.join(""))}\\perp\\alpha`), t(".")], "critère droite ⟂ plan"),
    apres: [li([t("Donc "), l(dL(d.join(""))), t(" est orthogonale à toutes les droites de "), l("\\alpha"), t(".")], "définition de d ⟂ α")],
    regleCours: regle,
    aideCorrection: { texte: [t("Cherche une autre droite qui joint deux sommets de "), l("\\alpha"), t(", qui coupe "), l(dL(l1.join(""))), t(" et qui fait un angle droit avec "), l("d"), t(".")] },
    correction: {
      genre: "champs",
      designation: true,
      consigne: [t("désigne une deuxième droite du plan "), l("\\alpha"), t(", sécante à "), l(dL(l1.join(""))), t(" et orthogonale à "), l("d"), t(", qui complète la justification.")],
      champs: [{ label: "Deuxième droite", labelLatex: "b=", placeholder: `ex : ${exT}`, saisie: { type: "sommets", nature: "droite", figure: touchable } }],
      diagnostiquer: (v) => {
        const g = lireDroiteDesignee(s, v[0] ?? "");
        if (!g) return ["parse_error"];
        return [st(droiteDansPlan(s, g, pl) && orthogonales(s, g, d) && position(s, g, l1) === "secantes")];
      },
      piege: (v) => {
        const g = lireDroiteDesignee(s, v[0] ?? "");
        if (!g) return null;
        const G = dL(g.join(""));
        if (!droiteDansPlan(s, g, pl)) return [t("La droite "), l(G), t(" n'est pas dans le plan "), l("\\alpha"), t(".")];
        const pos = position(s, g, l1);
        if (pos === "confondues") return [t("C'est la droite de la copie : il en faut une deuxième.")];
        if (pos === "paralleles") return [l(G), t(" est parallèle à "), l(dL(l1.join(""))), t(" : le critère demande deux droites sécantes.")];
        if (!orthogonales(s, g, d)) return [l(G), t(" n'est pas orthogonale à "), l("d"), t(".")];
        return null;
      },
      messageIllisible: messageIllisibleDesignation("droite", exT),
      reponse: [t("Par exemple "), l(dL(valides[0]!.join(""))), t(" (ou "), l(valides.slice(1).map((g) => dL(g.join(""))).join(",\\ ") || "\\dots"), t(") : avec "), l(dL(l1.join(""))), t(", deux droites sécantes de "), l("\\alpha"), t(", orthogonales à "), l("d"), t(".")],
    },
    corrigeA: { utilise: [t("La ligne devait citer deux droites sécantes de "), l("\\alpha"), t(" orthogonales à "), l("d"), t(" : par exemple "), l(dL(l1.join(""))), t(" et "), l(dL(valides[0]!.join(""))), t(". Une seule droite, comme dans la copie, ne suffit pas.")] },
    corrigeB: { utilise: regle.texte },
    corrigeC: {
      utilise: [t("On complète la justification :")],
      lignes: [ligne(`${dL(d.join(""))}\\perp ${dL(l1.join(""))}\\ \\text{et}\\ ${dL(d.join(""))}\\perp ${dL(valides[0]!.join(""))}`, "deux droites de α, sécantes"), ligne(`${dL(d.join(""))}\\perp\\alpha`, "critère")],
    },
    piegeC: [t("S'arrêter à une seule droite : une droite peut être orthogonale à une droite d'un plan sans être perpendiculaire au plan.")],
  };
}

interface ConfigPos {
  m: string;
  n: string;
  l: string;
  /** Parallèle utile : à n (paralleles) ou à m (gauches). */
  par: string;
}
const CONFIGS_PARALLELES: ConfigPos[] = [
  { m: "AD", n: "BF", l: "AB", par: "AE" },
  { m: "AE", n: "BC", l: "AB", par: "AD" },
];
const CONFIGS_GAUCHES: ConfigPos[] = [
  { m: "DC", n: "EB", l: "", par: "AB" },
  { m: "AD", n: "BG", l: "", par: "BC" },
];

function parallelesEspace(e: E): ScenarioDetective {
  const { N, R } = ren(e);
  const cfg = CONFIGS_PARALLELES[e.d.cfg!]!;
  const [m, n, ax, par] = [N(cfg.m), N(cfg.n), N(cfg.l), N(cfg.par)];
  const s = scene();
  const { svg } = construireFigure(s, { droites: [{ d: m.split("") as Droite, couleur: COULEURS.d1 }, { d: n.split("") as Droite, couleur: COULEURS.d2 }], extras: [] });
  const regle = { texte: [t("Droites orthogonales (cours, point 1) : dans l'espace, deux droites perpendiculaires à une même droite peuvent être gauches. Pour juger, on remplace l'une par une parallèle qui coupe l'autre, puis on regarde l'angle.")] };
  return {
    enonce: [t("Exercice : dans le cube "), l("ABCDEFGH"), t(", quelle est la position relative des droites "), l(dL(m)), t(" et "), l(dL(n)), t(" ?")],
    figure: svg,
    avant: [
      li([l(`${dL(m)}\\perp ${dL(ax)}`), t(" : angle droit en "), l(R(cfg.m[0]!)), t(".")], "angle droit dans une face"),
      li([l(`${dL(n)}\\perp ${dL(ax)}`), t(" : angle droit en "), l(R(cfg.n[0]!)), t(".")], "angle droit dans une face"),
      li([l(dL(m)), t(" et "), l(dL(n)), t(" ne se coupent pas.")], "points communs"),
    ],
    fausse: li([l(dL(m)), t(" et "), l(dL(n)), t(" sont perpendiculaires à la même droite "), l(dL(ax)), t(" : elles sont parallèles.")], "propriété du plan"),
    apres: [li([l(`${dL(m)}\\parallel ${dL(n)}`), t(" : elles ne sont pas orthogonales.")], "conclusion")],
    regleCours: regle,
    aideCorrection: { texte: [t("Mène par "), l(R(cfg.m[0]!)), t(" la parallèle à "), l(dL(n)), t(" : quel angle fait-elle avec "), l(dL(m)), t(" ?")] },
    correction: {
      genre: "choix",
      consigne: [t("quelle est la position relative de "), l(dL(m)), t(" et "), l(dL(n)), t(" ?")],
      options: optionsPositions(m, n, "go", [l(`${dL(n)}\\parallel ${dL(par)}`), t(" et "), l(`${dL(par)}\\perp ${dL(m)}`), t(".")]),
      explication: `(${m}) et (${n}) ne se coupent pas et ne sont pas parallèles : elles sont gauches. Comme (${n}) est parallèle à (${par}), qui est perpendiculaire à (${m}), elles sont orthogonales.`,
    },
    corrigeA: { utilise: [t("Dans l'espace, la ligne ne peut pas conclure au parallélisme : "), l(dL(m)), t(" et "), l(dL(n)), t(" ne sont dans aucun plan commun, elles sont gauches, et non parallèles comme dans la copie.")] },
    corrigeB: { utilise: regle.texte },
    corrigeC: { utilise: [t("On juge l'angle avec une parallèle :")], lignes: [ligne(`${dL(n)}\\parallel ${dL(par)}\\ \\text{et}\\ ${dL(par)}\\perp ${dL(m)}`), ligne(`${dL(m)}\\perp ${dL(n)}`, "gauches et orthogonales")] },
    piegeC: [t("Transporter une propriété du plan dans l'espace : deux perpendiculaires à une même droite ne sont parallèles que si elles sont dans un même plan.")],
  };
}

function gauchesOrthogonales(e: E): ScenarioDetective {
  const { N } = ren(e);
  const cfg = CONFIGS_GAUCHES[e.d.cfg!]!;
  const [m, n, par] = [N(cfg.m), N(cfg.n), N(cfg.par)];
  const s = scene();
  const { svg } = construireFigure(s, { droites: [{ d: m.split("") as Droite, couleur: COULEURS.d1 }, { d: n.split("") as Droite, couleur: COULEURS.d2 }], extras: [] });
  const regle = { texte: [t("Droites orthogonales (cours, point 1) : « orthogonales » ne veut pas dire « gauches ». Deux droites gauches sont orthogonales seulement si la parallèle à l'une, menée par un point de l'autre, lui est perpendiculaire.")] };
  return {
    enonce: [t("Exercice : dans le cube "), l("ABCDEFGH"), t(", les droites "), l(dL(m)), t(" et "), l(dL(n)), t(" sont-elles orthogonales ?")],
    figure: svg,
    avant: [
      li([l(dL(m)), t(" et "), l(dL(n)), t(" ne se coupent pas.")], "points communs"),
      li([l(dL(m)), t(" et "), l(dL(n)), t(" ne sont pas parallèles.")], "directions"),
      li([t("Donc "), l(dL(m)), t(" et "), l(dL(n)), t(" sont gauches.")], "définition de droites gauches"),
    ],
    fausse: li([t("Deux droites gauches sont orthogonales : "), l(`${dL(m)}\\perp ${dL(n)}`), t(".")], "orthogonalité"),
    apres: [li([l(dL(m)), t(" et "), l(dL(n)), t(" sont gauches et orthogonales.")], "conclusion")],
    regleCours: regle,
    aideCorrection: { texte: [t("Remplace "), l(dL(m)), t(" par une arête parallèle qui coupe "), l(dL(n)), t(", puis regarde l'angle dans la face.")] },
    correction: {
      genre: "choix",
      consigne: [t("quelle est la position relative de "), l(dL(m)), t(" et "), l(dL(n)), t(" ?")],
      options: optionsPositions(m, n, "gpo", [l(`${dL(m)}\\parallel ${dL(par)}`), t(", qui fait un angle de "), l("45^\\circ"), t(" avec "), l(dL(n)), t(" (diagonale d'un carré).")]),
      explication: `(${m}) est parallèle à (${par}), et (${par}) fait un angle de 45° avec la diagonale (${n}) : les droites sont gauches, mais pas orthogonales.`,
    },
    corrigeA: { utilise: [t("Être gauches ne prouve rien sur l'angle : "), l(`${dL(m)}\\parallel ${dL(par)}`), t(" et "), l(dL(par)), t(" fait un angle de "), l("45^\\circ"), t(" avec "), l(dL(n)), t(". Les droites ne sont donc pas orthogonales, contrairement à la copie.")] },
    corrigeB: { utilise: regle.texte },
    corrigeC: { utilise: [t("Conclusion corrigée :")], lignes: [ligne(`${dL(m)}\\parallel ${dL(par)}`, `et (${par}) fait un angle de 45° avec (${n})`), ligne(`${dL(m)}\\not\\perp ${dL(n)}`, "gauches, mais pas orthogonales")] },
    piegeC: [t("Confondre « gauches » et « orthogonales » : ce sont deux questions différentes, la position et l'angle.")],
  };
}

interface ConfigPlans {
  beta: string;
  X: string;
  gamma: string;
}
const CONFIGS_PLANS: ConfigPlans[] = [
  { beta: "BDE", X: "E", gamma: "ACE" },
  { beta: "BDG", X: "G", gamma: "ACG" },
];

function plansSansDroite(e: E): ScenarioDetective {
  const { N, R } = ren(e);
  const cfg = CONFIGS_PLANS[e.d.cfg!]!;
  const s0 = scene();
  const face = N("ABCD");
  const O = centre(s0, face.split(""));
  const s = scene({ O });
  const alpha = N("ABC");
  const beta = N(cfg.beta);
  const a = N("AC");
  const b = N("BD");
  const X = N(cfg.X);
  const gamma = N(cfg.gamma);
  const sr = cfg.X === "E" ? R("A") : R("C");
  const { svg } = construireFigure(s, { plans: [{ pl: alpha.split(""), couleur: COULEURS.alpha, nom: "α" }, { pl: beta.split(""), couleur: COULEURS.beta, nom: "β" }], droites: [{ d: a.split("") as Droite, couleur: COULEURS.d1 }], extras: ["O"] });
  const regle = { texte: [t("Plans perpendiculaires (cours, point 4) : deux plans sont perpendiculaires si l'un contient une droite perpendiculaire à l'autre plan (pas seulement à une droite de ce plan). Critère : un plan perpendiculaire à leur droite commune les coupe suivant deux droites perpendiculaires.")] };
  return {
    enonce: [t("Exercice : dans le cube "), l("ABCDEFGH"), t(", de centre de face "), l("O"), t(" (centre du carré "), l(face), t("), les plans "), l(`\\alpha=${dL(alpha)}`), t(" et "), l(`\\beta=${dL(beta)}`), t(" sont-ils perpendiculaires ?")],
    figure: svg,
    avant: [
      li([l(`${dL(a)}\\subset\\alpha`), t(" : diagonale du carré "), l(face), t(".")], "droite de α"),
      li([l(`${dL(b)}\\subset\\beta`), t(" : elle joint deux points de "), l("\\beta"), t(".")], "droite de β"),
      li([l(`${dL(a)}\\perp ${dL(b)}`), t(" : diagonales du carré "), l(face), t(".")], "diagonales d'un carré"),
    ],
    fausse: li([l("\\alpha"), t(" contient "), l(dL(a)), t(", "), l("\\beta"), t(" contient "), l(dL(b)), t(", et "), l(`${dL(a)}\\perp ${dL(b)}`), t(" : donc "), l("\\alpha\\perp\\beta"), t(".")], "définition des plans perpendiculaires"),
    apres: [li([t("Les plans "), l(dL(alpha)), t(" et "), l(dL(beta)), t(" sont perpendiculaires.")], "conclusion")],
    regleCours: regle,
    aideCorrection: { texte: [t("La droite commune des deux plans est "), l(dL(b)), t(". Coupe-les par le plan "), l(dL(gamma)), t(", perpendiculaire à "), l(dL(b)), t(", et regarde l'angle obtenu en "), l("O"), t(".")] },
    correction: {
      genre: "choix",
      consigne: [t("les plans "), l("\\alpha"), t(" et "), l("\\beta"), t(" sont-ils perpendiculaires ?")],
      options: [
        [t("Non : le plan "), l(dL(gamma)), t(", perpendiculaire à "), l(dL(b)), t(", les coupe suivant "), l(dL(a)), t(" et "), l(`(O${X})`), t(", qui ne sont pas perpendiculaires. Il n'y a pas de droite de "), l("\\alpha"), t(" perpendiculaire au plan "), l("\\beta"), t(".")],
        [t("Oui : "), l(`${dL(a)}\\perp ${dL(b)}`), t(" suffit.")],
        [t("Oui : deux plans qui se coupent sont toujours perpendiculaires.")],
        [t("Non : deux plans qui se coupent ne sont jamais perpendiculaires.")],
      ],
      explication: `(${a}) est perpendiculaire à (${b}), mais pas au plan β. Le plan (${gamma}) coupe α et β suivant (${a}) et (O${X}), qui font en O un angle d'environ 54,7°.`,
    },
    corrigeA: { utilise: [t("La ligne devait trouver une droite de "), l("\\alpha"), t(" perpendiculaire au plan "), l("\\beta"), t(" : "), l(dL(a)), t(" est perpendiculaire à "), l(dL(b)), t(", mais pas à "), l(`(O${X})`), t(". La conclusion « "), l("\\alpha\\perp\\beta"), t(" » de la copie n'est pas justifiée.")] },
    corrigeB: { utilise: regle.texte },
    corrigeC: {
      utilise: [t("Par le critère :")],
      lignes: [ligne(`\\alpha\\cap\\beta=${dL(b)},\\quad ${dL(gamma)}\\perp ${dL(b)}`), ligne(`${dL(gamma)}\\cap\\alpha=${dL(a)},\\quad ${dL(gamma)}\\cap\\beta=(O${X})`), ligne(`\\widehat{${sr}O${X}}\\approx 54{,}7^\\circ\\neq 90^\\circ`, `le triangle ${sr}O${X} est rectangle en ${sr}`), ligne("\\alpha\\not\\perp\\beta")],
    },
    piegeC: [t("Prendre deux droites perpendiculaires, une dans chaque plan : cela arrive même pour des plans qui ne sont pas perpendiculaires.")],
  };
}

function distanceOblique(e: E): ScenarioDetective {
  const { N } = ren(e);
  const a = e.d.a!;
  const s0 = scene();
  const face = N("ABCD");
  const O = centre(s0, face.split(""));
  const s = scene({ O });
  const A = N("A");
  const cas = e.d.cfg!;
  const plan = cas === 0 ? N("BDHF") : N("BDE");
  const planC = cas === 0 ? N("BDH") : N("BDE");
  const juste = cas === 0 ? longueur(a, 2, 2) : longueur(a, 3, 3);
  const copieV = cas === 0 ? longueur(a, 1, 1) : longueur(a, 2, 2);
  const { svg } = construireFigure(s, { plans: [{ pl: plan.split(""), couleur: COULEURS.alpha, nom: "α" }], extras: ["O"] });
  const nom = `d(${A},\\alpha)`;
  const regle = { texte: [t("Distance d'un point à un plan (cours, point 6) : on mène par le point la perpendiculaire au plan ; la distance est la longueur jusqu'à son pied. On justifie l'angle droit avec deux droites sécantes du plan avant de calculer.")] };
  const avant = cas === 0
    ? [
        li([t("La distance d'un point à un plan se mesure sur la perpendiculaire au plan menée par ce point.")], "définition de la distance"),
        li([l(N("B")), t(" est un point du plan "), l(`\\alpha=${dL(planC)}`), t(".")], "point du plan"),
        li([l(dL(N("AB"))), t(" est une arête du cube : "), l(`|${N("AB")}|=${a}`), t(" cm.")], "longueur d'une arête"),
      ]
    : [
        li([t("La distance d'un point à un plan se mesure sur la perpendiculaire au plan menée par ce point.")], "définition de la distance"),
        li([l("O"), t(", centre du carré "), l(face), t(", est le milieu de "), l(`[${N("BD")}]`), t(" : "), l("O\\in\\alpha"), t(".")], "point du plan"),
        li([l(`(${A}O)\\perp ${dL(N("BD"))}`), t(" : diagonales du carré "), l(face), t(".")], "diagonales d'un carré"),
      ];
  return {
    enonce: [t("Exercice : le cube "), l("ABCDEFGH"), t(" a pour arête "), l(`${a}`), t(" cm ; "), l("O"), t(" est le centre du carré "), l(face), t(". Calcule la distance du sommet "), l(A), t(" au plan "), l(`\\alpha=${dL(planC)}`), t(".")],
    figure: svg,
    avant: avant as ScenarioDetective["avant"],
    fausse:
      cas === 0
        ? li([l(dL(N("AB"))), t(" est perpendiculaire au plan "), l("\\alpha"), t(" : le pied de la perpendiculaire menée de "), l(A), t(" est "), l(N("B")), t(".")], "pied de la perpendiculaire")
        : li([l(`(${A}O)`), t(" est perpendiculaire au plan "), l("\\alpha"), t(" : le pied de la perpendiculaire menée de "), l(A), t(" est "), l("O"), t(".")], "pied de la perpendiculaire"),
    apres:
      cas === 0
        ? [li([l(`${nom}=|${N("AB")}|=${a}`), t(" cm.")], "distance")]
        : [li([l(`|${A}O|=\\dfrac{1}{2}|${N("AC")}|=${copieV.l}`), t(" cm.")], "moitié d'une diagonale"), li([l(`${nom}=${copieV.l}`), t(" cm.")], "distance")],
    regleCours: regle,
    aideCorrection: {
      texte:
        cas === 0
          ? [t("Cherche une droite issue de "), l(A), t(" orthogonale à "), l(dL(N("BD"))), t(" ET à "), l(dL(N("BF"))), t(" : son pied est le centre "), l("O"), t(" du carré "), l(face), t(".")]
          : [t("La diagonale "), l(dL(N("AG"))), t(" est perpendiculaire au plan "), l("\\alpha"), t(" (point 3 du cours). Calcule le volume du tétraèdre "), l(`${A}${N("BDE")}`), t(" de deux façons.")],
    },
    correction: correctionLongueur(nom, juste, copieV.v, [t("C'est la distance de la copie : elle est mesurée sur une droite qui n'est pas perpendiculaire au plan.")]),
    corrigeA: {
      utilise:
        cas === 0
          ? [l(dL(N("AB"))), t(" n'est pas perpendiculaire à "), l("\\alpha"), t(" : elle n'est pas orthogonale à "), l(dL(N("BD"))), t(" (angle de "), l("45^\\circ"), t("). Le pied est "), l("O"), t(", et non "), l(N("B")), t(" comme dans la copie : "), l(`(${A}O)\\perp ${dL(N("BD"))}`), t(" et "), l(`(${A}O)\\perp ${dL(N("BF"))}`), t(".")]
          : [l(`(${A}O)`), t(" n'est pas perpendiculaire à "), l("\\alpha"), t(" : elle n'est pas orthogonale à "), l(dL(N("BE"))), t(". La perpendiculaire à "), l("\\alpha"), t(" menée de "), l(A), t(" est la diagonale "), l(dL(N("AG"))), t(", et non "), l(`(${A}O)`), t(" comme dans la copie.")],
    },
    corrigeB: { utilise: regle.texte },
    corrigeC: {
      utilise: [t("On calcule la longueur jusqu'au vrai pied :")],
      lignes:
        cas === 0
          ? [ligne(`|${A}O|=\\dfrac{1}{2}|${N("AC")}|=\\dfrac{1}{2}\\cdot ${a}\\sqrt{2}=${juste.l}`, "moitié de la diagonale du carré")]
          : [ligne(`V=\\dfrac{1}{3}\\cdot\\dfrac{${a}\\cdot ${a}}{2}\\cdot ${a}`, `tétraèdre ${A}${N("BDE")}, base ${N("ABD")}`), ligne(`V=\\dfrac{1}{3}\\cdot\\text{aire}(${N("BDE")})\\cdot d`, `même volume, base ${N("BDE")}`), ligne(`\\text{aire}(${N("BDE")})=\\dfrac{\\sqrt{3}}{4}\\left(${a}\\sqrt{2}\\right)^2=\\dfrac{${a * a}\\sqrt{3}}{2}`, "triangle équilatéral"), ligne(`d=\\dfrac{${a}^3}{${a * a}\\sqrt{3}}=${juste.l}`)],
    },
    piegeC: [t("Mesurer jusqu'à un point du plan choisi « à l'œil » : le segment doit être perpendiculaire au plan.")],
  };
}

interface ConfigPC {
  m: string;
  n: string;
  faux: string;
  r: number;
  q: number;
}
const CONFIGS_PC: ConfigPC[] = [
  { m: "AE", n: "BD", faux: "AB", r: 2, q: 2 },
  { m: "DE", n: "CH", faux: "DC", r: 3, q: 3 },
];

function perpendiculaireCommune(e: E): ScenarioDetective {
  const { N } = ren(e);
  const a = e.d.a!;
  const cfg = CONFIGS_PC[e.d.cfg!]!;
  const { Nb } = ren(e);
  const [m, n, f] = [N(cfg.m), N(cfg.n), Nb(cfg.faux)];
  const s0 = scene();
  const face = N("ABCD");
  const extras: Record<string, V3> = e.d.cfg === 0 ? { O: centre(s0, face.split("")) } : {};
  const s = scene(extras);
  const { svg } = construireFigure(s, { droites: [{ d: m.split("") as Droite, couleur: COULEURS.d1 }, { d: n.split("") as Droite, couleur: COULEURS.d2 }], extras: Object.keys(extras) });
  const juste = longueur(a, cfg.r, cfg.q);
  const nom = `d\\left(${dL(m)},${dL(n)}\\right)`;
  const regle = { texte: [t("Perpendiculaire commune (cours, points 5 et 6) : c'est la droite qui coupe chacune des deux droites gauches à angle droit. La distance entre les deux droites est la longueur de son segment entre elles.")] };
  return {
    enonce: [t("Exercice : le cube "), l("ABCDEFGH"), t(" a pour arête "), l(`${a}`), t(" cm. Calcule la distance entre les droites gauches "), l(dL(m)), t(" et "), l(dL(n)), t(".")],
    figure: svg,
    avant: [
      li([l(dL(m)), t(" et "), l(dL(n)), t(" sont gauches.")], "position des droites"),
      li([t("La distance entre deux droites gauches se mesure sur leur perpendiculaire commune.")], "définition de la distance"),
      li([l(dL(f)), t(" coupe "), l(dL(m)), t(" en "), l(f[0]!), t(" et "), l(dL(n)), t(" en "), l(f[1]!), t(".")], "points d'intersection"),
    ],
    fausse: li([l(`${dL(f)}\\perp ${dL(m)}`), t(" : "), l(dL(f)), t(" est la perpendiculaire commune à "), l(dL(m)), t(" et "), l(dL(n)), t(".")], "perpendiculaire commune"),
    apres: [li([l(`${nom}=|${f}|=${a}`), t(" cm.")], "distance")],
    regleCours: regle,
    aideCorrection: {
      texte:
        e.d.cfg === 0
          ? [t("Cherche une droite qui coupe "), l(dL(m)), t(" et "), l(dL(n)), t(" à angle droit : pense au centre "), l("O"), t(" du carré "), l(face), t(".")]
          : [t("Le plan "), l(dL(N("BDE"))), t(" contient "), l(dL(m)), t(" et il est parallèle à "), l(dL(n)), t(" : la distance cherchée est celle d'un point de "), l(dL(n)), t(" à ce plan. La diagonale "), l(dL(N("AG"))), t(" lui est perpendiculaire.")],
    },
    correction: correctionLongueur(nom, juste, a, [t("C'est la distance de la copie : "), l(dL(f)), t(" n'est pas perpendiculaire aux deux droites.")]),
    corrigeA: { utilise: [l(dL(f)), t(" n'est pas perpendiculaire à "), l(dL(n)), t(" : ce n'est pas la perpendiculaire commune, contrairement à la copie. "), ...(e.d.cfg === 0 ? [t("La perpendiculaire commune est "), l(`(${N("A")}O)`), t(" : "), l(`(${N("A")}O)\\perp ${dL(m)}`), t(" et "), l(`(${N("A")}O)\\perp ${dL(n)}`), t(".")] : [t("La perpendiculaire commune est parallèle à la diagonale "), l(dL(N("AG"))), t(".")])] },
    corrigeB: { utilise: regle.texte },
    corrigeC: {
      utilise: [t("On mesure sur la vraie perpendiculaire commune :")],
      lignes:
        e.d.cfg === 0
          ? [ligne(`${nom}=|${N("A")}O|=\\dfrac{1}{2}\\cdot ${a}\\sqrt{2}=${juste.l}`, "moitié de la diagonale du carré")]
          : [ligne(`${nom}=d\\left(${N("C")},${dL(N("BDE"))}\\right)`), ligne(`${nom}=\\dfrac{1}{3}|${N("AG")}|=\\dfrac{${a}\\sqrt{3}}{3}=${juste.l}`, "le tiers de la diagonale du cube")],
    },
    piegeC: [t("Vérifier un seul angle droit : la perpendiculaire commune doit couper les deux droites à angle droit.")],
  };
}

function planMediateur(e: E): ScenarioDetective {
  const { N } = ren(e);
  const A = N("A");
  const C = N("C");
  const s = scene();
  const juste = N("BDHF");
  const faux = N("G");
  const exT = N("ABC");
  const { svg, touchable } = construireFigure(s, { segments: [{ a: A, b: C, couleur: COULEURS.d1 }], extras: [] });
  const regle = { texte: [t("Plan médiateur (cours, point 7) : c'est le plan des points à égale distance de "), l(A), t(" et de "), l(C), t(". Trois points non alignés, chacun à égale distance des extrémités, le déterminent : on vérifie chaque point.")] };
  return {
    enonce: [t("Exercice : dans le cube "), l("ABCDEFGH"), t(" d'arête "), l("a"), t(", trouve le plan médiateur du segment "), l(`[${A}${C}]`), t(".")],
    figure: svg,
    avant: [
      li([t("Le plan médiateur de "), l(`[${A}${C}]`), t(" est formé des points à égale distance de "), l(A), t(" et de "), l(C), t(".")], "définition du plan médiateur"),
      li([l(`|${N("BA")}|=|${N("BC")}|=a`), t(" : "), l(N("B")), t(" est dans ce plan.")], "point à égale distance"),
      li([l(`|${N("DA")}|=|${N("DC")}|=a`), t(" : "), l(N("D")), t(" aussi.")], "point à égale distance"),
    ],
    fausse: li([l(`|${faux}${A}|=|${faux}${C}|`), t(" : "), l(faux), t(" aussi est dans ce plan.")], "point à égale distance"),
    apres: [li([t("Le plan médiateur de "), l(`[${A}${C}]`), t(" est le plan "), l(dL(N("BD") + faux)), t(".")], "conclusion")],
    regleCours: regle,
    aideCorrection: { texte: [t("Calcule "), l(`|${faux}${A}|`), t(" et "), l(`|${faux}${C}|`), t(" : l'un est une arête, l'autre une diagonale. Cherche un autre sommet à égale distance de "), l(A), t(" et de "), l(C), t(".")] },
    correction: {
      genre: "champs",
      designation: true,
      consigne: [t("désigne le plan médiateur de "), l(`[${A}${C}]`), t(" par trois de ses sommets.")],
      champs: [{ label: "Plan médiateur", labelLatex: "\\pi=", placeholder: `ex : ${exT}`, saisie: { type: "sommets", nature: "plan", figure: touchable } }],
      diagnostiquer: (v) => {
        const p = lirePlanDesigne(s, v[0] ?? "");
        if (!p) return ["parse_error"];
        return [st(!p.alignes && memePlan(s, juste.split(""), p.plan))];
      },
      piege: (v) => {
        const p = lirePlanDesigne(s, v[0] ?? "");
        if (!p) return null;
        if (p.alignes) return [t("Ces trois points sont alignés : ils ne déterminent pas un plan.")];
        if (p.plan.includes(faux)) return [t("C'est l'erreur de la copie : "), l(faux), t(" n'est pas à égale distance de "), l(A), t(" et de "), l(C), t(".")];
        const mauvais = p.plan.find((n) => Math.abs(Math.hypot(P(s, n).x - P(s, A).x, P(s, n).y - P(s, A).y, P(s, n).z - P(s, A).z) - Math.hypot(P(s, n).x - P(s, C).x, P(s, n).y - P(s, C).y, P(s, n).z - P(s, C).z)) > 1e-9);
        if (mauvais) return [l(mauvais), t(" n'est pas à égale distance de "), l(A), t(" et de "), l(C), t(".")];
        return null;
      },
      messageIllisible: messageIllisibleDesignation("plan", exT),
      reponse: [t("Le plan "), l(dL(juste)), t(" (par exemple "), l(dL(juste.slice(0, 3))), t(").")],
    },
    corrigeA: { utilise: [l(`|${faux}${A}|=a\\sqrt{3}`), t(" et "), l(`|${faux}${C}|=a`), t(" : "), l(faux), t(" n'est pas à égale distance de "), l(A), t(" et de "), l(C), t(", contrairement à la copie.")] },
    corrigeB: { utilise: regle.texte },
    corrigeC: {
      utilise: [t("On cherche les sommets à égale distance de "), l(A), t(" et de "), l(C), t(".")],
      lignes: [ligne(`|${N("FA")}|=|${N("FC")}|=a\\sqrt{2}`), ligne(`|${N("HA")}|=|${N("HC")}|=a\\sqrt{2}`), ligne(`\\text{plan médiateur de }[${A}${C}]=${dL(juste)}`, `il est perpendiculaire à (${A}${C}) en son milieu`)],
    },
    piegeC: [t("Ajouter un point sans vérifier ses deux distances : chaque point du plan médiateur doit être à égale distance des extrémités.")],
  };
}

export function scenario(e: E): ScenarioDetective {
  switch (e.variante) {
    case "uneSeuleDroite":
      return uneSeuleDroite(e);
    case "parallelesEspace":
      return parallelesEspace(e);
    case "gauchesOrthogonales":
      return gauchesOrthogonales(e);
    case "plansSansDroite":
      return plansSansDroite(e);
    case "distanceOblique":
      return distanceOblique(e);
    case "perpendiculaireCommune":
      return perpendiculaireCommune(e);
    case "planMediateur":
      return planMediateur(e);
  }
}

