import type { AideEcran, DefinitionEcrans, Frag, ModeEcran } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { StatutVerification } from "../../../5e-4h/moteur/statutVerification";
import type { EtapeCorrection } from "../../../export/genererFeuilleExercices";
import { calcul, ligne, piege, resultat, utilise } from "../../../export/corrigeTableau";
import type { ExerciceParametresSinusoideGraphique } from "../../../5e-4h/core5e/parametresSinusoideGraphique.types";
import { reduireRationnelPi } from "../../../5e-4h/generateurs5e/parametresSinusoide/rationnelPi";
import { tirerDecalageVertical } from "../../../5e-4h/generateurs5e/parametresSinusoide/parametres";
import { piLatex, rat, ratLatex } from "../../../5e-4h/moteur5e/trigExact";
import { nbL, nbT } from "../../../5e-4h/ui5e/nombresTrigo";
import { adaptateurEcrans56 } from "../../commun56/adaptateurEcrans56";
import { choisir56, estDecimaleSeule, lireT56, statutT56 } from "../communTrigo56";

/**
 * 56gen36, variantes AJOUTÉES (manuel 5e (6h), exercices 10 et 19, synthèse 9) :
 * - « periodesCourtes » (voie 1 : même appli, mêmes écrans que la copie) : T = 2π/3 ou π/2 et décalage
 *   horizontal NÉGATIF (Φ = −T/8, −T/4 ou −3T/8), comme les graphiques de l'exercice 10 ;
 * - « oscillogramme » (socle d'écrans) : tension U(t) = Uₘₐₓ sin(ωt + φ) sur l'écran d'un oscilloscope
 *   quadrillé (ms par division, V par division) : Uₘₐₓ, T (ms), f (Hz), Φ (ms, à une période près) et φ.
 */

// ------------------------------------------------------------------ « periodesCourtes » (voie 1)
export type ExerciceGraphique56 = ExerciceParametresSinusoideGraphique & { courte56?: boolean };

export const CATALOGUE_COURTES = [{ id: "periodesCourtes", label: "Période 2π/3 ou π/2, décalage horizontal négatif" }];

export function genererPeriodesCourtes(): ExerciceGraphique56 {
  const T = choisir56([{ numerateur: 2, denominateur: 3, degrePi: 1 as const }, { numerateur: 1, denominateur: 2, degrePi: 1 as const }]);
  const k = choisir56([1, 2, 3]); // Φ = −k·T/8
  const phi = reduireRationnelPi({ numerateur: -k * T.numerateur, denominateur: 8 * T.denominateur, degrePi: 1 });
  const A = { signe: (Math.random() < 0.5 ? 1 : -1) as 1 | -1, rationnelle: { numerateur: 1 + Math.floor(Math.random() * 4), denominateur: 1 }, radicande: null };
  return { A, T, phi, b: tirerDecalageVertical(), courte56: true };
}

// ------------------------------------------------------------------ « oscillogramme » (socle d'écrans)
export type PhaseOscillo = "umax" | "periode" | "frequence" | "decalage" | "phi";

export interface ExerciceOscillo {
  famille56: "oscillogramme";
  /** Divisions par période (4 ou 8), ms par division, V par division. */
  divT: number;
  msDiv: number;
  vDiv: number;
  /** Amplitude en divisions (1 à 3). */
  divA: number;
  /** Décalage horizontal Φ = m divisions, m ∈ [−divT/2 ; divT/2[ \ {0}. */
  m: number;
}

export const CATALOGUE_OSCILLO = [{ id: "oscillogramme", label: "Oscillogramme : tension en V, temps en ms" }];

export function estOscillo(x: unknown): x is ExerciceOscillo {
  return !!x && (x as ExerciceOscillo).famille56 === "oscillogramme";
}

