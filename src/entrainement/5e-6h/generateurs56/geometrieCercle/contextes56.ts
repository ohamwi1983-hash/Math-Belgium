import type { AideEcran, DefinitionEcrans, Frag, ModeEcran, OptionEcran } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { StatutVerification } from "../../../5e-4h/moteur/statutVerification";
import type { EtapeCorrection } from "../../../export/genererFeuilleExercices";
import { calcul, ligne, piege, resultat, utilise } from "../../../export/corrigeTableau";
import { nbL, nbT } from "../../../5e-4h/ui5e/nombresTrigo";
import { adaptateurEcrans56 } from "../../commun56/adaptateurEcrans56";
import { choisir56, lireT56, statutT56, tolArrondi } from "../communTrigo56";

/**
 * 56gen32, contextes AJOUTÉS EN FIN de catalogue (manuel 5e (6h), exercices 12 et 14) :
 * - « terrainJeu » : zone de jeux en secteur circulaire (fig. 47). Triangle OPM rectangle en P, de hauteur
 *   [PH] : |PH|² = |OH|·|HM| ; rayon |OP| (Pythagore) ; angle du secteur 180° − 2·arctan(|PH|/|OH|) ; aire ;
 *   verdict « la zone atteint-elle la superficie minimale ? » tiré à parts égales AVANT les nombres ;
 * - « fragmentPlat » : corde c et flèche f d'un fragment d'assiette (fig. 48) : rayon R = (c²/4 + f²)/(2f),
 *   angle au centre 2·arcsin(c/(2R)), arc, périmètre = c + arc.
 * Réponses au centième (un centième ou 0,2 % de tolérance : les valeurs intermédiaires peuvent être arrondies).
 */

export type PhaseContexte56 = "hauteur" | "rayon" | "angle" | "aire" | "verdict" | "rayonPlat" | "anglePlat" | "arc" | "perimetre";

export interface ExerciceContexte56 {
  famille56: "terrainJeu" | "fragmentPlat";
  /** Terrain : |OH| et |HM| (m). Plat : corde c et flèche f (cm). */
  a: number;
  b: number;
  /** Terrain : superficie minimale (ares, une décimale) et verdict. */
  ares: number;
  convient: boolean;
  ordre: number[];
}

export const CATALOGUE_CONTEXTES56 = [
  { id: "terrainJeu", label: "Terrain de jeu en secteur : la zone convient-elle ?" },
  { id: "fragmentPlat", label: "Fragment de plat : rayon, arc et périmètre" },
];

export function estContexte56(x: unknown): x is ExerciceContexte56 {
  const f = !!x && (x as ExerciceContexte56).famille56;
  return f === "terrainJeu" || f === "fragmentPlat";
}

const TERRAINS: [number, number][] = [[8, 4.5], [8, 2], [9, 4], [12, 3], [16, 9], [10, 6.4], [6, 13.5], [12, 6.75], [5, 7.2], [4, 9], [18, 8], [10, 2.5], [6, 6]];
const PLATS: [number, number][] = [[24, 4], [16, 4], [30, 5], [12, 2], [48, 8], [32, 8], [18, 3], [40, 10], [24, 6], [10, 1], [14, 1], [20, 4], [36, 6], [28, 7]];

const hauteurT = (e: ExerciceContexte56) => Math.sqrt(e.a * e.b);
const rayonT = (e: ExerciceContexte56) => Math.sqrt(e.a * e.a + e.a * e.b);
const angleT = (e: ExerciceContexte56) => 180 - (2 * Math.atan(hauteurT(e) / e.a) * 180) / Math.PI;
const aireT = (e: ExerciceContexte56) => (angleT(e) / 360) * Math.PI * rayonT(e) ** 2;
const rayonP = (e: ExerciceContexte56) => (e.a * e.a / 4 + e.b * e.b) / (2 * e.b);
const angleP = (e: ExerciceContexte56) => (2 * Math.asin(e.a / (2 * rayonP(e))) * 180) / Math.PI;
const arcP = (e: ExerciceContexte56) => rayonP(e) * 2 * Math.asin(e.a / (2 * rayonP(e)));
const perimP = (e: ExerciceContexte56) => e.a + arcP(e);

