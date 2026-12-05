import type { AideEcran, ChampEcran, DefinitionEcrans, Frag, ModeEcran } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { EtapeCorrection, LigneCalcul } from "../../../export/genererFeuilleExercices";
import type { StatutVerification } from "../../../5e-4h/moteur/statutVerification";
import { calcul, ligne, piege, resultat, utilise, verification } from "../../../export/corrigeTableau";
import { exactA, nbL, nbT, piL, q, qMul, qSub, qVal } from "../../../5e-4h/ui5e/nombresTrigo";
import type { Q } from "../../../5e-4h/ui5e/nombresTrigo";
import { angleProche, lireValeur, statutAngle, statutProche, valeurProche } from "../../../5e-4h/moteur5e/lectureValeurTrigo";
import { adaptateurEcrans56 } from "../../commun56/adaptateurEcrans56";
import { genererDonneesB2, numerateurPhiB2 } from "./techniqueB2";

/**
 * 56gen39 (5e (6h)) — variantes écrites sur le socle d'écrans partagé (`DefinitionEcrans`, `AppEcransTrigo`) :
 * - « b2 » (même place que la technique B2 de 5gen13 : maximum, minimum, un extremum connu) : la phase 2
 *   « résoudre f(t) = k » est REMPLACÉE par « valeur en t₁ » (équations hors du chapitre) ; écrans A b ω, φ, f(t₁) ;
 * - « donnee » (même place que « fonction donnée ») : h(t) = b − A cos(ωt) donnée, comme l'exercice « Modélisation du
 *   mouvement de la grande roue » du manuel (h = 13 − 12 cos(πt/40)) : tour et hauteur maximale, premier maximum,
 *   réécriture en A sin(ωt + φ) + b (φ = −π/2), décalage horizontal Φ en secondes et fréquence en hertz ;
 * - « roueForaine » (AJOUTÉE EN FIN, exploration « La grande roue » et exercice « Au parc d'attraction ») :
 *   diamètre, point le plus haut, nacelles (donnée inutile), tours par heure, départ au point le plus bas ;
 *   vitesse en degrés puis en radians par seconde, A et b, φ, tableau de deux valeurs, Φ et fréquence.
 * Aucune équation ni inéquation : on calcule des valeurs du modèle. Une seule source pour l'écran, le corrigé
 * « comme au tableau » et le papier (`adaptateur56gen39Ecrans`).
 */

export type Famille56 = "b2" | "donnee" | "roueForaine";
export type Phase56 = "parametres" | "phi" | "valeur" | "lecture" | "tmax" | "reecrire" | "caracteristiques" | "vitesse" | "ab" | "tableau";

export interface ExerciceModelisation56 {
  famille56: Famille56;
  A: number;
  b: number;
  /** Période (s ou unité de t) et ω = 2π/T, exact : ω = omegaPi·π. */
  T: number;
  omegaPi: Q;
  omega: number;
  /** φ exact (multiple de π) dans ]−π ; π]. */
  phiPi: Q;
  phi: number;
  // b2
  max?: number;
  min?: number;
  t0?: number;
  estMax?: boolean;
  t1?: number;
  // roue foraine
  diametre?: number;
  sommet?: number;
  nacelles?: number;
  toursHeure?: number;
  /** Instants du tableau (roue foraine). */
  instants?: number[];
}

export function estModelisation56(x: unknown): x is ExerciceModelisation56 {
  return !!x && typeof (x as ExerciceModelisation56).famille56 === "string";
}

function parmi<T>(t: readonly T[]): T {
  return t[Math.floor(Math.random() * t.length)]!;
}
function entier(min: number, max: number): number {
  return min + Math.floor(Math.random() * (max - min + 1));
}
export const f56 = (e: ExerciceModelisation56, t: number) => e.A * Math.sin(e.omega * t + e.phi) + e.b;

/** Instant « ordinaire » : l'argument n'est ni un multiple de π/2 (valeur triviale), à 2π près. */
function ordinaire(e: ExerciceModelisation56, t: number): boolean {
  const u = (qVal(e.omegaPi) * t + qVal(e.phiPi)) * 2;
  return Math.abs(u - Math.round(u)) > 0.05;
}

export function genererB2(): ExerciceModelisation56 {
  for (;;) {
    const d = genererDonneesB2();
    const T = d.periode;
    const n = numerateurPhiB2(T, d.t0, d.estMax);
    const e: ExerciceModelisation56 = {
      famille56: "b2",
      A: d.fonction.A,
      b: d.fonction.b,
      T,
      omegaPi: q(2, T),
      omega: d.fonction.omega,
      phiPi: q(n, 2 * T),
      phi: d.fonction.phi as number,
      max: d.max,
      min: d.min,
      t0: d.t0,
      estMax: d.estMax,
    };
    const candidats: number[] = [];
    for (let t = 1; t <= Math.min(2 * T, 60); t++) if (t !== d.t0 && ordinaire(e, t)) candidats.push(t);
    if (candidats.length === 0) continue;
    return { ...e, t1: parmi(candidats) };
  }
}

/** h(t) = b − A cos(ωt), T pair : ω = π/(T/2). */
export function genererDonnee(): ExerciceModelisation56 {
  const A = entier(5, 30);
  const b = A + entier(1, 5);
  const T = parmi([40, 60, 80, 90, 100, 120, 150, 180]);
  return { famille56: "donnee", A, b, T, omegaPi: q(2, T), omega: (2 * Math.PI) / T, phiPi: q(-1, 2), phi: -Math.PI / 2 };
}

