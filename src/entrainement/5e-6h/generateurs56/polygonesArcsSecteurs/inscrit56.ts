import type { AideEcran, DefinitionEcrans, Frag, ModeEcran } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { StatutVerification } from "../../../5e-4h/moteur/statutVerification";
import type { EtapeCorrection } from "../../../export/genererFeuilleExercices";
import { calcul, ligne, piege, resultat, utilise } from "../../../export/corrigeTableau";
import { nbL } from "../../../5e-4h/ui5e/nombresTrigo";
import { adaptateurEcrans56 } from "../../commun56/adaptateurEcrans56";
import { pgcd } from "../../commun56/lecture56";
import { choisir56, estDecimaleSeule, lireT56, statutT56, tolDirect } from "../communTrigo56";

/**
 * 56gen31, variante AJOUTÉE EN FIN de catalogue « Polygone inscrit et figure composée » (manuel 5e (6h),
 * exercice 5 : octogone régulier de rayon 2, décagone de rayon 1 ; arcs couvrant k côtés ; secteur AOB).
 * Polygone régulier à 8, 10 ou 12 côtés inscrit dans un cercle de centre O. Écrans : angle au centre AOB en
 * radians (exact), longueur d'un arc couvrant k côtés, aire du triangle AOB (½r² sin θ), aire de la partie
 * du disque hors du polygone (πr² − n · aire de AOB) — au centième.
 */

export type PhaseInscrit = "angle" | "arc" | "triangle" | "reste";

export interface ExerciceInscrit {
  famille56: "inscrit";
  n: number;
  r: number;
  /** Arc du sommet d'indice `depart` au sommet d'indice `depart + k` (petit arc). */
  depart: number;
  k: number;
}

export const CATALOGUE_INSCRIT = [{ id: "inscrit", label: "Polygone inscrit (8, 10, 12 côtés) et figure composée" }];

export function estInscrit(x: unknown): x is ExerciceInscrit {
  return !!x && (x as ExerciceInscrit).famille56 === "inscrit";
}

export function genererInscrit(): ExerciceInscrit {
  const n = choisir56([8, 10, 12]);
  const r = n === 8 && Math.random() < 0.3 ? 2 : n === 10 && Math.random() < 0.3 ? 1 : choisir56([1, 2, 3, 4, 5, 6]);
  const k = 2 + Math.floor(Math.random() * (n / 2 - 2));
  return { famille56: "inscrit", n, r, depart: Math.floor(Math.random() * n), k };
}

const t = tx;
const l = lx;
const LETTRES = "ABCDEFGHIJKL";
const NOMS: Record<number, string> = { 8: "octogone", 10: "décagone", 12: "dodécagone" };
const c2 = (x: number) => nbL(x, 2, true);
const nomArc = (e: ExerciceInscrit) => `${LETTRES[e.depart]}${LETTRES[(e.depart + e.k) % e.n]}`;
const theta = (e: ExerciceInscrit) => (2 * Math.PI) / e.n;
const arc = (e: ExerciceInscrit) => e.k * e.r * theta(e);
const triangle = (e: ExerciceInscrit) => 0.5 * e.r * e.r * Math.sin(theta(e));
const reste = (e: ExerciceInscrit) => Math.PI * e.r * e.r - e.n * triangle(e);
function thetaL(e: ExerciceInscrit): string {
  const g = pgcd(2, e.n);
  return `\\dfrac{${2 / g === 1 ? "" : 2 / g}\\pi}{${e.n / g}}`;
}