export function genererTerrainJeu(): ExerciceContexte56 {
  const convient = Math.random() < 0.5;
  for (;;) {
    const [a, b] = choisir56(TERRAINS);
    const e: ExerciceContexte56 = { famille56: "terrainJeu", a, b, ares: 0, convient, ordre: Math.random() < 0.5 ? [0, 1] : [1, 0] };
    const A = aireT(e);
    const facteur = convient ? 0.7 + Math.random() * 0.22 : 1.08 + Math.random() * 0.4;
    const ares = Math.round((A * facteur) / 10) / 10;
    if (ares <= 0) continue;
    const ecart = Math.abs(ares * 100 - A) / A;
    if (ecart < 0.05 || (ares * 100 < A) !== convient) continue;
    return { ...e, ares };
  }
}

export function genererFragmentPlat(): ExerciceContexte56 {
  const [a, b] = choisir56(PLATS);
  return { famille56: "fragmentPlat", a, b, ares: 0, convient: false, ordre: [0, 1] };
}

const t = tx;
const l = lx;
const c2 = (x: number) => nbL(x, 2, true);
const nL = (x: number) => nbL(x, 2);
const nT = (x: number) => nbT(x, 2);
const F2 = (x: number) => (Math.round(x * 100) / 100).toString();
const POLICE = 'font-family="Georgia, \'Times New Roman\', serif"';

function figureTerrain(e: ExerciceContexte56): string {
  const W = 330;
  const H = 190;
  const k = 150 / (e.a + e.b);
  const ox = W / 2;
  const oy = 160;
  const h = hauteurT(e) * k;
  const R = rayonT(e) * k;
  const px = ox - e.a * k;
  const qx = ox + e.a * k;
  const mx = ox - (e.a + e.b) * k;
  const nx = ox + (e.a + e.b) * k;
  const yP = oy - h;
  const angP = Math.atan2(h, -e.a * k);
  const angQ = Math.atan2(h, e.a * k);
  const p: string[] = [`<rect x="0" y="0" width="${W}" height="${H}" fill="#ffffff"/>`];
  p.push(`<path d="M ${ox} ${oy} L ${F2(px)} ${F2(yP)} A ${F2(R)} ${F2(R)} 0 0 1 ${F2(qx)} ${F2(yP)} Z" fill="#d9d9d9" stroke="#222" stroke-width="1.3"/>`);
  p.push(`<line x1="${F2(mx)}" y1="${oy}" x2="${F2(nx)}" y2="${oy}" stroke="#222" stroke-width="1.2"/>`);
  p.push(`<line x1="${F2(mx)}" y1="${oy}" x2="${F2(px)}" y2="${F2(yP)}" stroke="#222" stroke-width="1.2"/>`);
  p.push(`<line x1="${F2(nx)}" y1="${oy}" x2="${F2(qx)}" y2="${F2(yP)}" stroke="#222" stroke-width="1.2"/>`);
  for (const x of [px, qx]) p.push(`<line x1="${F2(x)}" y1="${oy}" x2="${F2(x)}" y2="${F2(yP)}" stroke="#222" stroke-width="0.9" stroke-dasharray="4 3"/>`);
  const s = 7;
  p.push(`<path d="M ${F2(px + s)} ${oy} L ${F2(px + s)} ${oy - s} L ${F2(px)} ${oy - s}" fill="none" stroke="#222" stroke-width="0.9"/>`);
  // Angle droit en P (entre PM et PO).
  const u1 = [mx - px, oy - yP];
  const u2 = [ox - px, oy - yP];
  const n1 = Math.hypot(u1[0], u1[1]);
  const n2 = Math.hypot(u2[0], u2[1]);
  const a1 = [px + (s * u1[0]) / n1, yP + (s * u1[1]) / n1];
  const a2 = [px + (s * u2[0]) / n2, yP + (s * u2[1]) / n2];
  p.push(`<path d="M ${F2(a1[0])} ${F2(a1[1])} L ${F2(a1[0] + a2[0] - px)} ${F2(a1[1] + a2[1] - yP)} L ${F2(a2[0])} ${F2(a2[1])}" fill="none" stroke="#222" stroke-width="0.9"/>`);
  const lab = (txt: string, x: number, y: number, ancre = "middle") => p.push(`<text x="${F2(x)}" y="${F2(y)}" font-size="13" ${POLICE} fill="#222" text-anchor="${ancre}">${txt}</text>`);
  lab("O", ox, oy + 16);
  lab("H", px, oy + 16);
  lab("M", mx, oy + 16);
  lab("P", px - 8, yP - 4, "end");
  lab("P′", qx + 8, yP - 4, "start");
  lab(`${nT(e.a).replace(".", ",")} m`, (px + ox) / 2, oy - 6);
  lab(`${nT(e.b)} m`, (mx + px) / 2, oy - 6);
  void angP;
  void angQ;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Zone de jeux en forme de secteur circulaire">${p.join("")}</svg>`;
}