const TOURS_HEURE = [20, 24, 30, 36, 40, 45, 48, 60];
export function genererRoueForaine(): ExerciceModelisation56 {
  for (;;) {
    const D = parmi([20, 24, 30, 40, 50, 60]);
    const H = D + parmi([1, 1.5, 2, 2.5, 3]);
    const N = parmi(TOURS_HEURE);
    const T = 3600 / N;
    const e: ExerciceModelisation56 = {
      famille56: "roueForaine",
      A: D / 2,
      b: H - D / 2,
      T,
      omegaPi: q(N, 1800),
      omega: (2 * Math.PI) / T,
      phiPi: q(-1, 2),
      phi: -Math.PI / 2,
      diametre: D,
      sommet: H,
      nacelles: parmi([12, 16, 18, 20, 24, 30]),
      toursHeure: N,
    };
    const candidats = [4, 5, 10, 12, 15, 20, 25, 30, 40, 45, 50, 60, 75, 90].filter((t) => t < T && ordinaire(e, t));
    if (candidats.length < 2) continue;
    const t1 = parmi(candidats);
    const t2 = parmi(candidats.filter((t) => t !== t1));
    return { ...e, instants: [Math.min(t1, t2), Math.max(t1, t2)] };
  }
}

export const CATALOGUE_56: { id: Famille56; label: string }[] = [
  { id: "b2", label: "Maximum, minimum et un extremum connu, puis une valeur du modèle" },
  { id: "donnee", label: "Fonction donnée en cosinus : la réécrire en A sin(ωt + φ) + b" },
  { id: "roueForaine", label: "Roue foraine : tours par heure, départ en bas, tableau de valeurs" },
];

export function genererFamille56(id: Famille56): ExerciceModelisation56 {
  return id === "b2" ? genererB2() : id === "donnee" ? genererDonnee() : genererRoueForaine();
}

// ============================================================================
// Écritures
// ============================================================================

type E = ExerciceModelisation56;
const t = tx;
const l = lx;
const v = (x: number, d = 2) => nbL(x, d);
const omegaL = (e: E) => piL(e.omegaPi);
const omegaTL = (e: E) => {
  const o = omegaL(e);
  return o.endsWith("\\pi") ? `${o} t` : `${o}t`;
};
const omegaApproxL = (e: E) => (exactA(e.omega, 4) ? `=${v(e.omega, 4)}` : `\\approx ${nbL(e.omega, 4, true)}`);
const phiTermeL = (e: E) => (e.phiPi.n === 0 ? "" : e.phiPi.n < 0 ? piL(e.phiPi) : `+${piL(e.phiPi)}`);
export const modeleL = (e: E, nom = e.famille56 === "b2" ? "f" : "h") => `${nom}(t)=${v(e.A)}\\sin\\left(${omegaTL(e)}${phiTermeL(e)}\\right)+${v(e.b)}`;
const egal = (x: number, d: number) => (exactA(x, d) ? `=${nbL(x, d)}` : `\\approx ${nbL(x, d, true)}`);
/** « \dfrac{\pi t}{40} » pour la fonction donnée en cosinus. */
const argCosL = (e: E) => (e.T / 2 === 1 ? "\\pi t" : `\\dfrac{\\pi t}{${e.T / 2}}`);
const cosL = (e: E) => `h(t)=${v(e.b)}-${v(e.A)}\\cos\\left(${argCosL(e)}\\right)`;
const PhiDec = (e: E) => -e.phi / e.omega; // décalage horizontal (s)
const freq = (e: E) => 1 / e.T;

function consigneGenerale(e: E): Frag[] {
  switch (e.famille56) {
    case "b2":
      return [
        t("Une fonction sinusoïdale "),
        l("f(t)=A\\sin(\\omega t+\\varphi)+b"),
        t(" (avec "),
        l("A>0"),
        t(", "),
        l("\\omega>0"),
        t(" et "),
        l("\\varphi\\in\\,]-\\pi\\,;\\pi]"),
        t(") a pour maximum "),
        l(v(e.max!)),
        t(", pour minimum "),
        l(v(e.min!)),
        t(" et pour période "),
        l(`T=${e.T}`),
        t(`. Elle atteint son ${e.estMax ? "maximum" : "minimum"} en `),
        l(`t_0=${e.t0}`),
        t("."),
      ];
    case "donnee":
      return [t("Une grande roue tourne à vitesse constante. La hauteur (en m) de son point le plus bas au départ est donnée par "), l(cosL(e)), t(", où t est le temps en secondes.")];
    case "roueForaine":
      return [
        t(`Un forain décrit sa grande roue. Elle mesure ${nbT(e.diametre!, 1)} m de diamètre et son point le plus haut est à ${nbT(e.sommet!, 1)} m du sol. Elle porte ${e.nacelles} nacelles et fait ${e.toursHeure} tours à l'heure. On suit une nacelle qui est au point le plus bas à l'instant `),
        l("t=0"),
        t(" (t en secondes). On modélise sa hauteur (en m) par "),
        l("h(t)=A\\sin(\\omega t+\\varphi)+b"),
        t(", avec "),
        l("A>0"),
        t(", "),
        l("\\omega>0"),
        t(" et "),
        l("\\varphi\\in\\,]-\\pi\\,;\\pi]"),
        t("."),
      ];
  }
}

function phases(e: E): Phase56[] {
  if (e.famille56 === "b2") return ["parametres", "phi", "valeur"];
  if (e.famille56 === "donnee") return ["lecture", "tmax", "reecrire", "caracteristiques"];
  return ["vitesse", "ab", "phi", "tableau", "caracteristiques"];
}

const LIBELLES: Record<Phase56, string> = {
  parametres: "A, b et ω",
  phi: "φ",
  valeur: "Valeur du modèle",
  lecture: "Tour et hauteur maximale",
  tmax: "Premier maximum",
  reecrire: "Forme A sin(ωt + φ) + b",
  caracteristiques: "Décalage et fréquence",
  vitesse: "Vitesse de rotation",
  ab: "A et b",
  tableau: "Tableau de valeurs",
};