export function figureInscrit(e: ExerciceInscrit): string {
  const W = 260;
  const C = 130;
  const R = 95;
  const f2 = (x: number) => (Math.round(x * 100) / 100).toString();
  const police = 'font-family="Georgia, \'Times New Roman\', serif"';
  // A en bas à gauche, sommets dans le sens inverse des aiguilles d'une montre.
  const ang = (j: number) => -Math.PI / 2 - Math.PI / e.n + (2 * Math.PI * j) / e.n;
  const P = (j: number, rr = R) => [C + rr * Math.cos(ang(j)), C - rr * Math.sin(ang(j))] as const;
  const p: string[] = [`<rect x="0" y="0" width="${W}" height="${W}" fill="#ffffff"/>`];
  p.push(`<circle cx="${C}" cy="${C}" r="${R}" fill="none" stroke="#888" stroke-width="1.2"/>`);
  p.push(`<polygon points="${Array.from({ length: e.n }, (_, j) => P(j).map(f2).join(",")).join(" ")}" fill="none" stroke="#222" stroke-width="1.4"/>`);
  const [ax, ay] = P(0);
  const [bx, by] = P(1);
  p.push(`<line x1="${C}" y1="${C}" x2="${f2(ax)}" y2="${f2(ay)}" stroke="#1a7f37" stroke-width="1.6"/>`);
  p.push(`<line x1="${C}" y1="${C}" x2="${f2(bx)}" y2="${f2(by)}" stroke="#1a7f37" stroke-width="1.6"/>`);
  p.push(`<circle cx="${C}" cy="${C}" r="2.3" fill="#222"/>`);
  p.push(`<text x="${C + 6}" y="${C - 6}" font-size="13" ${police} fill="#222">O</text>`);
  for (let j = 0; j < e.n; j++) {
    const [x, y] = P(j);
    const [lx2, ly2] = P(j, R + 13);
    p.push(`<circle cx="${f2(x)}" cy="${f2(y)}" r="2.2" fill="#222"/>`);
    p.push(`<text x="${f2(lx2)}" y="${f2(ly2 + 4)}" font-size="13" ${police} fill="#222" text-anchor="middle">${LETTRES[j]}</text>`);
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${W}" viewBox="0 0 ${W} ${W}" role="img" aria-label="${NOMS[e.n]} régulier inscrit dans un cercle de centre O">${p.join("")}</svg>`;
}

function consigneGenerale(e: ExerciceInscrit): Frag[] {
  return [t(`Un ${NOMS[e.n]} régulier ${LETTRES.slice(0, e.n).split("").join("")} (${e.n} côtés) est inscrit dans un cercle de centre O et de rayon ${e.r} cm.`)];
}

function consigne(e: ExerciceInscrit, p: PhaseInscrit): Frag[] {
  if (p === "angle") return [t("Donne la mesure exacte de l'angle au centre "), l("\\widehat{AOB}"), t(", en radians.")];
  if (p === "arc") return [t(`Calcule la longueur du petit arc ${nomArc(e)}, au centième.`)];
  if (p === "triangle") return [t("Calcule l'aire du triangle AOB, au centième.")];
  return [t("Calcule l'aire de la partie du disque située hors du polygone, au centième.")];
}

function mode(_e: ExerciceInscrit, p: PhaseInscrit): ModeEcran {
  if (p === "angle") return { type: "champs", champs: [{ label: "angle AOB", labelLatex: "\\widehat{AOB}=", unite: "rad", placeholder: "ex : 2π/7 ou 2pi/7" }] };
  if (p === "arc") return { type: "champs", champs: [{ label: "longueur de l'arc", labelLatex: "s\\approx", unite: "cm", placeholder: "ex : 3,14" }] };
  if (p === "triangle") return { type: "champs", champs: [{ label: "aire du triangle AOB", labelLatex: "\\mathcal{A}_{AOB}\\approx", unite: "cm²", placeholder: "ex : 1,41" }] };
  return { type: "champs", champs: [{ label: "aire hors du polygone", labelLatex: "\\mathcal{A}\\approx", unite: "cm²", placeholder: "ex : 1,25" }] };
}

const valeur = (e: ExerciceInscrit, p: PhaseInscrit) => (p === "angle" ? theta(e) : p === "arc" ? arc(e) : p === "triangle" ? triangle(e) : reste(e));

function diagnostiquer(e: ExerciceInscrit, p: PhaseInscrit, v: string[]): StatutVerification[] {
  if (p === "angle") return [statutT56(v[0], theta(e))];
  const x = valeur(e, p);
  // L'aire hors du polygone peut venir de l'aire du triangle arrondie, multipliée par n.
  return [statutT56(v[0], x, p === "reste" ? tolDirect(2) + e.n * 0.005 : tolDirect(2))];
}

function approchee(e: ExerciceInscrit, p: PhaseInscrit, v: string[]): string | null {
  if (p !== "angle" || !estDecimaleSeule(v[0])) return null;
  const x = lireT56(v[0]);
  return x !== null && Math.abs(x - theta(e)) < 0.01 ? "C'est une valeur approchée : la valeur exacte est demandée (une fraction de π). Cette saisie ne compte pas comme une tentative." : null;
}

function piegeInscrit(e: ExerciceInscrit, p: PhaseInscrit, v: string[]): Frag[] | null {
  const x = lireT56(v[0]);
  if (x === null) return null;
  const pres = (y: number) => Math.abs(x - y) <= tolDirect(2);
  if (p === "angle" && Math.abs(x - 360 / e.n) < 1e-9) return [t("C'est la mesure en degrés. En radians, un tour vaut "), l("2\\pi"), t(".")];
  if (p === "arc" && pres(e.r * theta(e))) return [t(`Cet arc couvre ${e.k} côtés : multiplie par ${e.k}.`)];
  if (p === "arc" && pres(2 * e.r * Math.sin((e.k * theta(e)) / 2))) return [t("Ça, c'est la longueur de la corde (en ligne droite). L'arc suit le cercle : "), l("s=r\\theta"), t(".")];
  if (p === "triangle" && pres(0.5 * e.r * e.r * theta(e))) return [t("Ça, c'est l'aire du secteur AOB. Le triangle est un peu plus petit : "), l("\\dfrac{1}{2}r^2\\sin\\theta"), t(".")];
  if (p === "triangle" && pres(0.5 * e.r * e.r * Math.sin((360 / e.n) * 1))) return [t("Ta calculatrice est en mode Radian avec un angle en degrés (ou l'inverse).")];
  if (p === "reste" && pres(e.n * triangle(e))) return [t("Ça, c'est l'aire du polygone. On veut ce qui reste du disque.")];
  return null;
}

function reponseAttendue(e: ExerciceInscrit, p: PhaseInscrit): Frag[] {
  if (p === "angle") return [l(`\\widehat{AOB}=${thetaL(e)}`)];
  if (p === "arc") return [l(`s=${e.k}\\cdot ${e.r}\\cdot ${thetaL(e)}\\approx ${c2(arc(e))}`), t(" cm")];
  if (p === "triangle") return [l(`\\mathcal{A}_{AOB}\\approx ${c2(triangle(e))}`), t(" cm²")];
  return [l(`\\mathcal{A}\\approx ${c2(reste(e))}`), t(" cm²")];
}

function aide1(e: ExerciceInscrit, p: PhaseInscrit): AideEcran {
  if (p === "angle") return { texte: [t(`Les ${e.n} angles au centre sont égaux et font un tour complet.`)], latex: "\\theta=\\dfrac{2\\pi}{n}" };
  if (p === "arc") return { texte: [t(`L'arc ${nomArc(e)} est intercepté par ${e.k} angles au centre égaux.`)], latex: "s=r\\cdot k\\theta" };
  if (p === "triangle") return { texte: [t("Deux côtés de longueur r font un angle θ : l'aire d'un tel triangle vaut")], latex: "\\mathcal{A}=\\dfrac{1}{2}r^2\\sin\\theta" };
  return { texte: [t("Retire l'aire du polygone (n triangles comme AOB) à l'aire du disque.")], latex: "\\mathcal{A}=\\pi r^2-n\\cdot\\mathcal{A}_{AOB}" };
}

function aide2(e: ExerciceInscrit, p: PhaseInscrit): AideEcran | null {
  if (p === "angle") return { texte: [t(`Ici, n = ${e.n}.`)] };
  if (p === "arc") return { texte: [t("Ici :")], latex: `s=${e.r}\\cdot ${e.k}\\cdot ${thetaL(e)}` };
  if (p === "triangle") return { texte: [t("Ici, calculatrice en mode Radian :")], latex: `\\mathcal{A}=\\dfrac{1}{2}\\cdot ${e.r}^2\\cdot\\sin ${thetaL(e)}` };
  return { texte: [t("Ici :")], latex: `\\mathcal{A}=\\pi\\cdot ${e.r}^2-${e.n}\\cdot ${c2(triangle(e))}` };
}

function correction(e: ExerciceInscrit): EtapeCorrection[] {
  return [
    utilise("a", [t("Les angles au centre d'un polygone régulier à n côtés mesurent "), l("\\dfrac{2\\pi}{n}"), t(".")]),
    calcul("a", [ligne(`\\widehat{AOB}=\\dfrac{2\\pi}{${e.n}}=${thetaL(e)}`)]),
    utilise("b", [l("s=r\\theta"), t(` avec un angle de ${e.k} fois `), l(thetaL(e)), t(".")]),
    calcul("b", [ligne(`s=${e.r}\\cdot ${e.k}\\cdot ${thetaL(e)}\\approx ${c2(arc(e))}`)]),
    utilise("c", [l("\\mathcal{A}=\\dfrac{1}{2}r^2\\sin\\theta"), t(" (deux côtés de longueur r).")]),
    calcul("c", [ligne(`\\mathcal{A}_{AOB}=\\dfrac{1}{2}\\cdot ${e.r}^2\\cdot\\sin ${thetaL(e)}\\approx ${c2(triangle(e))}`)]),
    calcul("d", [ligne(`\\mathcal{A}=\\pi\\cdot ${e.r}^2-${e.n}\\cdot\\dfrac{1}{2}\\cdot ${e.r}^2\\cdot\\sin ${thetaL(e)}\\approx ${c2(reste(e))}`)], [t("Disque moins polygone :")]),
    resultat("d", reponseAttendue(e, "reste")),
    piege("c", [t("Confondre l'aire du triangle AOB avec celle du secteur AOB ("), l("\\dfrac{1}{2}r^2\\theta"), t(").")]),
  ];
}

export const DEFINITION_INSCRIT: DefinitionEcrans<ExerciceInscrit, PhaseInscrit> = {
  phases: () => ["angle", "arc", "triangle", "reste"],
  estChoix: () => false,
  mode,
  libelle: (e, p) => ({ angle: "Angle au centre", arc: `Arc ${nomArc(e)}`, triangle: "Aire du triangle AOB", reste: "Aire hors du polygone" })[p],
  consigneGenerale,
  figure: (e) => figureInscrit(e),
  consigne,
  approchee,
  aide1,
  aide2,
  diagnostiquer,
  piege: piegeInscrit,
  messageIllisible: (_e, p) => (p === "angle" ? "Écris une valeur comme π/4 ou pi/4. Cette saisie ne compte pas comme une tentative." : "Écris un nombre (virgule ou point décimal). Cette saisie ne compte pas comme une tentative."),
  reponseAttendue,
  recap: (e, p) => reponseAttendue(e, p),
  correction,
};

export const adaptateurInscrit = adaptateurEcrans56<ExerciceInscrit, PhaseInscrit>({
  def: DEFINITION_INSCRIT,
  titreDocument: "Polygones, arcs et secteurs — Évaluation",
  nomFichierBase: "polygone-inscrit-figure-composee",
  catalogue: CATALOGUE_INSCRIT,
  genererLibre: genererInscrit,
  genererVariante: () => genererInscrit(),
  figurePapier: (e) => figureInscrit(e),
  consignePapier: (e) => [
    t("Donne la mesure exacte de "),
    l("\\widehat{AOB}"),
    t(` en radians. Calcule, au centième, la longueur du petit arc ${nomArc(e)}, l'aire du triangle AOB et l'aire de la partie du disque située hors du polygone.`),
  ],
  reponseBreve: (e) => [...reponseAttendue(e, "angle"), t(" ; "), ...reponseAttendue(e, "arc"), t(" ; "), ...reponseAttendue(e, "triangle"), t(" ; "), ...reponseAttendue(e, "reste")],
  critere: (e, p) => ({ points: p === "angle" ? 0.5 : p === "reste" ? 1.5 : 1, critere: reponseAttendue(e, p) }),
  erreursFrequentes: (e) => [
    { description: [t("Aire du secteur au lieu de l'aire du triangle AOB")], cout: "0 pt sur le triangle, suite notée sans double pénalité" },
    { description: [t(`Arc d'un seul côté au lieu de ${e.k} côtés`)], cout: "moitié des points de l'arc" },
  ],
  reponsesAcceptees: () => [[t("Résultats à un centième près, calcul justifié")]],
  criteres: () => ({ methode: 1, piege: 0, nombres: 1 }),
  profil: () => ({ casParticulier: null, forme: "inscrit", calcul: "calculatrice" }),
  calculatriceIndispensable: true,
});