export function genererOscillo(): ExerciceOscillo {
  const divT = choisir56([4, 8]);
  // T = 4, 8, 16 ou 20 ms : fréquence décimale finie (250, 125, 62,5 ou 50 Hz).
  const msDiv = choisir56(divT === 4 ? [1, 2, 5] : [0.5, 1, 2, 2.5]);
  let m = 0;
  while (m === 0) m = -divT / 2 + Math.floor(Math.random() * divT);
  return { famille56: "oscillogramme", divT, msDiv, vDiv: choisir56([0.5, 1, 2, 5]), divA: choisir56([1, 2, 3]), m };
}

const t = tx;
const l = lx;
const Tms = (e: ExerciceOscillo) => e.divT * e.msDiv;
const Umax = (e: ExerciceOscillo) => e.divA * e.vDiv;
const freq = (e: ExerciceOscillo) => 1000 / Tms(e);
const PhiMs = (e: ExerciceOscillo) => e.m * e.msDiv;
/** φ = −2π·Φ/T = −2π·m/divT (coefficient de π). */
const phiR = (e: ExerciceOscillo) => rat(-2 * e.m, e.divT);
const omegaR = (e: ExerciceOscillo) => rat(2000, Tms(e) * 1); // ω = 2000π/T (T en ms) rad/s
const vL = (x: number) => nbL(x, 2);
const vT = (x: number) => nbT(x, 2);

function figureOscillo(e: ExerciceOscillo): string {
  const D = 28; // pixels par division
  const NX = 10;
  const NY = 8;
  const W = NX * D + 20;
  const H = NY * D + 20;
  const x0 = 10 + (NX / 2) * D;
  const y0 = 10 + (NY / 2) * D;
  const f2 = (x: number) => (Math.round(x * 100) / 100).toString();
  const p: string[] = [`<rect x="0" y="0" width="${W}" height="${H}" fill="#ffffff"/>`];
  for (let i = 0; i <= NX; i++) p.push(`<line x1="${10 + i * D}" y1="10" x2="${10 + i * D}" y2="${10 + NY * D}" stroke="#bcd" stroke-width="${i === NX / 2 ? 1.4 : 0.8}"/>`);
  for (let j = 0; j <= NY; j++) p.push(`<line x1="10" y1="${10 + j * D}" x2="${10 + NX * D}" y2="${10 + j * D}" stroke="#bcd" stroke-width="${j === NY / 2 ? 1.4 : 0.8}"/>`);
  p.push(`<line x1="10" y1="${y0}" x2="${10 + NX * D}" y2="${y0}" stroke="#555" stroke-width="1.2"/>`);
  p.push(`<line x1="${x0}" y1="10" x2="${x0}" y2="${10 + NY * D}" stroke="#555" stroke-width="1.2"/>`);
  const pts: string[] = [];
  for (let k = 0; k <= 400; k++) {
    const xd = -NX / 2 + (NX * k) / 400; // en divisions
    const yd = e.divA * Math.sin((2 * Math.PI * (xd - e.m)) / e.divT);
    pts.push(`${f2(x0 + xd * D)},${f2(y0 - yd * D)}`);
  }
  p.push(`<polyline points="${pts.join(" ")}" fill="none" stroke="#1a5fb4" stroke-width="2"/>`);
  p.push(`<text x="${x0 + 4}" y="${y0 + 14}" font-size="12" font-family="Georgia, serif" fill="#222">0</text>`);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Oscillogramme d'une tension sinusoïdale, quadrillé en divisions">${p.join("")}</svg>`;
}

function consigneGenerale(e: ExerciceOscillo): Frag[] {
  return [
    t(`L'écran d'un oscilloscope montre une tension sinusoïdale `),
    l("U(t)=U_{\\max}\\sin(\\omega t+\\varphi)"),
    t(". L'instant "),
    l("t=0"),
    t(` est sur la ligne verticale du milieu. Réglages : 1 division horizontale = ${vT(e.msDiv)} ms ; 1 division verticale = ${vT(e.vDiv)} V.`),
  ];
}