function consigne(e: E, p: Phase56): Frag[] {
  switch (p) {
    case "parametres":
      return [t("Calcule l'amplitude "), l("A"), t(", le décalage vertical "), l("b"), t(" et la pulsation "), l("\\omega"), t(".")];
    case "phi":
      return e.famille56 === "b2"
        ? [t("En "), l("t_0"), t(`, f atteint son ${e.estMax ? "maximum" : "minimum"} : l'argument vaut `), l(e.estMax ? "\\dfrac{\\pi}{2}" : "-\\dfrac{\\pi}{2}"), t(". Calcule "), l("\\varphi"), t(" (valeur exacte ou arrondie au centième).")]
        : [t("Au départ, la nacelle est au point le plus bas. Que vaut "), l("\\varphi"), t(" ? (valeur exacte ou arrondie au centième)")];
    case "valeur":
      return [t("Calcule "), l(`f(${e.t1})`), t(" (au centième).")];
    case "lecture":
      return [t("En combien de secondes la roue fait-elle un tour complet ? Quelle est la hauteur maximale du point ?")];
    case "tmax":
      return [t("Après combien de secondes le point atteint-il sa hauteur maximale pour la première fois ?")];
    case "reecrire":
      return [t("Écris "), l("h"), t(" sous la forme "), l("h(t)=A\\sin(\\omega t+\\varphi)+b"), t(", avec "), l("A>0"), t(", "), l("\\omega>0"), t(" et "), l("\\varphi\\in\\,]-\\pi\\,;\\pi]"), t(" : donne A, ω, φ et b.")];
    case "caracteristiques":
      return [t("Donne le décalage horizontal "), l("\\Phi=-\\dfrac{\\varphi}{\\omega}"), t(" (en secondes) et la fréquence "), l("f=\\dfrac{1}{T}"), t(" (en hertz, Hz).")];
    case "vitesse":
      return [t("Exprime la vitesse de rotation de la roue en degrés par seconde, puis en radians par seconde.")];
    case "ab":
      return [t("Calcule l'amplitude "), l("A"), t(" et le décalage vertical "), l("b"), t(".")];
    case "tableau": {
      const [t1, t2] = e.instants!;
      return [t("Calcule la hauteur de la nacelle après "), l(`${t1}`), t(" s et après "), l(`${t2}`), t(" s (au centième).")];
    }
  }
}

function champs(e: E, p: Phase56): ChampEcran[] {
  switch (p) {
    case "parametres":
      return [
        { label: "A", labelLatex: "A =", placeholder: "ex : 7" },
        { label: "b", labelLatex: "b =", placeholder: "ex : 3" },
        { label: "ω", labelLatex: "\\omega =", placeholder: "ex : π/12 (ou pi/12) ou 0,26" },
      ];
    case "phi":
      return [{ label: "φ", labelLatex: "\\varphi =", placeholder: "ex : π/6 (ou pi/6) ou −1,05" }];
    case "valeur":
      return [{ label: "valeur", labelLatex: `f(${e.t1}) =`, placeholder: "ex : 4,27" }];
    case "lecture":
      return [
        { label: "durée d'un tour", labelLatex: "T =", unite: "s", placeholder: "ex : 60" },
        { label: "hauteur maximale", labelLatex: "h_{\\max} =", unite: "m", placeholder: "ex : 25" },
      ];
    case "tmax":
      return [{ label: "instant", labelLatex: "t =", unite: "s", placeholder: "ex : 30" }];
    case "reecrire":
      return [
        { label: "A", labelLatex: "A =", placeholder: "ex : 12" },
        { label: "ω", labelLatex: "\\omega =", placeholder: "ex : π/40 ou pi/40" },
        { label: "φ", labelLatex: "\\varphi =", placeholder: "ex : π/3 ou pi/3" },
        { label: "b", labelLatex: "b =", placeholder: "ex : 13" },
      ];
    case "caracteristiques":
      return [
        { label: "décalage horizontal", labelLatex: "\\Phi =", unite: "s", placeholder: "ex : 15" },
        { label: "fréquence", labelLatex: "f =", unite: "Hz", placeholder: "ex : 1/60 ou 0,0167" },
      ];
    case "vitesse":
      return [
        { label: "vitesse en degrés par seconde", labelLatex: "\\text{vitesse} =", unite: "°/s", placeholder: "ex : 6" },
        { label: "vitesse en radians par seconde", labelLatex: "\\omega =", unite: "rad/s", placeholder: "ex : π/30 ou pi/30" },
      ];
    case "ab":
      return [
        { label: "A", labelLatex: "A =", unite: "m", placeholder: "ex : 15" },
        { label: "b", labelLatex: "b =", unite: "m", placeholder: "ex : 17,5" },
      ];
    case "tableau": {
      const [t1, t2] = e.instants!;
      return [
        { label: `hauteur à ${t1} s`, labelLatex: `h(${t1}) =`, unite: "m", placeholder: "ex : 21,4" },
        { label: `hauteur à ${t2} s`, labelLatex: `h(${t2}) =`, unite: "m", placeholder: "ex : 30,1" },
      ];
    }
  }
}

// ============================================================================
// Vérification
// ============================================================================

/** Écart de la valeur du modèle en t quand φ est arrondi au centième et ω à ±0,005. */
function tolValeur(e: E, x: number): number {
  let m = 0;
  for (const dp of [-0.006, 0.006]) for (const dw of [-0.0005, 0.0005]) m = Math.max(m, Math.abs(e.A * Math.sin((e.omega + dw) * x + e.phi + dp) + e.b - f56(e, x)));
  return 0.005 + m + 1e-6;
}