function figurePlat(e: ExerciceContexte56): string {
  const W = 300;
  const H = 130;
  const k = 220 / e.a;
  const f = Math.max(e.b * k, 14);
  const R = (110 * 110 + f * f) / (2 * f);
  const y0 = 95;
  const xa = 40;
  const xb = 260;
  const p: string[] = [`<rect x="0" y="0" width="${W}" height="${H}" fill="#ffffff"/>`];
  p.push(`<path d="M ${xa} ${y0} A ${F2(R)} ${F2(R)} 0 0 1 ${xb} ${y0} Z" fill="#d9d9d9" stroke="#222" stroke-width="1.3"/>`);
  p.push(`<line x1="150" y1="${y0}" x2="150" y2="${F2(y0 - f)}" stroke="#222" stroke-width="1" stroke-dasharray="4 3"/>`);
  p.push(`<line x1="${xa}" y1="${y0 + 16}" x2="${xb}" y2="${y0 + 16}" stroke="#222" stroke-width="0.9"/>`);
  p.push(`<text x="150" y="${y0 + 30}" font-size="13" ${POLICE} fill="#222" text-anchor="middle">${e.a} cm</text>`);
  p.push(`<text x="158" y="${F2(y0 - f / 2 + 4)}" font-size="13" ${POLICE} fill="#222">${e.b} cm</text>`);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Fragment de plat : corde et flèche">${p.join("")}</svg>`;
}

const estTerrain = (e: ExerciceContexte56) => e.famille56 === "terrainJeu";

function consigneGenerale(e: ExerciceContexte56): Frag[] {
  if (estTerrain(e))
    return [
      t("Une zone de jeux a la forme d'un secteur circulaire de centre O (zone grisée). Le triangle OPM est rectangle en P et [PH] est sa hauteur, avec "),
      l(`|OH|=${nL(e.a)}`),
      t(" m et "),
      l(`|HM|=${nL(e.b)}`),
      t(` m. La figure est symétrique. La zone doit mesurer au moins ${nT(e.ares)} ares (1 are = 100 m²).`),
    ];
  return [t(`Un artisan retrouve un fragment de plat circulaire dont le bord cassé est droit. Ce bord (une corde) mesure ${e.a} cm et la plus grande hauteur du fragment (la flèche) mesure ${e.b} cm.`)];
}

const OPTIONS_V: Frag[][] = [[t("Oui, la zone est assez grande.")], [t("Non, la zone est trop petite.")]];
const optionsV = (e: ExerciceContexte56): OptionEcran[] => e.ordre.map((i) => ({ id: `o${i}`, fragments: OPTIONS_V[i] }));
const bonne = (e: ExerciceContexte56) => (e.convient ? "o0" : "o1");

function consigne(e: ExerciceContexte56, p: PhaseContexte56): Frag[] {
  switch (p) {
    case "hauteur":
      return [t("Calcule "), l("|PH|"), t(", au centième.")];
    case "rayon":
      return [t("Calcule le rayon "), l("|OP|"), t(" du secteur, au centième.")];
    case "angle":
      return [t("Calcule l'angle au centre "), l("\\widehat{POP'}"), t(" du secteur, en degrés, au centième.")];
    case "aire":
      return [t("Calcule l'aire de la zone de jeux, en m², au centième.")];
    case "verdict":
      return [t(`La zone atteint-elle les ${nT(e.ares)} ares demandés ?`)];
    case "rayonPlat":
      return [t("Calcule le rayon R du plat, au centième.")];
    case "anglePlat":
      return [t("Calcule l'angle au centre qui intercepte le bord cassé, en degrés, au centième.")];
    case "arc":
      return [t("Calcule la longueur de l'arc du fragment, au centième.")];
    case "perimetre":
      return [t("Calcule le périmètre du fragment, au centième.")];
  }
}

