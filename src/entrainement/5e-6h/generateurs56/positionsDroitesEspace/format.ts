import type { AideEcran, Frag, ModeEcran, OptionEcran } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { Droite } from "../communOrthogonalite";
import { axesDiff, descriptionSolideL, nomPlan, paralleles, plansDesSommets, pointDansPlan, P, typeDroite } from "../communOrthogonalite";
import { planTemoinGauches } from "../communOrthogonalite/justifications";
import type { ExercicePD, Qualification } from "./index";

/**
 * Couche C — textes de `56gen126` (droites orthogonales). Source unique de l'écran, des aides, du corrigé et du papier.
 * Deux écrans, deux choix fermés : la position (sécantes, parallèles, gauches), puis perpendiculaires / orthogonales
 * non perpendiculaires / ni l'un ni l'autre (exploration 1 c du manuel).
 */

type E = ExercicePD;
export type PhasePD = "position" | "qualification";
export const phasesPD = (_e: E): PhasePD[] => ["position", "qualification"];

export const dL = (d: Droite) => `${d[0]}${d[1]}`;

export function donneesFrag(e: E): Frag[] {
  const sol = descriptionSolideL(e.scene);
  return [
    tx(`Dans ${sol.texte}`),
    ...(sol.latex ? [lx(sol.latex)] : []),
    tx(", on considère les droites "),
    lx(`d_1=${dL(e.d1)}`),
    tx(" et "),
    lx(`d_2=${dL(e.d2)}`),
    tx("."),
  ];
}

export const consigneGenerale = donneesFrag;

export function libelle(_e: E, p: PhasePD): string {
  return p === "position" ? "Position des deux droites" : "Perpendiculaires ou orthogonales ?";
}

export function consigne(_e: E, p: PhasePD): Frag[] {
  if (p === "position") return [tx("Quelle est la position relative des droites "), lx("d_1"), tx(" et "), lx("d_2"), tx(" ? Choisis ta réponse.")];
  return [tx("Les droites "), lx("d_1"), tx(" et "), lx("d_2"), tx(" sont-elles perpendiculaires, orthogonales sans être perpendiculaires, ou ni l'un ni l'autre ? Choisis ta réponse.")];
}

const OPTIONS_POSITION: OptionEcran[] = [
  { id: "secantes", fragments: [tx("Sécantes")] },
  { id: "paralleles", fragments: [tx("Parallèles")] },
  { id: "gauches", fragments: [tx("Gauches")] },
];
const OPTIONS_QUALIF: OptionEcran[] = [
  { id: "perpendiculaires", fragments: [tx("Perpendiculaires")] },
  { id: "orthogonales", fragments: [tx("Orthogonales, pas perpendiculaires")] },
  { id: "ni", fragments: [tx("Ni perpendiculaires ni orthogonales")] },
];

export function mode(_e: E, p: PhasePD): ModeEcran {
  return { type: "choix", options: p === "position" ? OPTIONS_POSITION : OPTIONS_QUALIF };
}

export const bonneOption = (e: E, p: PhasePD) => (p === "position" ? e.pos : e.qualif);

const MOT_POSITION = { secantes: "sécantes", paralleles: "parallèles", gauches: "gauches" } as const;
const MOT_QUALIF: Record<Qualification, string> = {
  perpendiculaires: "perpendiculaires",
  orthogonales: "orthogonales, mais pas perpendiculaires",
  ni: "ni perpendiculaires ni orthogonales",
};

export function explicationChoix(e: E, p: PhasePD): string {
  if (p === "position") {
    if (e.pos === "gauches") return "Aucun plan ne contient les deux droites : elles sont gauches (sur le dessin, elles peuvent sembler se croiser).";
    if (e.pos === "paralleles") return "Les deux droites ont la même direction et sont dans un même plan : elles sont parallèles.";
    return "Les deux droites ont un point commun : elles sont sécantes.";
  }
  if (e.qualif === "perpendiculaires") return "Orthogonales et sécantes : on dit perpendiculaires.";
  if (e.qualif === "orthogonales") return "Orthogonales et gauches : elles ne sont pas perpendiculaires (pas de point commun).";
  return "Par un point de l'une, la parallèle à l'autre ne fait pas un angle droit : elles ne sont pas orthogonales.";
}

/* ------------------------------------------------------------------------------------------------
 * Aides
 * ---------------------------------------------------------------------------------------------- */

/** Un plan (face ou plan diagonal) qui contient d₁, pour l'aide de la position. */
function planDeD1(e: E): string {
  const s = e.scene;
  if (e.pos === "gauches") {
    const t = planTemoinGauches(s, e.d1, e.d2);
    if (t) return nomPlan(s, t.plan);
  }
  const grands = plansDesSommets(s).filter((pl) => pl.length >= 4 && pointDansPlan(s, P(s, e.d1[0]), pl) && pointDansPlan(s, P(s, e.d1[1]), pl));
  const sansD2 = grands.find((pl) => !(pointDansPlan(s, P(s, e.d2[0]), pl) && pointDansPlan(s, P(s, e.d2[1]), pl)));
  return nomPlan(s, sansD2 ?? grands[0]);
}