function diagnostiquer(e: E, p: Phase56, s: string[]): StatutVerification[] {
  switch (p) {
    case "parametres":
      return [statutProche(s[0]!, e.A, 0.005), statutProche(s[1]!, e.b, 0.005), statutProche(s[2]!, e.omega, 0.005)];
    case "phi":
      return [statutAngle(s[0]!, e.phi, 0.01)];
    case "valeur":
      return [statutProche(s[0]!, f56(e, e.t1!), tolValeur(e, e.t1!))];
    case "lecture":
      return [statutProche(s[0]!, e.T, 0.01), statutProche(s[1]!, e.A + e.b, 0.01)];
    case "tmax":
      return [statutProche(s[0]!, e.T / 2, 0.01)];
    case "reecrire":
      return [statutProche(s[0]!, e.A, 0.005), statutProche(s[1]!, e.omega, 0.0005), statutAngle(s[2]!, e.phi, 0.01), statutProche(s[3]!, e.b, 0.005)];
    case "caracteristiques":
      return [statutProche(s[0]!, PhiDec(e), 0.05), statutProche(s[1]!, freq(e), Math.max(0.00006, freq(e) * 0.005))];
    case "vitesse":
      return [statutProche(s[0]!, (360 * e.toursHeure!) / 3600, 0.01), statutProche(s[1]!, e.omega, 0.0005)];
    case "ab":
      return [statutProche(s[0]!, e.A, 0.005), statutProche(s[1]!, e.b, 0.005)];
    case "tableau":
      return e.instants!.map((x, i) => statutProche(s[i]!, f56(e, x), tolValeur(e, x)));
  }
}

function piegeEcran(e: E, p: Phase56, s: string[]): Frag[] | null {
  const pr = (x: string | undefined, c: number, tol = 0.006) => valeurProche(x ?? "", c, tol);
  switch (p) {
    case "parametres":
    case "ab":
      if (pr(s[0], e.max !== undefined ? e.max - e.min! : 2 * e.A)) return [t("L'amplitude est la moitié de l'écart entre le maximum et le minimum.")];
      if (e.famille56 === "roueForaine" && pr(s[1], e.sommet!)) return [t("b est la hauteur du centre : le point le plus haut moins le rayon.")];
      if (p === "parametres" && pr(s[2], e.T / (2 * Math.PI), 0.005)) return [t("La pulsation est "), l("\\omega=\\dfrac{2\\pi}{T}"), t(", pas l'inverse.")];
      return null;
    case "phi":
      if (e.famille56 === "b2") {
        const autre = (e.estMax ? -Math.PI / 2 : Math.PI / 2) - e.omega * e.t0!;
        if (angleProche(s[0]!, autre, 0.01)) return e.estMax ? [t("Au maximum, le sinus vaut 1 : l'argument vaut "), l("\\dfrac{\\pi}{2}"), t(", pas "), l("-\\dfrac{\\pi}{2}"), t(".")] : [t("Au minimum, le sinus vaut −1 : l'argument vaut "), l("-\\dfrac{\\pi}{2}"), t(", pas "), l("\\dfrac{\\pi}{2}"), t(".")];
        if (angleProche(s[0]!, -e.phi, 0.01)) return [t("Vérifie le signe : "), l("\\varphi=\\text{argument}-\\omega t_0"), t(".")];
        return null;
      }
      if (angleProche(s[0]!, Math.PI / 2, 0.01)) return [t("Avec "), l("\\varphi=\\dfrac{\\pi}{2}"), t(", la nacelle partirait du point le plus haut.")];
      if (angleProche(s[0]!, 0, 0.01)) return [t("Avec "), l("\\varphi=0"), t(", la nacelle partirait de la hauteur du centre.")];
      return null;
    case "valeur":
    case "tableau": {
      const x = lireValeur(s[0] ?? "");
      if (x !== null && (x > e.A + e.b + 0.01 || x < e.b - e.A - 0.01)) return [t("Une valeur du modèle reste toujours entre le minimum et le maximum.")];
      const tt = p === "valeur" ? e.t1! : e.instants![0]!;
      const deg = e.A * Math.sin(((e.omega * tt + e.phi) * Math.PI) / 180) + e.b;
      if (x !== null && Math.abs(x - deg) < 0.02 && Math.abs(deg - f56(e, tt)) > 0.05) return [t("Ta calculatrice est en mode degré : l'argument est en radians.")];
      return null;
    }
    case "lecture":
      if (pr(s[0], e.T / 2, 0.01)) return [t("Le point le plus haut est atteint après un demi-tour seulement : un tour complet dure le double.")];
      if (pr(s[1], e.b, 0.01)) return [t("b est la hauteur du centre ; le point le plus haut est un rayon plus haut.")];
      return null;
    case "tmax":
      if (pr(s[0], e.T, 0.01)) return [t("Après un tour complet, le point est revenu en bas : il est au plus haut après un demi-tour.")];
      return null;
    case "reecrire":
      if (angleProche(s[2]!, Math.PI / 2, 0.01)) return [t("Vérifie avec t = 0 : "), l("\\sin\\dfrac{\\pi}{2}=1"), t(" placerait le point en haut ; ici, il part du bas.")];
      if (pr(s[0], -e.A, 0.005)) return [t("Prends "), l("A>0"), t(" : c'est le déphasage qui tient compte du signe moins.")];
      return null;
    case "caracteristiques":
      if (pr(s[0], -PhiDec(e), 0.05)) return [t("Vérifie le signe : "), l("\\Phi=-\\dfrac{\\varphi}{\\omega}"), t(".")];
      if (pr(s[1], e.T, 0.01)) return [t("La fréquence est l'inverse de la période : "), l("f=\\dfrac{1}{T}"), t(".")];
      return null;
    case "vitesse":
      if (pr(s[0], e.toursHeure! * 360, 0.5)) return [t("C'est la vitesse en degrés par heure : divise par 3600 pour l'avoir par seconde.")];
      if (pr(s[1], (360 * e.toursHeure!) / 3600, 0.01)) return [t("C'est la vitesse en degrés ; en radians, un tour vaut "), l("2\\pi"), t(".")];
      return null;
  }
}