const CHAMPS: Record<Exclude<PhaseContexte56, "verdict">, { label: string; labelLatex: string; unite: string; placeholder: string }> = {
  hauteur: { label: "|PH|", labelLatex: "|PH|\\approx", unite: "m", placeholder: "ex. : 7,5" },
  rayon: { label: "|OP|", labelLatex: "|OP|\\approx", unite: "m", placeholder: "ex. : 12,5" },
  angle: { label: "angle POP'", labelLatex: "\\widehat{POP'}\\approx", unite: "°", placeholder: "ex. : 95,4" },
  aire: { label: "aire", labelLatex: "\\mathcal{A}\\approx", unite: "m²", placeholder: "ex. : 120,5" },
  rayonPlat: { label: "R", labelLatex: "R\\approx", unite: "cm", placeholder: "ex. : 17,25" },
  anglePlat: { label: "angle au centre", labelLatex: "\\theta\\approx", unite: "°", placeholder: "ex. : 64,2" },
  arc: { label: "arc", labelLatex: "s\\approx", unite: "cm", placeholder: "ex. : 30,1" },
  perimetre: { label: "périmètre", labelLatex: "P\\approx", unite: "cm", placeholder: "ex. : 52,3" },
};

function mode(e: ExerciceContexte56, p: PhaseContexte56): ModeEcran {
  if (p === "verdict") return { type: "choix", options: optionsV(e) };
  return { type: "champs", champs: [CHAMPS[p]] };
}

function valeur(e: ExerciceContexte56, p: PhaseContexte56): number {
  switch (p) {
    case "hauteur":
      return hauteurT(e);
    case "rayon":
      return rayonT(e);
    case "angle":
      return angleT(e);
    case "aire":
      return aireT(e);
    case "rayonPlat":
      return rayonP(e);
    case "anglePlat":
      return angleP(e);
    case "arc":
      return arcP(e);
    case "perimetre":
      return perimP(e);
    default:
      return NaN;
  }
}

function diagnostiquer(e: ExerciceContexte56, p: PhaseContexte56, v: string[]): StatutVerification[] {
  if (p === "verdict") return [v[0] === bonne(e) ? "correct" : "not_equivalent"];
  const x = valeur(e, p);
  return [statutT56(v[0], x, tolArrondi(x, 2))];
}

function piegeContexte(e: ExerciceContexte56, p: PhaseContexte56, v: string[]): Frag[] | null {
  if (p === "verdict") return [t(`L'aire vaut environ ${nT(aireT(e))} m², soit ${nbT(aireT(e) / 100, 2)} ares, à comparer à ${nT(e.ares)} ares.`)];
  const x = lireT56(v[0]);
  if (x === null) return null;
  const pres = (y: number) => Math.abs(x - y) <= tolArrondi(y, 2);
  if (p === "hauteur" && pres(e.a * e.b)) return [t("C'est le carré de la hauteur : "), l("|PH|^2=|OH|\\cdot|HM|"), t(". Prends la racine carrée.")];
  if (p === "angle" && pres((2 * Math.atan(hauteurT(e) / e.a) * 180) / Math.PI)) return [t("Cet angle est celui des deux triangles réunis. L'angle du secteur est ce qui reste de l'angle plat en O.")];
  if (p === "aire" && pres(0.5 * rayonT(e) ** 2 * angleT(e))) return [t("La formule "), l("\\dfrac{1}{2}r^2\\theta"), t(" demande un angle en radians. En degrés, prends la fraction "), l("\\dfrac{\\theta}{360^\\circ}"), t(" du disque.")];
  if (p === "aire" && pres(aireT(e) / 100)) return [t("L'aire est demandée en m², pas en ares.")];
  if (p === "rayonPlat" && pres(e.a / 2)) return [t("La demi-corde n'est pas le rayon : le centre du plat est plus loin. Utilise Pythagore avec "), l("R-f"), t(".")];
  if (p === "perimetre" && pres(arcP(e))) return [t("Le périmètre du fragment comprend aussi le bord droit (la corde).")];
  if (p === "arc" && pres(rayonP(e) * angleP(e))) return [t("Dans "), l("s=R\\theta"), t(", l'angle doit être en radians.")];
  return null;
}

