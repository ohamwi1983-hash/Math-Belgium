import type { AideEcran, Frag, ModeEcran } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { StatutVerification } from "../../../5e-4h/moteur/statutVerification";
import { evaluerExpressionGenerale } from "../../../5e-4h/moteur/expressionGenerale";
import { nettoyer56, lireNombre56 } from "../../commun56/lecture56";
import type { Droite } from "../communOrthogonalite";
import { P, memeDroite, nomEn, pointDansPlan, pointSurDroite, orthogonales, perpPlan, position } from "../communOrthogonalite";
import { FIN, lireDesignation, messageIllisibleDesignation } from "../communOrthogonalite/designation";
import type { DefExtra, ExerciceDC } from "./index";
import { coefficientDistance, nomReel, valeurDistance } from "./index";
import { renommer } from "./renommer";

/**
 * Couche C — textes et vérification de `56gen129` (distances dans un cube). Écran 1 : le pied (point) ou la
 * perpendiculaire commune (droite), désignés sur la figure ; écran 2 : la distance, valeur exacte.
 */

type E = ExerciceDC;
export type PhaseDC = "designation" | "distance";
export const phasesDC = (_e: E): PhaseDC[] => ["designation", "distance"];

const n = (e: E, x: string) => nomReel(e, x);
export const dL = (e: E, d: Droite) => `${n(e, d[0])}${n(e, d[1])}`;
export const planL = (e: E) => e.gabarit.plan!.map((x) => n(e, x)).join("");
export const aL = (e: E) => (e.arete === null ? "a" : `${e.arete}`);

/* ------------------------------------------------------------------------------------------------
 * Écritures exactes
 * ---------------------------------------------------------------------------------------------- */

const pgcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : pgcd(b, a % b));

/** a · k · √m ⁄ q en KaTeX (« \dfrac{4\sqrt{3}}{3} », « 2\sqrt{2} », « \dfrac{a\sqrt{6}}{3} », « a »). */
export function radicalL(arete: number | null, k: number, m: number, q: number): string {
  const rac = m === 1 ? "" : `\\sqrt{${m}}`;
  if (arete === null) {
    const num = `${k === 1 ? "" : k}a${rac}`;
    return q === 1 ? num : `\\dfrac{${num}}{${q}}`;
  }
  let num = arete * k;
  let den = q;
  const g = pgcd(num, den);
  num /= g;
  den /= g;
  const haut = m === 1 ? `${num}` : `${num === 1 ? "" : num}${rac}`;
  return den === 1 ? haut : `\\dfrac{${haut}}{${den}}`;
}
export const distanceL = (e: E) => radicalL(e.arete, e.gabarit.k, e.gabarit.m, e.gabarit.q);

/** Notation de la distance demandée : « d(A,(BDE)) », « d(A,BH) », « d(AE,BD) ». */
export function notationL(e: E): string {
  const g = e.gabarit;
  if (g.famille === "pointPlan") return `d\\big(${n(e, g.point!)},(${planL(e)})\\big)`;
  if (g.famille === "pointDroite") return `d(${n(e, g.point!)},${dL(e, g.droite!)})`;
  return `d(${dL(e, g.droite!)},${dL(e, g.droite2!)})`;
}

/* ------------------------------------------------------------------------------------------------
 * Énoncé
 * ---------------------------------------------------------------------------------------------- */

function definitionExtra(e: E, nom: string, d: DefExtra): string {
  switch (d.type) {
    case "milieu":
      return `${nom} est le milieu de [${n(e, d.a)}${n(e, d.b)}]`;
    case "centreFace":
      return `${nom} est le centre de la face ${ordreFace(e, d.face)}`;
    case "centreCube":
      return `${nom} est le centre du cube`;
    case "centreTriangle":
      return `${nom} est le centre du triangle ${d.t.map((x) => n(e, x)).sort().join("")}`;
    case "fraction":
      return `${nom} est le point de [${n(e, d.a)}${n(e, d.b)}] tel que |${n(e, d.a)}${nom}| = ${d.num === 1 ? "" : `${d.num} × `}|${n(e, d.a)}${n(e, d.b)}| ⁄ ${d.den}`;
  }
}