function consigne(_e: ExerciceOscillo, p: PhaseOscillo): Frag[] {
  switch (p) {
    case "umax":
      return [t("Lis la tension maximale "), l("U_{\\max}"), t(", en volts.")];
    case "periode":
      return [t("Lis la période T, en millisecondes.")];
    case "frequence":
      return [t("Calcule la fréquence f, en hertz (nombre de périodes par seconde).")];
    case "decalage":
      return [t("Lis le décalage horizontal "), l("\\Phi"), t(" : l'instant (en ms) le plus proche de 0 où la courbe traverse l'axe en montant.")];
    case "phi":
      return [t("Déduis-en "), l("\\varphi=-\\omega\\Phi=-2\\pi\\dfrac{\\Phi}{T}"), t(" (en radians, valeur exacte).")];
  }
}

function mode(_e: ExerciceOscillo, p: PhaseOscillo): ModeEcran {
  const c = {
    umax: { label: "Umax", labelLatex: "U_{\\max}=", unite: "V", placeholder: "ex : 7,5" },
    periode: { label: "T", labelLatex: "T=", unite: "ms", placeholder: "ex : 14" },
    frequence: { label: "f", labelLatex: "f=", unite: "Hz", placeholder: "ex : 70" },
    decalage: { label: "Φ", labelLatex: "\\Phi=", unite: "ms", placeholder: "ex : −3,5" },
    phi: { label: "φ", labelLatex: "\\varphi=", unite: "rad", placeholder: "ex : 2π/7 ou 2pi/7" },
  }[p];
  return { type: "champs", champs: [c] };
}

function diagnostiquer(e: ExerciceOscillo, p: PhaseOscillo, v: string[]): StatutVerification[] {
  const x = lireT56(v[0]);
  if (x === null) return ["parse_error"];
  switch (p) {
    case "umax":
      return [statutT56(v[0], Umax(e))];
    case "periode":
      return [statutT56(v[0], Tms(e))];
    case "frequence":
      return [statutT56(v[0], freq(e), 0.006)];
    case "decalage": {
      const k = Math.round((x - PhiMs(e)) / Tms(e));
      return [Math.abs(x - PhiMs(e) - k * Tms(e)) < 1e-9 ? "correct" : "not_equivalent"];
    }
    case "phi": {
      const c = (Math.PI * (-2 * e.m)) / e.divT;
      const k = Math.round((x - c) / (2 * Math.PI));
      return [Math.abs(x - c - 2 * Math.PI * k) < 1e-9 ? "correct" : "not_equivalent"];
    }
  }
}

function approchee(e: ExerciceOscillo, p: PhaseOscillo, v: string[]): string | null {
  if (p !== "phi" || !estDecimaleSeule(v[0])) return null;
  const x = lireT56(v[0]);
  const c = (Math.PI * (-2 * e.m)) / e.divT;
  return x !== null && Math.abs(x - c) < 0.01 ? "C'est une valeur approchée : la valeur exacte est demandée (une fraction de π). Cette saisie ne compte pas comme une tentative." : null;
}

function piegeOscillo(e: ExerciceOscillo, p: PhaseOscillo, v: string[]): Frag[] | null {
  const x = lireT56(v[0]);
  if (x === null) return null;
  const pres = (y: number) => Math.abs(x - y) < 1e-6 * Math.max(1, Math.abs(y));
  if (p === "umax" && pres(e.divA)) return [t(`Tu as compté des divisions : multiplie par ${vT(e.vDiv)} V par division.`)];
  if (p === "umax" && pres(2 * Umax(e))) return [t("C'est l'écart entre le haut et le bas de la courbe : "), l("U_{\\max}"), t(" en est la moitié.")];
  if (p === "periode" && pres(e.divT)) return [t(`Tu as compté des divisions : multiplie par ${vT(e.msDiv)} ms par division.`)];
  if (p === "periode" && pres(Tms(e) / 2)) return [t("Une période va d'un maximum au maximum suivant, pas jusqu'au minimum.")];
  if (p === "frequence" && pres(1 / Tms(e))) return [t("La période est en millisecondes : écris-la en secondes avant de prendre l'inverse.")];
  if (p === "frequence" && pres(Tms(e))) return [t("La fréquence est l'inverse de la période : "), l("f=\\dfrac{1}{T}"), t(".")];
  if (p === "decalage" && pres(-PhiMs(e))) return [t("Attention au signe : à gauche de 0, l'instant est négatif.")];
  if (p === "phi" && pres(-(Math.PI * (-2 * e.m)) / e.divT)) return [t("Attention au signe : "), l("\\varphi=-\\omega\\Phi"), t(".")];
  return null;
}