function reponseAttendue(e: ExerciceContexte56, p: PhaseContexte56): Frag[] {
  if (p === "verdict") return OPTIONS_V[e.convient ? 0 : 1];
  const c = CHAMPS[p];
  const x = valeur(e, p);
  const exact = Math.abs(x - Math.round(x * 100) / 100) < 1e-9;
  const deg = c.unite === "°";
  return [l(`${c.labelLatex.replace("\\approx", exact ? "=" : "\\approx")} ${exact ? nL(x) : c2(x)}${deg ? "^\\circ" : ""}`), ...(deg ? [] : [t(` ${c.unite}`)])];
}

function aide1(_e: ExerciceContexte56, p: PhaseContexte56): AideEcran {
  switch (p) {
    case "hauteur":
      return { texte: [t("Dans un triangle rectangle, la hauteur issue de l'angle droit vérifie (relation vue en 4e) :")], latex: "|PH|^2=|OH|\\cdot|HM|" };
    case "rayon":
      return { texte: [t("Le triangle OHP est rectangle en H : utilise Pythagore.")], latex: "|OP|^2=|OH|^2+|PH|^2" };
    case "angle":
      return { texte: [t("Calcule l'angle "), l("\\widehat{HOP}"), t(" dans le triangle rectangle OHP ; les angles en O forment un angle plat.")], latex: "\\widehat{POP'}=180^\\circ-2\\,\\widehat{HOP}" };
    case "aire":
      return { texte: [t("L'angle est en degrés : le secteur est la fraction "), l("\\dfrac{\\theta}{360^\\circ}"), t(" du disque.")], latex: "\\mathcal{A}=\\dfrac{\\theta}{360^\\circ}\\cdot\\pi r^2" };
    case "verdict":
      return { texte: [t("Convertis l'aire en ares (1 are = 100 m²) et compare.")] };
    case "rayonPlat":
      return { texte: [t("Le rayon qui passe par le milieu de la corde lui est perpendiculaire. Le triangle formé avec une demi-corde est rectangle :")], latex: "R^2=\\left(\\dfrac{c}{2}\\right)^2+(R-f)^2" };
    case "anglePlat":
      return { texte: [t("Dans ce triangle rectangle, la demi-corde est opposée à la moitié de l'angle au centre.")], latex: "\\sin\\dfrac{\\theta}{2}=\\dfrac{c/2}{R}" };
    case "arc":
      return { texte: [t("Longueur d'un arc d'angle θ (en degrés) :")], latex: "s=\\dfrac{\\theta}{360^\\circ}\\cdot 2\\pi R" };
    case "perimetre":
      return { texte: [t("Le bord du fragment = l'arc + la corde.")] };
  }
}

function aide2(e: ExerciceContexte56, p: PhaseContexte56): AideEcran | null {
  switch (p) {
    case "hauteur":
      return { texte: [t("Ici :")], latex: `|PH|^2=${nL(e.a)}\\cdot ${nL(e.b)}=${nL(e.a * e.b)}` };
    case "rayon":
      return { texte: [t("Ici :")], latex: `|OP|^2=${nL(e.a)}^2+${c2(hauteurT(e))}^2` };
    case "angle":
      return { texte: [t("Ici :")], latex: `\\tan\\widehat{HOP}=\\dfrac{${c2(hauteurT(e))}}{${nL(e.a)}}` };
    case "aire":
      return { texte: [t("Ici :")], latex: `\\mathcal{A}=\\dfrac{${c2(angleT(e))}}{360}\\cdot\\pi\\cdot ${c2(rayonT(e))}^2` };
    case "verdict":
      return null;
    case "rayonPlat":
      return { texte: [t("Développe "), l("(R-f)^2"), t(" : les "), l("R^2"), t(" s'éliminent.")], latex: `R^2=${e.a / 2}^2+(R-${e.b})^2` };
    case "anglePlat":
      return { texte: [t("Ici :")], latex: `\\sin\\dfrac{\\theta}{2}=\\dfrac{${e.a / 2}}{${nL(rayonP(e))}}` };
    case "arc":
      return { texte: [t("Ici :")], latex: `s=\\dfrac{${c2(angleP(e))}}{360}\\cdot 2\\pi\\cdot ${nL(rayonP(e))}` };
    case "perimetre":
      return { texte: [t("Ici :")], latex: `P=${e.a}+${c2(arcP(e))}` };
  }
}