function ordreFace(e: E, face: string[]): string {
  // Ordre du polygone après la symétrie (« ABCD », « ADHE »).
  const noms = face.map((x) => n(e, x));
  const s = e.scene;
  const c = noms.map((x) => P(s, x));
  const centre = { x: c.reduce((a, p) => a + p.x, 0) / 4, y: c.reduce((a, p) => a + p.y, 0) / 4, z: c.reduce((a, p) => a + p.z, 0) / 4 };
  // Deux sommets voisins = à distance d'une arête : on parcourt de proche en proche.
  const ordre = [[...noms].sort()[0]];
  while (ordre.length < 4) {
    const der = P(s, ordre[ordre.length - 1]);
    const suivants = noms.filter((x) => !ordre.includes(x) && Math.abs(Math.hypot(P(s, x).x - der.x, P(s, x).y - der.y, P(s, x).z - der.z) - 6) < 1e-9).sort();
    ordre.push(suivants[0]);
  }
  void centre;
  return ordre.join("");
}

export function donneesFrag(e: E): Frag[] {
  const g = e.gabarit;
  const cube = e.arete === null ? [tx("On considère un cube ABCDEFGH d'arête "), lx("a"), tx(".")] : [tx("On considère un cube ABCDEFGH d'arête "), lx(`${e.arete}\\text{ cm}`), tx(".")];
  const points = Object.entries(g.extras).map(([nom, d]) => definitionExtra(e, nom, d));
  return [...cube, tx(` Sur la figure, ${points.join(", ")}.`)];
}
export const consigneGenerale = donneesFrag;

function objetTexte(e: E): Frag[] {
  const g = e.gabarit;
  if (g.famille === "pointPlan") return [tx("du sommet "), lx(n(e, g.point!)), tx(" au plan "), lx(planL(e))];
  if (g.famille === "pointDroite") return [tx("du sommet "), lx(n(e, g.point!)), tx(" à la droite "), lx(dL(e, g.droite!))];
  return [tx("entre les droites gauches "), lx(dL(e, g.droite!)), tx(" et "), lx(dL(e, g.droite2!))];
}

export function libelle(e: E, p: PhaseDC): string {
  if (p === "distance") return "La distance";
  return e.gabarit.pied ? "Le pied de la perpendiculaire" : "La perpendiculaire commune";
}

export function consigne(e: E, p: PhaseDC): Frag[] {
  const g = e.gabarit;
  if (p === "designation") {
    if (g.famille === "pointPlan") return [tx("Désigne le pied de la perpendiculaire au plan "), lx(planL(e)), tx(" menée par "), lx(n(e, g.point!)), tx(".")];
    if (g.famille === "pointDroite") return [tx("Désigne le pied de la perpendiculaire à la droite "), lx(dL(e, g.droite!)), tx(" menée par "), lx(n(e, g.point!)), tx(".")];
    return [tx("Désigne la perpendiculaire commune aux droites "), lx(dL(e, g.droite!)), tx(" et "), lx(dL(e, g.droite2!)), tx(".")];
  }
  return [tx("Calcule la distance "), ...objetTexte(e), tx(e.arete === null ? " en fonction de a (valeur exacte)." : " (valeur exacte, en cm).")];
}

export function mode(e: E, p: PhaseDC): ModeEcran {
  if (p === "designation") {
    const nature = e.gabarit.pied ? "point" : "droite";
    return { type: "champs", champs: [{ label: nature === "point" ? "Pied" : "Perpendiculaire commune", labelLatex: nature === "point" ? "\\text{pied}=" : "p=", placeholder: `ex : ${e.exempleDesignation}`, saisie: { type: "sommets", nature, figure: e.touchable } }] };
  }
  return {
    type: "champs",
    champs: [
      {
        label: "Distance",
        labelLatex: `${notationL(e)}=`,
        ...(e.arete === null ? {} : { unite: "cm" }),
        placeholder: e.arete === null ? "ex : a√5/4 ou a*sqrt(5)/4" : "ex : 5√7/2 ou 5sqrt(7)/2",
      },
    ],
  };
}