const phiL = (e: ExerciceOscillo) => piLatex(phiR(e));

function reponseAttendue(e: ExerciceOscillo, p: PhaseOscillo): Frag[] {
  switch (p) {
    case "umax":
      return [l(`U_{\\max}=${vL(Umax(e))}`), t(" V")];
    case "periode":
      return [l(`T=${vL(Tms(e))}`), t(" ms")];
    case "frequence":
      return [l(`f=\\dfrac{1}{${nbL(Tms(e) / 1000, 4)}}${Number.isInteger(freq(e) * 100) ? "=" : "\\approx"}${vL(freq(e))}`), t(" Hz")];
    case "decalage":
      return [l(`\\Phi=${vL(PhiMs(e))}`), t(" ms")];
    case "phi":
      return [l(`\\varphi=-2\\pi\\cdot\\dfrac{${vL(PhiMs(e))}}{${vL(Tms(e))}}=${phiL(e)}`)];
  }
}

function aide1(_e: ExerciceOscillo, p: PhaseOscillo): AideEcran {
  switch (p) {
    case "umax":
      return { texte: [t("Compte les divisions entre l'axe horizontal et le sommet de la courbe, puis convertis en volts.")] };
    case "periode":
      return { texte: [t("Compte les divisions entre deux sommets voisins, puis convertis en millisecondes.")] };
    case "frequence":
      return { texte: [t("Écris T en secondes (1 ms = 0,001 s), puis :")], latex: "f=\\dfrac{1}{T}" };
    case "decalage":
      return { texte: [t("Repère, près de 0, un point où la courbe coupe l'axe en montant. Compte les divisions depuis 0 (négatif à gauche).")] };
    case "phi":
      return { texte: [t("On écrit "), l("\\omega t+\\varphi=\\omega(t-\\Phi)"), t(" : donc")], latex: "\\varphi=-\\omega\\Phi=-2\\pi\\dfrac{\\Phi}{T}" };
  }
}

function aide2(e: ExerciceOscillo, p: PhaseOscillo): AideEcran | null {
  switch (p) {
    case "umax":
      return { texte: [t(`Le sommet est à ${e.divA} division${e.divA > 1 ? "s" : ""} de l'axe.`)] };
    case "periode":
      return { texte: [t(`Une période occupe ${e.divT} divisions.`)] };
    case "frequence":
      return { texte: [t("Ici "), l(`T=${vL(Tms(e))}\\ \\text{ms}=${nbL(Tms(e) / 1000, 4)}\\ \\text{s}`), t(".")] };
    case "decalage":
      return { texte: [t(`Ce point est à ${Math.abs(e.m)} division${Math.abs(e.m) > 1 ? "s" : ""} de 0.`)] };
    case "phi":
      return { texte: [t("Ici :")], latex: `\\varphi=-2\\pi\\cdot\\dfrac{${vL(PhiMs(e))}}{${vL(Tms(e))}}` };
  }
}