function correction(e: ExerciceContexte56): EtapeCorrection[] {
  if (estTerrain(e)) {
    const h = hauteurT(e);
    return [
      utilise("a", [t("Hauteur issue de l'angle droit : "), l("|PH|^2=|OH|\\cdot|HM|"), t(".")]),
      calcul("a", [ligne(`|PH|^2=${nL(e.a)}\\cdot ${nL(e.b)}=${nL(e.a * e.b)}`), ligne(`|PH|${Number.isInteger(h * 100) ? "=" : "\\approx"} ${c2(h)}`)]),
      calcul("b", [ligne(`|OP|^2=${nL(e.a)}^2+${c2(h)}^2=${c2(e.a * e.a + e.a * e.b)}`), ligne(`|OP|\\approx ${c2(rayonT(e))}`)], [t("Pythagore dans OHP :")]),
      calcul("c", [ligne(`\\tan\\widehat{HOP}=\\dfrac{${c2(h)}}{${nL(e.a)}}`), ligne(`\\widehat{HOP}\\approx ${c2((Math.atan(h / e.a) * 180) / Math.PI)}^\\circ`), ligne(`\\widehat{POP'}=180^\\circ-2\\,\\widehat{HOP}\\approx ${c2(angleT(e))}^\\circ`)]),
      calcul("d", [ligne(`\\mathcal{A}=\\dfrac{${c2(angleT(e))}}{360}\\cdot\\pi\\cdot ${c2(rayonT(e))}^2\\approx ${c2(aireT(e))}`)], [t("Fraction du disque :")]),
      resultat("e", [t(`${c2(aireT(e)).replace("{,}", ",")} m² ≈ ${nbT(aireT(e) / 100, 2)} ares, `), t(e.convient ? `plus que ${nT(e.ares)} ares : la zone convient.` : `moins que ${nT(e.ares)} ares : la zone ne convient pas.`)]),
      piege("d", [t("Utiliser "), l("\\dfrac{1}{2}r^2\\theta"), t(" avec un angle en degrés.")]),
    ];
  }
  const R = rayonP(e);
  return [
    utilise("a", [t("Pythagore dans le triangle formé par le centre, le milieu de la corde et une extrémité :"), l("R^2=\\left(\\dfrac{c}{2}\\right)^2+(R-f)^2")]),
    calcul("a", [ligne(`R^2=${e.a / 2}^2+(R-${e.b})^2`), ligne(`0=${(e.a / 2) ** 2}-${2 * e.b}R+${e.b * e.b}`), ligne(`R=\\dfrac{${(e.a / 2) ** 2 + e.b * e.b}}{${2 * e.b}}=${nL(R)}`)]),
    calcul("b", [ligne(`\\sin\\dfrac{\\theta}{2}=\\dfrac{${e.a / 2}}{${nL(R)}}`), ligne(`\\theta\\approx ${c2(angleP(e))}^\\circ`)]),
    calcul("c", [ligne(`s=\\dfrac{${c2(angleP(e))}}{360}\\cdot 2\\pi\\cdot ${nL(R)}\\approx ${c2(arcP(e))}`)]),
    calcul("d", [ligne(`P=${e.a}+${c2(arcP(e))}\\approx ${c2(perimP(e))}`)]),
    resultat("d", [t("Le périmètre du fragment vaut environ "), l(c2(perimP(e))), t(" cm.")]),
    piege("a", [t("Prendre la demi-corde pour le rayon.")]),
  ];
}