/* ------------------------------------------------------------------------------------------------
 * Aides
 * ---------------------------------------------------------------------------------------------- */

export function aide1(e: E, p: PhaseDC): AideEcran {
  const g = e.gabarit;
  if (p === "designation") {
    if (g.famille === "pointPlan") return { texte: [tx("La distance d'un point à un plan est la longueur du segment qui joint ce point au pied de la perpendiculaire au plan. Ce segment est orthogonal à deux droites sécantes du plan.")] };
    if (g.famille === "pointDroite") return { texte: [tx("La distance d'un point à une droite est la longueur du segment qui joint ce point au pied de la perpendiculaire à la droite : le segment fait un angle droit avec la droite.")] };
    return { texte: [tx("La distance entre deux droites gauches est la longueur du segment de leur perpendiculaire commune : une droite qui coupe les deux droites et qui est perpendiculaire à chacune.")] };
  }
  return { texte: [tx("Cherche un triangle rectangle qui contient le segment cherché. Dans un cube d'arête a, une diagonale de face mesure a√2 et une diagonale du cube a√3.")] };
}

const AIDES2: Record<string, [string, string]> = {
  "A-BDE": ["Les trois sommets B, D, E sont à la même distance de A : le pied est à la même distance de B, de D et de E.", "Pythagore dans le triangle formé par A, le pied et B. Le centre d'un triangle équilatéral de côté c est à c√3 ⁄ 3 de chaque sommet."],
  "G-BDE": ["Les trois sommets B, D, E sont à la même distance de G : le pied est à la même distance de B, de D et de E.", "Pythagore dans le triangle formé par G, le pied et B. Le centre d'un triangle équilatéral de côté c est à c√3 ⁄ 3 de chaque sommet."],
  "B-ACGE": ["Le plan contient une diagonale de la face du bas et une arête verticale : cherche le segment issu de B orthogonal aux deux.", "Ce segment est une demi-diagonale d'une face carrée."],
  "E-ABGH": ["Le plan contient une arête perpendiculaire à une face qui contient E : cherche dans cette face le segment issu de E orthogonal à la diagonale du plan.", "Ce segment est une demi-diagonale d'une face carrée."],
  "A-BH": ["Le triangle formé par A et la droite est rectangle en A : le pied est celui de la hauteur issue de A.", "Dans un triangle rectangle, hauteur × hypoténuse = produit des deux côtés de l'angle droit."],
  "E-BD": ["Le triangle formé par E et les deux points de la droite est isocèle : la hauteur issue de E tombe au milieu de la base.", "Pythagore dans un triangle rectangle qui a pour côtés une arête et une demi-diagonale de face."],
  "A-BD": ["Dans un carré, les diagonales sont perpendiculaires et se coupent en leur milieu.", "C'est une demi-diagonale de face."],
  "A-CG": ["La droite est une arête, perpendiculaire à une face qui contient le sommet.", "Le segment cherché est une diagonale de face."],
  "AB-CG": ["Cherche une arête qui coupe les deux droites et qui est perpendiculaire à chacune.", "Ce segment est une arête."],
  "AE-BD": ["La perpendiculaire commune part d'un point de l'arête et coupe la diagonale en son milieu.", "C'est une demi-diagonale de face."],
  "AE-BH": ["La perpendiculaire commune joint le milieu de l'arête au centre du cube : elle est parallèle à une diagonale de face.", "Sa longueur est celle d'une demi-diagonale de face."],
  "BD-EG": ["Les deux droites sont dans deux faces parallèles : la perpendiculaire commune joint leurs centres.", "Ce segment est parallèle à une arête."],
  "AB-CH": ["La droite AB est parallèle à la face qui contient CH : cherche une arête perpendiculaire à cette face qui coupe AB et CH.", "Ce segment est une arête."],
};

export function aide2(e: E, p: PhaseDC): AideEcran | null {
  const [a, b] = AIDES2[e.gabarit.id];
  // Les noms canoniques des aides sont remplacés par les noms réels.
  const texte = renommer(e)(p === "designation" ? a : b);
  return { texte: [tx(texte)] };
}