function correction(e: ExerciceOscillo): EtapeCorrection[] {
  return [
    calcul("a", [ligne(`U_{\\max}=${e.divA}\\cdot ${vL(e.vDiv)}=${vL(Umax(e))}\\ \\text{V}`)], [t("Divisions × V par division :")]),
    calcul("b", [ligne(`T=${e.divT}\\cdot ${vL(e.msDiv)}=${vL(Tms(e))}\\ \\text{ms}`)], [t("Divisions × ms par division :")]),
    utilise("c", [l("f=\\dfrac{1}{T}"), t(", avec T en secondes.")]),
    calcul("c", [ligne(`f=\\dfrac{1}{${nbL(Tms(e) / 1000, 4)}}${Number.isInteger(freq(e) * 100) ? "=" : "\\approx"}${vL(freq(e))}\\ \\text{Hz}`)]),
    piege("c", [t("Garder T en millisecondes dans "), l("f=\\dfrac{1}{T}"), t(".")]),
    calcul("d", [ligne(`\\Phi=${e.m}\\cdot ${vL(e.msDiv)}=${vL(PhiMs(e))}\\ \\text{ms}`)], [t("Passage par 0 en montant, compté depuis t = 0 :")]),
    calcul("e", [ligne(`\\varphi=-2\\pi\\cdot\\dfrac{${vL(PhiMs(e))}}{${vL(Tms(e))}}=${phiL(e)}`)]),
    resultat("e", [l(`U(t)=${vL(Umax(e))}\\sin\\left(${ratLatex(omegaR(e))}\\pi t${phiR(e).n < 0 ? "" : "+"}${phiL(e)}\\right)`), t(" (t en secondes, U en volts).")]),
  ];
}

export const DEFINITION_OSCILLO: DefinitionEcrans<ExerciceOscillo, PhaseOscillo> = {
  phases: () => ["umax", "periode", "frequence", "decalage", "phi"],
  estChoix: () => false,
  mode,
  libelle: (_e, p) => ({ umax: "Tension maximale", periode: "Période", frequence: "Fréquence", decalage: "Décalage horizontal Φ", phi: "Déphasage φ" })[p],
  consigneGenerale,
  figure: (e) => figureOscillo(e),
  consigne,
  approchee,
  aide1,
  aide2,
  diagnostiquer,
  piege: piegeOscillo,
  messageIllisible: () => "Écris un nombre (virgule ou point décimal ; π permis pour φ). Cette saisie ne compte pas comme une tentative.",
  reponseAttendue,
  recap: (e, p) => reponseAttendue(e, p),
  correction,
};

export const adaptateurOscillo = adaptateurEcrans56<ExerciceOscillo, PhaseOscillo>({
  def: DEFINITION_OSCILLO,
  titreDocument: "Lecture graphique d'une sinusoïde — Évaluation",
  nomFichierBase: "oscillogramme",
  catalogue: CATALOGUE_OSCILLO,
  genererLibre: genererOscillo,
  genererVariante: () => genererOscillo(),
  figurePapier: (e) => figureOscillo(e),
  consignePapier: () => [t("Détermine "), l("U_{\\max}"), t(", la période T (ms), la fréquence f (Hz), le décalage horizontal "), l("\\Phi"), t(" (ms) et le déphasage "), l("\\varphi"), t(" de cette tension.")],
  reponseBreve: (e) => DEFINITION_OSCILLO.phases(e).flatMap((p, i) => [...(i > 0 ? [t(" ; ")] : []), ...reponseAttendue(e, p)]),
  critere: (e, p) => ({ points: p === "frequence" || p === "phi" ? 1 : 0.67, critere: reponseAttendue(e, p) }),
  erreursFrequentes: () => [
    { description: [t("Divisions non converties (V ou ms par division oubliés)")], cout: "0 pt sur la grandeur, suite notée sans double pénalité" },
    { description: [t("T gardé en ms dans "), l("f=\\dfrac{1}{T}")], cout: "0 pt sur la fréquence" },
  ],
  reponsesAcceptees: () => [[l("\\Phi"), t(" à une période près ; "), l("\\varphi"), t(" à "), l("2\\pi"), t(" près")]],
  criteres: () => ({ methode: 0, piege: 0, nombres: 0, lectures: ["umax", "periode", "decalage"] }),
  profil: () => ({ casParticulier: null, forme: "oscillogramme" }),
});