export const DEFINITION_CONTEXTES56: DefinitionEcrans<ExerciceContexte56, PhaseContexte56> = {
  phases: (e) => (estTerrain(e) ? ["hauteur", "rayon", "angle", "aire", "verdict"] : ["rayonPlat", "anglePlat", "arc", "perimetre"]),
  estChoix: (_e, p) => p === "verdict",
  mode,
  libelle: (_e, p) => ({ hauteur: "Hauteur |PH|", rayon: "Rayon |OP|", angle: "Angle du secteur", aire: "Aire de la zone", verdict: "La zone convient-elle ?", rayonPlat: "Rayon du plat", anglePlat: "Angle au centre", arc: "Longueur de l'arc", perimetre: "Périmètre du fragment" })[p],
  consigneGenerale,
  figure: (e) => (estTerrain(e) ? figureTerrain(e) : figurePlat(e)),
  consigne,
  aide1,
  aide2,
  diagnostiquer,
  piege: piegeContexte,
  messageIllisible: () => "Écris un nombre (virgule ou point décimal), sans autre texte que l'unité. Cette saisie ne compte pas comme une tentative.",
  reponseAttendue,
  recap: (e, p) => reponseAttendue(e, p),
  piegeChoixRevele: true,
  bonneOption: bonne,
  correction,
};

const reponseBreve = (e: ExerciceContexte56): Frag[] =>
  estTerrain(e)
    ? [...reponseAttendue(e, "hauteur"), t(" ; "), ...reponseAttendue(e, "rayon"), t(" ; "), ...reponseAttendue(e, "angle"), t(" ; "), ...reponseAttendue(e, "aire"), t(e.convient ? " : la zone convient." : " : la zone ne convient pas.")]
    : [...reponseAttendue(e, "rayonPlat"), t(" ; "), ...reponseAttendue(e, "anglePlat"), t(" ; "), ...reponseAttendue(e, "arc"), t(" ; "), ...reponseAttendue(e, "perimetre")];

export const adaptateurContextes56 = adaptateurEcrans56<ExerciceContexte56, PhaseContexte56>({
  def: DEFINITION_CONTEXTES56,
  titreDocument: "Problèmes de géométrie du cercle — Évaluation",
  nomFichierBase: "geometrie-cercle-contextes",
  catalogue: CATALOGUE_CONTEXTES56,
  genererLibre: () => (Math.random() < 0.5 ? genererTerrainJeu() : genererFragmentPlat()),
  genererVariante: (id) => (id === "fragmentPlat" ? genererFragmentPlat() : genererTerrainJeu()),
  figurePapier: (e) => (estTerrain(e) ? figureTerrain(e) : figurePlat(e)),
  consignePapier: (e) => (estTerrain(e) ? [t("Cette zone de jeux convient-elle ? Justifie par un calcul.")] : [t("Calcule le périmètre de ce fragment, au centième.")]),
  reponseBreve,
  critere: (e, p) =>
    p === "verdict" ? { points: 0.5, critere: [t("Conclusion comparée en ares")] } : { points: estTerrain(e) ? (p === "aire" ? 1 : 0.75) : 1, critere: reponseAttendue(e, p) },
  erreursFrequentes: (e) =>
    estTerrain(e)
      ? [
          { description: [t("Angle des deux triangles pris pour l'angle du secteur")], cout: "0 pt sur l'angle, suite notée sans double pénalité" },
          { description: [t("Formule en radians avec un angle en degrés")], cout: "0 pt sur l'aire" },
        ]
      : [
          { description: [t("Demi-corde prise pour le rayon")], cout: "0 pt sur le rayon, suite notée sans double pénalité" },
          { description: [t("Périmètre sans la corde")], cout: "0 pt sur le périmètre" },
        ],
  reponsesAcceptees: () => [[t("Résultats à un centième près ; angle en radians accepté s'il est utilisé avec la bonne formule")]],
  criteres: (e) => ({ methode: 2, piege: 0, nombres: 1, ...(estTerrain(e) ? {} : {}) }),
  profil: (e) => ({ casParticulier: null, forme: e.famille56, calcul: "calculatrice" }),
  calculatriceIndispensable: true,
});