// ============================================================================
// Réponses, aides
// ============================================================================

function reponse(e: E, p: Phase56): Frag[] {
  switch (p) {
    case "parametres":
      return [l(`A=${v(e.A)}`), t(" ; "), l(`b=${v(e.b)}`), t(" ; "), l(`\\omega=${omegaL(e)}${omegaApproxL(e)}`)];
    case "phi":
      return [l(`\\varphi=${piL(e.phiPi)}${exactA(e.phi, 2) ? "" : `\\approx ${nbL(e.phi, 2, true)}`}`), t(", d'où "), l(modeleL(e))];
    case "valeur":
      return [l(`f(${e.t1})${egal(f56(e, e.t1!), 2)}`)];
    case "lecture":
      return [l(`T=${e.T}`), t(" s ; "), l(`h_{\\max}=${v(e.A + e.b)}`), t(" m")];
    case "tmax":
      return [l(`t=${v(e.T / 2)}`), t(" s")];
    case "reecrire":
      return [l(`A=${v(e.A)}`), t(" ; "), l(`\\omega=${omegaL(e)}`), t(" ; "), l(`\\varphi=-\\dfrac{\\pi}{2}`), t(" ; "), l(`b=${v(e.b)}`), t(", d'où "), l(modeleL(e))];
    case "caracteristiques":
      return [l(`\\Phi=${v(PhiDec(e))}`), t(" s ; "), l(`f=\\dfrac{1}{${v(e.T)}}${egal(freq(e), 4)}`), t(" Hz")];
    case "vitesse":
      return [l(`${v((360 * e.toursHeure!) / 3600)}`), t(" degrés par seconde ; "), l(`\\omega=${omegaL(e)}${omegaApproxL(e)}`), t(" rad/s")];
    case "ab":
      return [l(`A=${v(e.A)}`), t(" ; "), l(`b=${v(e.b)}`)];
    case "tableau": {
      const [t1, t2] = e.instants!;
      return [l(`h(${t1})${egal(f56(e, t1), 2)}`), t(" m ; "), l(`h(${t2})${egal(f56(e, t2), 2)}`), t(" m")];
    }
  }
}

function aide1(e: E, p: Phase56): AideEcran {
  switch (p) {
    case "parametres":
      return { texte: [t("Amplitude et décalage vertical à partir des extrêmes, pulsation à partir de la période (cours, point 10) :")], latex: "A=\\dfrac{\\max-\\min}{2}\\qquad b=\\dfrac{\\max+\\min}{2}\\qquad \\omega=\\dfrac{2\\pi}{T}" };
    case "phi":
      return e.famille56 === "b2"
        ? { texte: [t(`Au ${e.estMax ? "maximum, le sinus vaut 1" : "minimum, le sinus vaut −1"}. En `), l("t_0"), t(", l'argument vaut donc :")], latex: `\\omega t_0+\\varphi=${e.estMax ? "" : "-"}\\dfrac{\\pi}{2}` }
        : { texte: [t("Au point le plus bas, le sinus vaut −1 : à t = 0, l'argument "), l("\\omega\\cdot 0+\\varphi"), t(" vaut donc :")], latex: "\\varphi=-\\dfrac{\\pi}{2}" };
    case "valeur":
      return { texte: [t("Remplace t dans le modèle, calculatrice en mode radian.")] };
    case "lecture":
      return { texte: [t("Le cosinus revient à la même valeur quand son argument a augmenté de "), l("2\\pi"), t(". La hauteur est la plus grande quand "), l("\\cos"), t(" vaut −1.")] };
    case "tmax":
      return { texte: [t("Le point part du bas : il est au plus haut après un demi-tour, quand l'argument du cosinus vaut "), l("\\pi"), t(".")] };
    case "reecrire":
      return { texte: [t("Utilise l'angle associé (cours, point 6) :")], latex: "-\\cos u=\\sin\\left(u-\\dfrac{\\pi}{2}\\right)" };
    case "caracteristiques":
      return { texte: [t("Le décalage horizontal et la fréquence (cours, points 8 et 10) :")], latex: "\\Phi=-\\dfrac{\\varphi}{\\omega}\\qquad f=\\dfrac{1}{T}" };
    case "vitesse":
      return { texte: [t("Un tour vaut 360°, ou "), l("2\\pi"), t(" radians, et une heure compte 3600 secondes.")] };
    case "ab":
      return { texte: [t("Le point le plus haut et le point le plus bas (sommet − diamètre) donnent :")], latex: "A=\\dfrac{\\max-\\min}{2}\\qquad b=\\dfrac{\\max+\\min}{2}" };
    case "tableau":
      return { texte: [t("Remplace t dans le modèle, calculatrice en mode radian.")] };
  }
}