export function messageIllisible(e: E, p: PhaseDC): string {
  if (p === "designation") return messageIllisibleDesignation(e.gabarit.pied ? "point" : "droite", e.exempleDesignation);
  return e.arete === null
    ? `Distance non reconnue : écris une expression en a, par exemple a√5/4 (ou a*sqrt(5)/4).${FIN}`
    : `Nombre non reconnu : écris une valeur exacte, par exemple 5√7/2 (ou 5sqrt(7)/2).${FIN}`;
}

/* ------------------------------------------------------------------------------------------------
 * Vérification
 * ---------------------------------------------------------------------------------------------- */

/** Lecture d'une expression en a (`null` : illisible) : valeurs en a = 1,3 et a = 2,7. */
export function lireExpressionA(texte: string): [number, number] | null {
  // « a√6 », « asqrt(6) » : produit implicite écrit, sinon l'évaluateur lirait l'identifiant « asqrt ».
  const t = nettoyer56(texte).replace(/a(?=\s*(√|sqrt|racine|rac|\())/gi, "a*");
  if (t === "") return null;
  const sansFonctions = t.replace(/sqrt|racine|rac|√/gi, "");
  if (/[b-zB-Z]/.test(sansFonctions)) return null;
  try {
    const v1 = evaluerExpressionGenerale(t.replace(/,/g, "."), 0, { a: 1.3 });
    const v2 = evaluerExpressionGenerale(t.replace(/,/g, "."), 0, { a: 2.7 });
    return Number.isFinite(v1) && Number.isFinite(v2) ? [v1, v2] : null;
  } catch {
    return null;
  }
}

const proche = (x: number, y: number) => Math.abs(x - y) <= 1e-9 * Math.max(1, Math.abs(y));

/** Valeur lue (arête numérique) ou coefficient de a (arête littérale, `null` si l'expression ne varie pas comme a). */
function lireDistance(e: E, texte: string): { valeur: number; avecA: boolean } | null {
  if (e.arete !== null) {
    const x = lireNombre56(texte);
    return x === null ? null : { valeur: x, avecA: false };
  }
  const v = lireExpressionA(texte);
  if (!v) return null;
  const lin = proche(v[0] / 1.3, v[1] / 2.7);
  return { valeur: lin ? v[0] / 1.3 : v[0], avecA: lin && /a/i.test(texte.replace(/racine|rac/gi, "")) };
}

function statutDesignation(e: E, texte: string): StatutVerification {
  const s = e.scene;
  const g = e.gabarit;
  if (g.pied) {
    const r = lireDesignation(s, "point", texte);
    if (!r) return "parse_error";
    return r[0] === n(e, g.pied) ? "correct" : "not_equivalent";
  }
  const r = lireDesignation(s, "droite", texte) as Droite | null;
  if (!r) return "parse_error";
  const attendu = g.perpendiculaire!.map((x) => n(e, x)) as Droite;
  return memeDroite(s, r, attendu) ? "correct" : "not_equivalent";
}

export function diagnostiquer(e: E, p: PhaseDC, v: string[]): StatutVerification[] {
  if (p === "designation") return [statutDesignation(e, v[0])];
  const r = lireDistance(e, v[0]);
  if (!r) return ["parse_error"];
  if (e.arete === null) return [r.avecA && proche(r.valeur, coefficientDistance(e.gabarit)) ? "correct" : "not_equivalent"];
  return [proche(r.valeur, valeurDistance(e)) ? "correct" : "not_equivalent"];
}

export function approchee(e: E, p: PhaseDC, v: string[]): string | null {
  if (p !== "distance" || e.arete === null) return null;
  const t = nettoyer56(v[0] ?? "");
  if (!/^[-+]?\d+[.,]\d+$/.test(t)) return null;
  const x = Number(t.replace(",", "."));
  const d = valeurDistance(e);
  if (!proche(x, d) && Math.abs(x - d) < 0.02 * Math.max(1, d)) return `C'est une valeur approchée : on demande la valeur exacte de la distance (avec une racine si besoin, par exemple 2√3).${FIN}`;
  return null;
}

export function piege(e: E, p: PhaseDC, v: string[]): Frag[] | null {
  if (diagnostiquer(e, p, v).every((x) => x === "correct")) return null;
  const s = e.scene;
  const g = e.gabarit;
  if (p === "designation") {
    if (g.pied) {
      const r = lireDesignation(s, "point", v[0]);
      if (!r) return null;
      const q = r[0];
      const depart = n(e, g.point!);
      if (q === depart) return [tx("C'est le point de départ : le pied est sur le plan ou sur la droite.")];
      if (g.famille === "pointPlan") {
        const pl = g.plan!.map((x) => n(e, x));
        if (!pointDansPlan(s, P(s, q), pl)) return [tx(`Le point ${q} n'est pas dans le plan ${planL(e)}.`)];
        return [tx(`Le segment [${depart}${q}] n'est pas perpendiculaire au plan ${planL(e)}.`)];
      }
      const d = g.droite!.map((x) => n(e, x)) as Droite;
      if (!pointSurDroite(s, P(s, q), d)) return [tx(`Le point ${q} n'est pas sur la droite ${dL(e, g.droite!)}.`)];
      return [tx(`Le segment [${depart}${q}] n'est pas perpendiculaire à la droite ${dL(e, g.droite!)}.`)];
    }
    const r = lireDesignation(s, "droite", v[0]) as Droite | null;
    if (!r) return null;
    const d1 = g.droite!.map((x) => n(e, x)) as Droite;
    const d2 = g.droite2!.map((x) => n(e, x)) as Droite;
    for (const d of [d1, d2]) {
      const pos = position(s, r, d);
      if (pos !== "secantes") return [tx(`La droite ${r.join("")} ne coupe pas la droite ${d.join("")} : la perpendiculaire commune coupe les deux droites.`)];
      if (!orthogonales(s, r, d)) return [tx(`La droite ${r.join("")} coupe ${d.join("")} sans lui être perpendiculaire.`)];
    }
    void perpPlan;
    return null;
  }
  const r = lireDistance(e, v[0]);
  if (!r) return null;
  if (e.arete === null && !r.avecA) return [tx("La distance dépend de l'arête : écris-la en fonction de a.")];
  const a = e.arete ?? 1;
  const d = coefficientDistance(g) * a;
  if (proche(r.valeur, d * d)) return [tx("Tu as donné le carré de la distance : prends la racine carrée.")];
  for (const [k, m, q, message] of g.leurres) if (proche(r.valeur, (a * k * Math.sqrt(m)) / q)) return [tx(message)];
  return null;
}

/* ------------------------------------------------------------------------------------------------
 * Réponses
 * ---------------------------------------------------------------------------------------------- */

export function reponseDesignation(e: E): Frag[] {
  const g = e.gabarit;
  if (g.pied) return [tx(`Le point ${n(e, g.pied)}.`)];
  return [tx(`La droite ${dL(e, g.perpendiculaire!)}.`)];
}

export function reponse(e: E, p: PhaseDC): Frag[] {
  if (p === "designation") return reponseDesignation(e);
  return [lx(`${notationL(e)}=${distanceL(e)}${e.arete === null ? "" : "\\text{ cm}"}`)];
}
export const recap = (e: E, p: PhaseDC): Frag[] => (p === "designation" ? [tx(e.gabarit.pied ? `pied ${n(e, e.gabarit.pied)}` : `droite ${dL(e, e.gabarit.perpendiculaire!)}`)] : [lx(distanceL(e))]);

export function reponseBreve(e: E): Frag[] {
  return [...reponseDesignation(e), tx(" "), lx(`${notationL(e)}=${distanceL(e)}${e.arete === null ? "" : "\\text{ cm}"}`)];
}

/** Nom réel d'un point placé en `q` (pour les tests). */
export const nomEnScene = (e: E, x: number, y: number, z: number) => nomEn(e.scene, { x, y, z });