export function aide1(_e: E, p: PhasePD): AideEcran {
  if (p === "position")
    return {
      texte: [
        tx("Deux droites de l'espace sont sécantes (un seul point commun), parallèles (même direction, donc dans un même plan) ou gauches (aucun plan ne les contient toutes les deux). Sur un dessin en perspective, deux droites gauches peuvent sembler se croiser."),
      ],
    };
  return {
    texte: [
      tx("Deux droites sont orthogonales si la parallèle à l'une, menée par un point de l'autre, lui est perpendiculaire. On dit « perpendiculaires » seulement si elles sont orthogonales ET sécantes."),
    ],
  };
}

export function aide2(e: E, p: PhasePD): AideEcran | null {
  const s = e.scene;
  if (p === "position") return { texte: [tx(`Regarde le plan ${planDeD1(e)}, qui contient d₁ : les deux points de d₂ sont-ils dans ce plan, un seul, ou aucun ?`)] };
  if (paralleles(s, e.d1, e.d2)) return { texte: [tx("Deux droites parallèles ont la même direction : quel angle font-elles ?")] };
  const t1 = typeDroite(s, e.d1);
  const t2 = typeDroite(s, e.d2);
  if (t1 === "arete" || t2 === "arete") {
    const [a, b] = t1 === "arete" ? [e.d1, e.d2] : [e.d2, e.d1];
    return { texte: [tx(`Par une extrémité de ${dL(b)}, mène la parallèle à l'arête ${dL(a)} : c'est encore une arête. Quel angle fait-elle avec ${dL(b)} ? (Une arête est perpendiculaire aux faces qu'elle traverse.)`)] };
  }
  if (t1 === "diagFace" && t2 === "diagFace") {
    if (axesDiff(s, e.d1).join() === axesDiff(s, e.d2).join()) return { texte: [tx("Les deux diagonales sont dans la même face ou dans deux faces opposées : ramène-toi à une seule face. Cette face est-elle un carré ?")] };
    return { texte: [tx(`Par une extrémité de ${dL(e.d1)}, mène la parallèle à ${dL(e.d2)} : elle aboutit à un sommet. Regarde le triangle obtenu : ses trois côtés sont des diagonales de faces.`)] };
  }
  if (t1 === "diagSolide" && t2 === "diagSolide") return { texte: [tx("Les deux diagonales du solide sont dans un même rectangle (un plan diagonal). Ce rectangle est-il un carré ?")] };
  const [f, d] = t1 === "diagFace" ? [e.d1, e.d2] : [e.d2, e.d1];
  return {
    texte: [
      tx(`Prends le plan diagonal qui contient ${dL(d)} et une arête perpendiculaire à la face de ${dL(f)}. Pour que ${dL(f)} soit orthogonale à ${dL(d)}, il suffit qu'elle soit perpendiculaire à ce plan : regarde si la face de ${dL(f)} est un carré et quelle diagonale est ${dL(f)}.`),
    ],
  };
}

export const messageIllisible = () => "";

/* ------------------------------------------------------------------------------------------------
 * Réponses
 * ---------------------------------------------------------------------------------------------- */

export function reponse(e: E, p: PhasePD): Frag[] {
  if (p === "position") return [tx(`${dL(e.d1)} et ${dL(e.d2)} sont ${MOT_POSITION[e.pos]}.`)];
  return [tx(`${dL(e.d1)} et ${dL(e.d2)} sont ${MOT_QUALIF[e.qualif]}.`)];
}
export const recap = (e: E, p: PhasePD): Frag[] => (p === "position" ? [tx(MOT_POSITION[e.pos])] : [tx(MOT_QUALIF[e.qualif])]);

export function reponseBreve(e: E): Frag[] {
  return [tx(`${dL(e.d1)} et ${dL(e.d2)} sont ${MOT_POSITION[e.pos]} ; elles sont ${MOT_QUALIF[e.qualif]}.`)];
}

export function piege(e: E, p: PhasePD, v: string[]): Frag[] | null {
  const c = v[0];
  if (p === "position") {
    if (c === e.pos) return null;
    if (e.pos === "gauches" && c === "secantes") return [tx("Sur le dessin, les droites semblent peut-être se croiser, mais elles n'ont aucun point commun dans l'espace : aucun plan ne les contient toutes les deux.")];
    if (e.pos === "gauches" && c === "paralleles") return [tx("Ne pas avoir de point commun ne suffit pas : des droites parallèles ont la même direction. Ici, les directions sont différentes.")];
    if (c === "gauches") return [tx(e.pos === "paralleles" ? "Elles ont la même direction : elles sont dans un même plan, donc pas gauches." : "Elles ont un point commun : elles ne sont pas gauches.")];
    return [tx(e.pos === "paralleles" ? "Elles ont la même direction et aucun point commun." : "Elles ont un point commun : regarde bien la figure.")];
  }
  if (c === e.qualif) return null;
  if (c === "perpendiculaires" && e.qualif === "orthogonales") return [tx("Ces droites sont orthogonales mais gauches : « perpendiculaires » est réservé à deux droites orthogonales ET sécantes.")];
  if (c === "orthogonales" && e.qualif === "perpendiculaires") return [tx("Ces droites sont orthogonales et sécantes : on dit qu'elles sont perpendiculaires.")];
  if (c === "ni")
    return [
      tx(e.pos === "gauches" ? "Des droites gauches peuvent être orthogonales : mène par un point de l'une la parallèle à l'autre et regarde l'angle." : "Ces droites sécantes forment un angle droit : regarde le plan qui les contient."),
    ];
  return [tx("Ces droites ne sont pas orthogonales : par un point de l'une, la parallèle à l'autre ne fait pas un angle droit.")];
}