function aide2(e: E, p: Phase56): AideEcran | null {
  switch (p) {
    case "parametres":
      return { texte: [t("Ici :")], latex: `A=\\dfrac{${v(e.max!)}-${e.min! < 0 ? `(${v(e.min!)})` : v(e.min!)}}{2}\\qquad b=\\dfrac{${v(e.max!)}+${e.min! < 0 ? `(${v(e.min!)})` : v(e.min!)}}{2}\\qquad\\omega=\\dfrac{2\\pi}{${e.T}}` };
    case "phi":
      return e.famille56 === "b2" ? { texte: [t("Ici, isole φ :")], latex: `\\varphi=${e.estMax ? "" : "-"}\\dfrac{\\pi}{2}-${omegaL(e)}\\cdot ${e.t0}` } : null;
    case "valeur":
      return { texte: [t("Ici :")], latex: `f(${e.t1})=${v(e.A)}\\sin\\left(${omegaL(e)}\\cdot ${e.t1}${phiTermeL(e)}\\right)+${v(e.b)}` };
    case "lecture":
      return { texte: [t("Ici, l'argument "), l(argCosL(e)), t(" augmente de "), l("2\\pi"), t(` quand t augmente de ${e.T}. Au plus haut :`)], latex: `h_{\\max}=${v(e.b)}-${v(e.A)}\\cdot(-1)` };
    case "tmax":
      return { texte: [t("Ici :")], latex: `${argCosL(e)}=\\pi` };
    case "reecrire":
      return { texte: [t("Ici :")], latex: `${v(e.b)}-${v(e.A)}\\cos\\left(${argCosL(e)}\\right)=${v(e.A)}\\sin\\left(${argCosL(e)}-\\dfrac{\\pi}{2}\\right)+${v(e.b)}` };
    case "caracteristiques":
      return { texte: [t("Ici :")], latex: `\\Phi=-\\dfrac{-\\frac{\\pi}{2}}{${omegaL(e)}}\\qquad f=\\dfrac{1}{${v(e.T)}}` };
    case "vitesse":
      return { texte: [t(`Ici, ${e.toursHeure} tours en 3600 s :`)], latex: `\\dfrac{${e.toursHeure}\\times 360}{3600}\\qquad\\dfrac{${e.toursHeure}\\times 2\\pi}{3600}` };
    case "ab":
      return { texte: [t("Ici :")], latex: `A=\\dfrac{${v(e.sommet!, 1)}-${v(e.sommet! - e.diametre!, 1)}}{2}\\qquad b=\\dfrac{${v(e.sommet!, 1)}+${v(e.sommet! - e.diametre!, 1)}}{2}` };
    case "tableau": {
      const [t1] = e.instants!;
      return { texte: [t("Ici, par exemple :")], latex: `h(${t1})=${v(e.A)}\\sin\\left(${omegaL(e)}\\cdot ${t1}-\\dfrac{\\pi}{2}\\right)+${v(e.b)}` };
    }
  }
}

// ============================================================================
// Corrigé « comme au tableau » (une lettre par écran)
// ============================================================================

const LETTRES = "abcde";
const COURS = "(cours, point 10)";

function correction(e: E): EtapeCorrection[] {
  const ph = phases(e);
  const L = (p: Phase56) => LETTRES[ph.indexOf(p)]!;
  const r: EtapeCorrection[] = [];
  if (e.famille56 === "b2") {
    const sq = L("parametres");
    const pMin = e.min! < 0 ? `(${v(e.min!)})` : v(e.min!);
    r.push(utilise(sq, [t(`Amplitude, décalage vertical et pulsation ${COURS} : `), l("A=\\dfrac{\\max-\\min}{2}"), t(", "), l("b=\\dfrac{\\max+\\min}{2}"), t(", "), l("\\omega=\\dfrac{2\\pi}{T}"), t(".")]));
    r.push(calcul(sq, [ligne(`A=\\dfrac{${v(e.max!)}-${pMin}}{2}=${v(e.A)}`), ligne(`b=\\dfrac{${v(e.max!)}+${pMin}}{2}=${v(e.b)}`), ligne(`\\omega=\\dfrac{2\\pi}{${e.T}}=${omegaL(e)}${omegaApproxL(e)}`)]));
    r.push(resultat(sq, reponse(e, "parametres")));
    r.push(piege(sq, [t("Prendre "), l("A=\\max-\\min"), t(" ou "), l("\\omega=\\dfrac{T}{2\\pi}"), t(".")]));
    const sp = L("phi");
    const cible = e.estMax ? q(1, 2) : q(-1, 2);
    const brut = qSub(cible, qMul(e.omegaPi, q(e.t0!)));
    const lp: LigneCalcul[] = [ligne(`${omegaL(e)}\\cdot ${e.t0}+\\varphi=${piL(cible)}`, e.estMax ? "au maximum, l'argument vaut π/2" : "au minimum, l'argument vaut −π/2"), ligne(`\\varphi=${piL(cible)}-${piL(qMul(e.omegaPi, q(e.t0!)))}=${piL(brut)}`)];
    if (qVal(brut) !== qVal(e.phiPi)) lp.push(ligne(`\\varphi=${piL(e.phiPi)}`, "on ajoute ou retire des tours 2π pour revenir dans ]−π ; π]"));
    r.push(utilise(sp, [t("En "), l("t_0"), t(`, le sinus vaut ${e.estMax ? "1" : "−1"} ${COURS}.`)]));
    r.push(calcul(sp, lp));
    r.push(resultat(sp, reponse(e, "phi")));
    r.push(verification(sp, [t("En "), l(`t_0=${e.t0}`), t(" : "), l(`f(${e.t0})=${v(e.A)}\\sin\\left(${piL(cible)}\\right)+${v(e.b)}=${v(e.estMax ? e.max! : e.min!)}`), t(".")]));
    const sv = L("valeur");
    const arg = e.omega * e.t1! + e.phi;
    r.push(utilise(sv, [t("On remplace t par "), l(`${e.t1}`), t(" dans le modèle (calculatrice en mode radian).")]));
    r.push(calcul(sv, [ligne(`f(${e.t1})=${v(e.A)}\\sin\\left(${omegaL(e)}\\cdot ${e.t1}${phiTermeL(e)}\\right)+${v(e.b)}`), ligne(`\\approx ${v(e.A)}\\sin(${nbL(arg, 4, true)})+${v(e.b)}`, "argument en radians"), ligne(`${egal(f56(e, e.t1!), 2)}`)]));
    r.push(resultat(sv, reponse(e, "valeur")));
    r.push(piege(sv, [t("Calculer le sinus en mode degré.")]));
    return r;
  }
  if (e.famille56 === "donnee") {
    const s1 = L("lecture");
    r.push(utilise(s1, [t("Le cosinus a pour période "), l("2\\pi"), t(" et prend ses valeurs entre −1 et 1.")]));
    r.push(calcul(s1, [ligne(`${argCosL(e)}=2\\pi\\iff t=${e.T}`, "un tour complet"), ligne(`h_{\\max}=${v(e.b)}-${v(e.A)}\\cdot(-1)=${v(e.A + e.b)}`, "quand le cosinus vaut −1")]));
    r.push(resultat(s1, reponse(e, "lecture")));
    const s2 = L("tmax");
    r.push(utilise(s2, [t("Le point part du bas ("), l("\\cos 0=1"), t(") : il est au plus haut quand le cosinus vaut −1 pour la première fois.")]));
    r.push(calcul(s2, [ligne(`${argCosL(e)}=\\pi\\iff t=${v(e.T / 2)}`, "un demi-tour")]));
    r.push(resultat(s2, reponse(e, "tmax")));
    const s3 = L("reecrire");
    r.push(utilise(s3, [t("Angle associé (cours, point 6) : "), l("-\\cos u=\\sin\\left(u-\\dfrac{\\pi}{2}\\right)"), t(".")]));
    r.push(calcul(s3, [ligne(`h(t)=${v(e.b)}-${v(e.A)}\\cos\\left(${argCosL(e)}\\right)`), ligne(`=${v(e.A)}\\sin\\left(${argCosL(e)}-\\dfrac{\\pi}{2}\\right)+${v(e.b)}`, [l("-\\cos u=\\sin\\left(u-\\frac{\\pi}{2}\\right)")])]));
    r.push(resultat(s3, reponse(e, "reecrire")));
    r.push(verification(s3, [t("En t = 0 : "), l(`${v(e.A)}\\sin\\left(-\\dfrac{\\pi}{2}\\right)+${v(e.b)}=${v(e.b - e.A)}`), t(", la hauteur du point le plus bas.")]));
    r.push(piege(s3, [t("Écrire "), l("\\varphi=\\dfrac{\\pi}{2}"), t(" : ce serait "), l("+\\cos"), t(", le point partirait du haut.")]));
    const s4 = L("caracteristiques");
    r.push(utilise(s4, [t("Décalage horizontal et fréquence (cours, points 8 et 10) : "), l("\\Phi=-\\dfrac{\\varphi}{\\omega}"), t(", "), l("f=\\dfrac{1}{T}"), t(".")]));
    r.push(calcul(s4, [ligne(`\\Phi=-\\dfrac{-\\frac{\\pi}{2}}{${omegaL(e)}}=${v(PhiDec(e))}`, "en secondes"), ligne(`f=\\dfrac{1}{${e.T}}${egal(freq(e), 4)}`, "en hertz : tours par seconde")]));
    r.push(resultat(s4, reponse(e, "caracteristiques")));
    return r;
  }
  // roue foraine
  const s1 = L("vitesse");
  const N = e.toursHeure!;
  r.push(utilise(s1, [t("Un tour vaut 360°, soit "), l("2\\pi"), t(" rad ; une heure compte 3600 s.")]));
  r.push(calcul(s1, [ligne(`\\dfrac{${N}\\times 360}{3600}=${v((360 * N) / 3600)}`, "degrés par seconde"), ligne(`\\omega=\\dfrac{${N}\\times 2\\pi}{3600}=${omegaL(e)}${omegaApproxL(e)}`, "radians par seconde"), ligne(`T=\\dfrac{3600}{${N}}=${v(e.T)}`, "durée d'un tour (s)")]));
  r.push(resultat(s1, reponse(e, "vitesse")));
  const s2 = L("ab");
  const bas = e.sommet! - e.diametre!;
  r.push(utilise(s2, [t(`Extrêmes ${COURS} : le point le plus haut et le point le plus bas (sommet − diamètre).`)]));
  r.push(calcul(s2, [ligne(`\\min=${v(e.sommet!, 1)}-${v(e.diametre!, 1)}=${v(bas, 1)}`), ligne(`A=\\dfrac{${v(e.sommet!, 1)}-${v(bas, 1)}}{2}=${v(e.A)}`, "le rayon"), ligne(`b=\\dfrac{${v(e.sommet!, 1)}+${v(bas, 1)}}{2}=${v(e.b)}`, "la hauteur du centre")]));
  r.push(resultat(s2, reponse(e, "ab")));
  r.push(piege(s2, [t("Prendre le diamètre pour l'amplitude, ou le sommet pour b.")]));
  const s3 = L("phi");
  r.push(utilise(s3, [t("Au départ, la nacelle est au point le plus bas : le sinus vaut −1.")]));
  r.push(calcul(s3, [ligne("\\omega\\cdot 0+\\varphi=-\\dfrac{\\pi}{2}"), ligne("\\varphi=-\\dfrac{\\pi}{2}")]));
  r.push(resultat(s3, reponse(e, "phi")));
  const s4 = L("tableau");
  const lt: LigneCalcul[] = [];
  for (const x of e.instants!) lt.push(ligne(`h(${x})=${v(e.A)}\\sin\\left(${omegaL(e)}\\cdot ${x}-\\dfrac{\\pi}{2}\\right)+${v(e.b)}${egal(f56(e, x), 2)}`, `angle parcouru : ${nbT((360 * N * x) / 3600, 1)}°`));
  r.push(utilise(s4, [t("On remplace t dans le modèle (calculatrice en mode radian).")]));
  r.push(calcul(s4, lt));
  r.push(resultat(s4, reponse(e, "tableau")));
  r.push(verification(s4, [t("Les hauteurs restent entre "), l(v(bas, 1)), t(" et "), l(v(e.sommet!, 1)), t(" m, et la nacelle monte pendant le premier demi-tour.")]));
  const s5 = L("caracteristiques");
  r.push(utilise(s5, [t("Décalage horizontal et fréquence (cours, points 8 et 10) : "), l("\\Phi=-\\dfrac{\\varphi}{\\omega}"), t(", "), l("f=\\dfrac{1}{T}"), t(".")]));
  r.push(calcul(s5, [ligne(`\\Phi=-\\dfrac{-\\frac{\\pi}{2}}{${omegaL(e)}}=${v(PhiDec(e))}`, "en secondes"), ligne(`f=\\dfrac{1}{${v(e.T)}}${egal(freq(e), 4)}`, "en hertz")]));
  r.push(resultat(s5, reponse(e, "caracteristiques")));
  return r;
}

export const DEFINITION_56GEN39: DefinitionEcrans<E, Phase56> = {
  phases,
  estChoix: () => false,
  mode: (e, p): ModeEcran => ({ type: "champs", champs: champs(e, p) }),
  libelle: (_e, p) => LIBELLES[p],
  consigneGenerale,
  consigne,
  aide1,
  aide2,
  diagnostiquer,
  piege: piegeEcran,
  messageIllisible: () => "Nombre non reconnu : écris un nombre comme 7, 2,5, π/12 ou 1/60 (virgule ou point). Cette saisie ne compte pas comme une tentative.",
  reponseAttendue: reponse,
  recap: (e, p) => (p === "phi" || p === "reecrire" ? [l(modeleL(e))] : reponse(e, p)),
  correction,
};

// ============================================================================
// Papier
// ============================================================================

function consignePapier(e: E): Frag[] {
  if (e.famille56 === "b2") return [t("Détermine "), l("A"), t(", "), l("b"), t(", "), l("\\omega"), t(" et "), l("\\varphi"), t(", puis calcule "), l(`f(${e.t1})`), t(" au centième.")];
  if (e.famille56 === "donnee")
    return [t("Combien de temps dure un tour ? Quelle est la hauteur maximale, atteinte après combien de secondes ? Écris "), l("h"), t(" sous la forme "), l("A\\sin(\\omega t+\\varphi)+b"), t(" ("), l("A>0"), t(", "), l("\\omega>0"), t(", "), l("\\varphi\\in\\,]-\\pi\\,;\\pi]"), t("), puis donne le décalage horizontal (en s) et la fréquence (en Hz).")];
  const [t1, t2] = e.instants!;
  return [t("Exprime la vitesse de rotation en degrés puis en radians par seconde. Détermine "), l("A"), t(", "), l("b"), t(" et "), l("\\varphi"), t(", calcule la hauteur après "), l(`${t1}`), t(" s et après "), l(`${t2}`), t(" s (au centième), puis donne le décalage horizontal (en s) et la fréquence (en Hz).")];
}

function reponseBreve(e: E): Frag[] {
  if (e.famille56 === "b2") return [l(modeleL(e)), t(" ; "), ...reponse(e, "valeur"), t(".")];
  if (e.famille56 === "donnee") return [l(`T=${e.T}`), t(" s, "), l(`h_{\\max}=${v(e.A + e.b)}`), t(" m après "), l(v(e.T / 2)), t(" s ; "), l(modeleL(e)), t(" ; "), ...reponse(e, "caracteristiques"), t(".")];
  return [...reponse(e, "vitesse"), t(" ; "), l(modeleL(e)), t(" ; "), ...reponse(e, "tableau"), t(" ; "), ...reponse(e, "caracteristiques"), t(".")];
}

const POINTS: Record<Famille56, Partial<Record<Phase56, number>>> = {
  b2: { parametres: 1.5, phi: 1.25, valeur: 1.25 },
  donnee: { lecture: 1, tmax: 0.5, reecrire: 1.5, caracteristiques: 1 },
  roueForaine: { vitesse: 0.75, ab: 0.75, phi: 0.5, tableau: 1, caracteristiques: 1 },
};

export const adaptateur56gen39Ecrans = adaptateurEcrans56<E, Phase56>({
  def: DEFINITION_56GEN39,
  titreDocument: "Modéliser une fonction sinusoïdale en contexte — Évaluation",
  nomFichierBase: "modelisation-sinusoide",
  catalogue: CATALOGUE_56,
  genererLibre: () => genererFamille56(parmi(CATALOGUE_56).id),
  genererVariante: (id) => genererFamille56(id as Famille56),
  consignePapier,
  reponseBreve,
  critere: (e, p) => ({ points: POINTS[e.famille56][p] ?? 1, critere: [t(`${LIBELLES[p]} : `), ...reponse(e, p)] }),
  erreursFrequentes: (e) => [
    { description: [t("Amplitude prise égale à "), l("\\max-\\min"), t(" ou pulsation "), l("\\dfrac{T}{2\\pi}")], cout: "−0,5, suite notée sans double pénalité" },
    ...(e.famille56 === "b2" ? [{ description: [t("Argument "), l("\\dfrac{\\pi}{2}"), t(" au minimum (ou "), l("-\\dfrac{\\pi}{2}"), t(" au maximum) pour trouver "), l("\\varphi")], cout: "−0,5" }] : []),
    ...(e.famille56 !== "b2" ? [{ description: [t("Signe de "), l("\\varphi"), t(" ou de "), l("\\Phi"), t(" inversé")], cout: "−0,5" }, { description: [t("Fréquence prise égale à la période")], cout: "0 pt sur la fréquence" }] : []),
    { description: [t("Calculatrice en mode degré")], cout: "−0,5" },
  ],
  reponsesAcceptees: () => [[t("Toute valeur de "), l("\\varphi"), t(" égale à 2π près ; valeurs exactes ou arrondies au centième")], [t("Fréquence écrite en fraction (par exemple "), l("\\dfrac{1}{90}"), t(")")]],
  criteres: (e) => (e.famille56 === "b2" ? { methode: 1, piege: 1, nombres: 1 } : e.famille56 === "donnee" ? { methode: 1, piege: 0, nombres: 1, lectures: ["lecture", "tmax"] } : { methode: 1, piege: 0, nombres: 1 }),
  profil: (e) => ({ casParticulier: null, forme: `56-${e.famille56}`, calcul: "calculatrice" }),
});
