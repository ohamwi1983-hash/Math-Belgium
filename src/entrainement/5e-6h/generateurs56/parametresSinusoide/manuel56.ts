import type { AideEcran, DefinitionEcrans, Frag, ModeEcran } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { StatutVerification } from "../../../5e-4h/moteur/statutVerification";
import type { EtapeCorrection, ProfilInstance } from "../../../export/genererFeuilleExercices";
import { calcul, ligne, piege, resultat, utilise } from "../../../export/corrigeTableau";
import { div, mul, neg, piLatex, rat, ratLatex, val, type Rat } from "../../../5e-4h/moteur5e/trigExact";
import { adaptateurEcrans56 } from "../../commun56/adaptateurEcrans56";
import { choisir56, estDecimaleSeule, lireT56, statutT56 } from "../communTrigo56";
import { correctionScindee } from "../../commun56/scissionEcrans56";

/**
 * 56gen34, variante AJOUTÉE EN FIN de catalogue « Expressions du manuel » (manuel 5e (6h), synthèse 8,
 * exercices 4 et 8) : la fonction est écrite comme dans le manuel, l'élève la traduit dans la notation du
 * cours A sin(ωx + φ) + b, puis donne amplitude, période, fréquence et décalage horizontal Φ = −φ/ω.
 * Quatre écritures tirées au hasard :
 * - « factorisee » : a sin(b(x + c/b)) + d (ex. 3 sin(2(x + π/8)) − 1) ;
 * - « omegaPi » : ω multiple de π (sin(2πx + π/2), sin(πx/2 − π/3)) — période et Φ sans π ;
 * - « racine » : A = −√2 ou −√3 (retournement), amplitude √2 ;
 * - « decalePi » : A sin(π(x − h)/m) + b (ex. 2 sin(π(x − 1)/12)).
 * φ n'est jamais nul (Φ toujours demandé) ; φ dans ]−π ; π].
 */

export type FormeManuel = "factorisee" | "omegaPi" | "racine" | "decalePi";
export type PhaseManuel = "forme" | "amplitude" | "periode" | "frequence" | "decalage";

/** Nombre c·π^p (p = 0 ou 1). */
interface NombrePi {
  c: Rat;
  pi: 0 | 1;
}

export interface ExerciceManuel {
  famille56: "manuel";
  forme: FormeManuel;
  /** A = signe · (coefA ou √racineA). */
  signeA: 1 | -1;
  coefA: Rat;
  racineA: number | null;
  omega: NombrePi;
  /** φ = coefficient de π. */
  phi: Rat;
  b: number;
}

export const CATALOGUE_MANUEL = [{ id: "manuel", label: "Expressions du manuel : a sin(b(x + c/b)) + d, ω en π, A = −√2…" }];

export function estManuel(x: unknown): x is ExerciceManuel {
  return !!x && (x as ExerciceManuel).famille56 === "manuel";
}

const PHIS: Rat[] = [rat(1, 2), rat(-1, 2), rat(1, 3), rat(-1, 3), rat(1, 4), rat(-1, 4), rat(1, 6), rat(-1, 6), rat(2, 3), rat(-2, 3), rat(3, 4), rat(-3, 4), rat(5, 6), rat(-5, 6)];

export function genererManuel(forme?: FormeManuel): ExerciceManuel {
  const f = forme ?? choisir56<FormeManuel>(["factorisee", "omegaPi", "racine", "decalePi"]);
  const b = choisir56([-3, -2, -1, 0, 1, 2, 3]);
  if (f === "factorisee") {
    const w = choisir56([rat(2), rat(3), rat(4), rat(1, 2)]);
    // φ = ω · s : décalage s = φ/ω « propre » et φ dans ]−π ; π].
    const phi = choisir56(PHIS.filter((p) => Math.abs(val(p)) <= 1));
    return { famille56: "manuel", forme: f, signeA: Math.random() < 0.3 ? -1 : 1, coefA: choisir56([rat(1), rat(2), rat(3), rat(1, 2), rat(5)]), racineA: null, omega: { c: w, pi: 0 }, phi, b };
  }
  if (f === "omegaPi") {
    const q = choisir56([rat(2), rat(1), rat(1, 2), rat(1, 3), rat(1, 4), rat(3, 2), rat(1, 6)]);
    return { famille56: "manuel", forme: f, signeA: 1, coefA: choisir56([rat(1), rat(2), rat(3), rat(4)]), racineA: null, omega: { c: q, pi: 1 }, phi: choisir56(PHIS.filter((p) => p.d !== 1 && Math.abs(val(p)) <= 0.5)), b };
  }
  if (f === "racine") {
    return { famille56: "manuel", forme: f, signeA: Math.random() < 0.8 ? -1 : 1, coefA: rat(1), racineA: choisir56([2, 3]), omega: { c: choisir56([rat(1), rat(2), rat(3)]), pi: 0 }, phi: choisir56(PHIS), b };
  }
  const m = choisir56([2, 3, 4, 6, 12]);
  const h = choisir56([-3, -2, -1, 1, 2, 3]);
  // ω = π/m, φ = −πh/m dans ]−π ; π] : −m ≤ h < m.
  const hh = m === 2 ? choisir56([-2, -1, 1]) : m === 3 ? choisir56([-3, -2, -1, 1, 2]) : h;
  return { famille56: "manuel", forme: "decalePi", signeA: 1, coefA: choisir56([rat(1), rat(2), rat(3), rat(5)]), racineA: null, omega: { c: rat(1, m), pi: 1 }, phi: rat(-hh, m), b };
}

const t = tx;
const l = lx;
const valA = (e: ExerciceManuel) => e.signeA * (e.racineA ? Math.sqrt(e.racineA) : val(e.coefA));
const valOmega = (e: ExerciceManuel) => val(e.omega.c) * (e.omega.pi ? Math.PI : 1);
const valPhi = (e: ExerciceManuel) => val(e.phi) * Math.PI;
const valT = (e: ExerciceManuel) => (2 * Math.PI) / Math.abs(valOmega(e));
/** T = 2π/ω : sans π si ω contient π. */
const T = (e: ExerciceManuel): NombrePi => (e.omega.pi ? { c: div(rat(2), e.omega.c), pi: 0 } : { c: div(rat(2), e.omega.c), pi: 1 });
/** Φ = −φ/ω. */
const Phi = (e: ExerciceManuel): NombrePi => (e.omega.pi ? { c: neg(div(e.phi, e.omega.c)), pi: 0 } : { c: neg(div(e.phi, e.omega.c)), pi: 1 });
const valNP = (x: NombrePi) => val(x.c) * (x.pi ? Math.PI : 1);
const npL = (x: NombrePi) => (x.pi ? piLatex(x.c) : ratLatex(x.c));

function aAbsL(e: ExerciceManuel): string {
  return e.racineA ? `\\sqrt{${e.racineA}}` : ratLatex(e.coefA);
}
const aL = (e: ExerciceManuel) => `${e.signeA < 0 ? "-" : ""}${aAbsL(e)}`;
/** Coefficient devant « \sin » : « » pour 1, « - » pour −1. */
function devantSin(e: ExerciceManuel): string {
  if (!e.racineA && e.coefA.n === 1 && e.coefA.d === 1) return e.signeA < 0 ? "-" : "";
  return aL(e);
}
const bTerme = (b: number) => (b === 0 ? "" : b > 0 ? `+${b}` : `${b}`);
/** Terme « + φ » en LaTeX. */
const terme = (c: Rat, piOui = true) => (c.n === 0 ? "" : `${c.n < 0 ? "-" : "+"}${piOui ? piLatex(rat(Math.abs(c.n), c.d)) : ratLatex(rat(Math.abs(c.n), c.d))}`);
function omegaXL(e: ExerciceManuel): string {
  const c = e.omega.c;
  if (!e.omega.pi) return `${c.d === 1 ? (c.n === 1 ? "" : c.n) : ratLatex(c)}x`;
  if (c.d === 1) return `${c.n === 1 ? "" : c.n}\\pi x`;
  return `\\dfrac{${c.n === 1 ? "" : c.n}\\pi x}{${c.d}}`;
}

/** Écriture « du manuel » de f. */
export function expressionManuel(e: ExerciceManuel): string {
  const s = devantSin(e);
  if (e.forme === "factorisee") {
    const sh = div(e.phi, e.omega.c); // x + φ/ω
    const w = e.omega.c.d === 1 ? String(e.omega.c.n) : ratLatex(e.omega.c);
    return `f(x)=${s}\\sin\\left(${w}\\left(x${terme(sh)}\\right)\\right)${bTerme(e.b)}`;
  }
  if (e.forme === "decalePi") {
    const m = e.omega.c.d;
    const h = -e.phi.n * (m / e.phi.d); // φ = −πh/m
    return `f(x)=${s}\\sin\\left(\\dfrac{\\pi(x${h > 0 ? "-" : "+"}${Math.abs(h)})}{${m}}\\right)${bTerme(e.b)}`;
  }
  return `f(x)=${s}\\sin\\left(${omegaXL(e)}${terme(e.phi)}\\right)${bTerme(e.b)}`;
}

function consigneGenerale(e: ExerciceManuel): Frag[] {
  return [t("On donne la fonction "), l(expressionManuel(e)), t(". Dans le cours, on l'écrit "), l("f(x)=A\\sin(\\omega x+\\varphi)+b"), t(".")];
}

function consigne(_e: ExerciceManuel, p: PhaseManuel): Frag[] {
  switch (p) {
    case "forme":
      return [t("Donne A, "), l("\\omega"), t(", "), l("\\varphi"), t(" et b (valeurs exactes).")];
    case "amplitude":
      return [t("Donne l'amplitude de f.")];
    case "periode":
      return [t("Donne la période T de f (valeur exacte).")];
    case "frequence":
      return [t("Donne la fréquence de f, c'est-à-dire le nombre de périodes par unité de x (valeur exacte).")];
    case "decalage":
      return [t("Donne le décalage horizontal "), l("\\Phi"), t(" de la courbe par rapport à celle de "), l("x\\mapsto A\\sin(\\omega x)+b"), t(" (valeur exacte).")];
  }
}

function mode(_e: ExerciceManuel, p: PhaseManuel): ModeEcran {
  if (p === "forme")
    return {
      type: "champs",
      champs: [
        { label: "A", labelLatex: "A=", placeholder: "ex : −√7 ou -sqrt(7)" },
        { label: "ω", labelLatex: "\\omega=", placeholder: "ex : 5π/7 ou 5pi/7" },
        { label: "φ", labelLatex: "\\varphi=", placeholder: "ex : −2π/7 ou -2pi/7" },
        { label: "b", labelLatex: "b=", placeholder: "ex : 7" },
      ],
    };
  const c = { amplitude: ["amplitude", "\\text{amplitude}=", "ex : 7/3"], periode: ["T", "T=", "ex : 7π ou 7pi"], frequence: ["fréquence", "f=", "ex : 2/7"], decalage: ["Φ", "\\Phi=", "ex : −5π/7 ou -5pi/7"] }[p];
  return { type: "champs", champs: [{ label: c[0], labelLatex: c[1], placeholder: c[2] }] };
}

function cibles(e: ExerciceManuel, p: PhaseManuel): number[] {
  switch (p) {
    case "forme":
      return [valA(e), valOmega(e), valPhi(e), e.b];
    case "amplitude":
      return [Math.abs(valA(e))];
    case "periode":
      return [valT(e)];
    case "frequence":
      return [1 / valT(e)];
    case "decalage":
      return [valNP(Phi(e))];
  }
}

function diagnostiquer(e: ExerciceManuel, p: PhaseManuel, v: string[]): StatutVerification[] {
  return cibles(e, p).map((c, i) => statutT56(v[i] ?? "", c));
}

function approchee(e: ExerciceManuel, p: PhaseManuel, v: string[]): string | null {
  const cs = cibles(e, p);
  for (let i = 0; i < cs.length; i++) {
    if (!estDecimaleSeule(v[i] ?? "")) continue;
    const x = lireT56(v[i]);
    if (x !== null && Math.abs(x - cs[i]) > 1e-9 && Math.abs(x - cs[i]) < 0.01 * Math.max(1, Math.abs(cs[i]))) return "C'est une valeur approchée : la valeur exacte est demandée (fraction, π ou racine carrée). Cette saisie ne compte pas comme une tentative.";
  }
  return null;
}

function piegeManuel(e: ExerciceManuel, p: PhaseManuel, v: string[]): Frag[] | null {
  const x = lireT56(v[0]);
  if (p === "forme") {
    const ph = lireT56(v[2] ?? "");
    if (e.forme === "factorisee" && ph !== null && Math.abs(ph - valPhi(e) / valOmega(e)) < 1e-9) return [t("Développe "), l(`${e.omega.c.d === 1 ? e.omega.c.n : ratLatex(e.omega.c)}\\left(x${terme(div(e.phi, e.omega.c))}\\right)`), t(" : "), l("\\varphi"), t(" est le terme constant obtenu.")];
    if (e.forme === "decalePi" && ph !== null && Math.abs(ph + valPhi(e) / valOmega(e)) < 1e-9) return [t("Distribue "), l("\\dfrac{\\pi}{" + e.omega.c.d + "}"), t(" sur "), l("(x-h)"), t(" : "), l("\\varphi=-\\dfrac{\\pi h}{m}"), t(".")];
    if (x !== null && Math.abs(x + valA(e)) < 1e-9 && valA(e) < 0) return [t("Le signe « − » devant le sinus fait partie de A.")];
    return null;
  }
  if (x === null) return null;
  if (p === "amplitude" && Math.abs(x - valA(e)) < 1e-9 && valA(e) < 0) return [t("Une amplitude est positive : c'est "), l("|A|"), t(". Le signe de A indique un retournement.")];
  if (p === "periode" && Math.abs(x - 2 * Math.PI * Math.abs(valOmega(e))) < 1e-9) return [l("T=\\dfrac{2\\pi}{|\\omega|}"), t(" : divise "), l("2\\pi"), t(" par "), l("\\omega"), t(".")];
  if (p === "frequence" && Math.abs(x - valT(e)) < 1e-9) return [t("La fréquence est l'inverse de la période : "), l("f=\\dfrac{1}{T}"), t(".")];
  if (p === "decalage" && Math.abs(x + valNP(Phi(e))) < 1e-9) return [t("Attention au signe : "), l("\\Phi=-\\dfrac{\\varphi}{\\omega}"), t(".")];
  if (p === "decalage" && Math.abs(x - valPhi(e)) < 1e-9) return [l("\\varphi"), t(" n'est pas le décalage : divise par "), l("\\omega"), t(" (et change le signe).")];
  return null;
}

function reponseAttendue(e: ExerciceManuel, p: PhaseManuel): Frag[] {
  switch (p) {
    case "forme":
      return [l(`A=${aL(e)}`), t(" ; "), l(`\\omega=${npL(e.omega)}`), t(" ; "), l(`\\varphi=${piLatex(e.phi)}`), t(" ; "), l(`b=${e.b}`)];
    case "amplitude":
      return [t("amplitude "), l(aAbsL(e)), ...(e.signeA < 0 ? [t(" (A < 0 : courbe retournée)")] : [])];
    case "periode":
      return [l(`T=${npL(T(e))}`)];
    case "frequence": {
      const f = T(e);
      return [l(`f=\\dfrac{1}{T}=${f.pi ? `\\dfrac{${f.c.d}}{${f.c.n === 1 ? "" : f.c.n}\\pi}` : ratLatex(div(rat(1), f.c))}`)];
    }
    case "decalage":
      return [l(`\\Phi=-\\dfrac{\\varphi}{\\omega}=${npL(Phi(e))}`)];
  }
}

function aide1(e: ExerciceManuel, p: PhaseManuel): AideEcran {
  switch (p) {
    case "forme":
      return e.forme === "factorisee" || e.forme === "decalePi"
        ? { texte: [t("Développe l'argument du sinus pour l'écrire "), l("\\omega x+\\varphi"), t(". Correspondance avec le manuel : a ↔ A, b ↔ ω, c ↔ φ, d ↔ b.")] }
        : { texte: [t("Lis chaque nombre à sa place dans "), l("A\\sin(\\omega x+\\varphi)+b"), t(". Le coefficient de x peut contenir π.")] };
    case "amplitude":
      return { texte: [t("L'amplitude est la moitié de l'écart entre maximum et minimum :")], latex: "\\text{amplitude}=|A|" };
    case "periode":
      return { texte: [t("La courbe se répète quand "), l("\\omega x"), t(" augmente de "), l("2\\pi"), t(" :")], latex: "T=\\dfrac{2\\pi}{|\\omega|}" };
    case "frequence":
      return { texte: [t("Nombre de périodes dans une unité de x :")], latex: "f=\\dfrac{1}{T}" };
    case "decalage":
      return { texte: [t("Mets "), l("\\omega"), t(" en évidence : "), l("\\omega x+\\varphi=\\omega(x-\\Phi)"), t(".")], latex: "\\Phi=-\\dfrac{\\varphi}{\\omega}" };
  }
}

function aide2(e: ExerciceManuel, p: PhaseManuel): AideEcran | null {
  switch (p) {
    case "forme":
      return { texte: [t("Écrit avec la notation du cours :")], latex: `f(x)=${devantSin(e)}\\sin\\left(\\omega x+\\varphi\\right)${bTerme(e.b)}\\quad\\text{avec}\\quad\\omega x+\\varphi=\\ldots` };
    case "amplitude":
      return { texte: [t("Ici "), l(`A=${aL(e)}`), t(".")] };
    case "periode":
      return { texte: [t("Ici :")], latex: `T=\\dfrac{2\\pi}{${npL(e.omega)}}` };
    case "frequence":
      return { texte: [t("Ici "), l(`T=${npL(T(e))}`), t(".")] };
    case "decalage":
      return { texte: [t("Ici :")], latex: `\\Phi=-\\dfrac{${piLatex(e.phi)}}{${npL(e.omega)}}` };
  }
}

function correction(e: ExerciceManuel): EtapeCorrection[] {
  const dev: string[] = [];
  if (e.forme === "factorisee") dev.push(`${e.omega.c.d === 1 ? e.omega.c.n : ratLatex(e.omega.c)}\\left(x${terme(div(e.phi, e.omega.c))}\\right)=${omegaXL(e)}${terme(e.phi)}`);
  if (e.forme === "decalePi") dev.push(`\\dfrac{\\pi(x${expressionManuel(e).includes("(x-") ? "-" : "+"}${Math.abs(-e.phi.n * (e.omega.c.d / e.phi.d))})}{${e.omega.c.d}}=${omegaXL(e)}${terme(e.phi)}`);
  const f = T(e);
  return [
    utilise("a", [t("Correspondance avec le manuel : a ↔ A, b ↔ ω, c ↔ φ, d ↔ b.")]),
    ...(dev.length ? [calcul("a", dev.map((d) => ligne(d)), [t("On développe l'argument :")])] : []),
    resultat("a", reponseAttendue(e, "forme")),
    calcul("b", [ligne(`\\text{amplitude}=|${aL(e)}|=${aAbsL(e)}`)]),
    ...(e.signeA < 0 ? [piege("b", [t("Donner une amplitude négative : A < 0 signifie que la courbe est retournée.")])] : []),
    calcul("c", [ligne(`T=\\dfrac{2\\pi}{${npL(e.omega)}}=${npL(f)}`)]),
    calcul("d", [ligne(`f=\\dfrac{1}{${npL(f)}}=${reponseAttendue(e, "frequence")[0].valeur.replace(/^f=\\dfrac\{1\}\{T\}=/, "")}`)]),
    calcul("e", [ligne(`\\Phi=-\\dfrac{\\varphi}{\\omega}=-\\dfrac{${piLatex(e.phi)}}{${npL(e.omega)}}=${npL(Phi(e))}`)]),
    piege("e", [t("Prendre "), l("\\varphi"), t(" pour le décalage, ou oublier le signe « − ».")]),
  ];
}

export const DEFINITION_MANUEL: DefinitionEcrans<ExerciceManuel, PhaseManuel> = {
  phases: () => ["forme", "amplitude", "periode", "frequence", "decalage"],
  estChoix: () => false,
  mode,
  libelle: (_e, p) => ({ forme: "Notation du cours", amplitude: "Amplitude", periode: "Période", frequence: "Fréquence", decalage: "Décalage horizontal Φ" })[p],
  consigneGenerale,
  consigne,
  approchee,
  aide1,
  aide2,
  diagnostiquer,
  piege: piegeManuel,
  messageIllisible: () => "Écris une valeur exacte, comme −√2, π/2, 1/4 ou 3. Cette saisie ne compte pas comme une tentative.",
  reponseAttendue,
  recap: (e, p) => reponseAttendue(e, p),
  correction,
};

/** Profil de la variante « manuel » : mêmes marqueurs d'absence que la copie de 5gen8 (`PARAMETRES_SINUSOIDE`) —
 * avant le 10/12/2026 il rendait toujours « complet » et une case décochée du panneau n'écartait pas ces instances
 * (audit « exercices bidons »). φ n'est jamais nul ici (`PHIS`) : jamais « sans-dephasage ». Exporté pour l'appli
 * (tirages neufs sans cas particulier). */
export function profilManuel(e: ExerciceManuel): ProfilInstance {
  const marqueurs = [
    e.racineA === null && e.coefA.n === e.coefA.d && "amplitude-1",
    e.omega.pi === 0 && e.omega.c.n === e.omega.c.d && "pulsation-1",
    e.b === 0 && "sans-decalage-vertical",
  ].filter((m): m is string => !!m);
  return { casParticulier: marqueurs.length ? marqueurs.join("+") : null, forme: e.forme, calcul: "exacte" };
}

export const adaptateurManuel = adaptateurEcrans56<ExerciceManuel, PhaseManuel>({
  def: DEFINITION_MANUEL,
  titreDocument: "Paramètres d'une fonction sinusoïdale — Évaluation",
  nomFichierBase: "parametres-sinusoide-manuel",
  catalogue: CATALOGUE_MANUEL,
  genererLibre: () => genererManuel(),
  genererVariante: () => genererManuel(),
  consignePapier: () => [t("Écris f sous la forme "), l("A\\sin(\\omega x+\\varphi)+b"), t(", puis donne son amplitude, sa période, sa fréquence et son décalage horizontal "), l("\\Phi"), t(" (valeurs exactes).")],
  reponseBreve: (e) => DEFINITION_MANUEL.phases(e).flatMap((p, i) => [...(i > 0 ? [t(" ; ")] : []), ...reponseAttendue(e, p)]),
  critere: (e, p) => ({ points: p === "forme" ? 1.5 : p === "decalage" ? 1 : 0.5, critere: reponseAttendue(e, p) }),
  erreursFrequentes: () => [
    { description: [l("\\varphi"), t(" lu sans développer l'argument (forme a sin(b(x + c/b)) + d)")], cout: "0 pt sur φ, suite notée sans double pénalité" },
    { description: [t("Amplitude négative"), l("\\ (A<0)")], cout: "0 pt sur l'amplitude" },
    { description: [t("Fréquence confondue avec la période")], cout: "0 pt sur la fréquence" },
  ],
  criteres: (e) => ({ methode: 0, piege: e.forme === "omegaPi" ? 0 : 1, nombres: 0 }),
  profil: profilManuel,
});

// Contrôle interne (développement) : φ toujours dans ]−π ; π] et non nul.
export function phiValide(e: ExerciceManuel): boolean {
  const v = val(e.phi);
  return v !== 0 && v > -1 && v <= 1 && Math.abs(valNP(Phi(e)) + valPhi(e) / valOmega(e)) < 1e-9 && Number.isFinite(val(mul(e.phi, rat(1))));
}

// --- Écrans « voie 1 » (lot 1 du 05/12/2026, `.claude/rules/saisie-reponses.md`) ----------------------------------
// La copie de 5gen8 demande UN paramètre par écran (« Amplitude = », « ω = », « φ = », « b = ») : la phase « forme »
// (A, ω, φ, b) est scindée en quatre écrans POUR L'ÉCRAN seulement. Le papier garde `DEFINITION_MANUEL` (mêmes
// étapes, même barème, mêmes consignes) ; vérification, aides et corrigé viennent des mêmes fonctions.

export const APPROCHEE_EXACTE_MANUEL = "C'est une valeur approchée : on demande la valeur exacte (fraction, π ou racine carrée, par exemple 5pi/7 ou −sqrt(7)). Cette saisie ne compte pas comme une tentative.";
export type PhaseManuelEcran = "formeA" | "formeOmega" | "formePhi" | "formeB" | Exclude<PhaseManuel, "forme">;
const SOUS_FORME = ["formeA", "formeOmega", "formePhi", "formeB"] as const;
const indexForme = (p: PhaseManuelEcran) => SOUS_FORME.indexOf(p as (typeof SOUS_FORME)[number]);
const origine = (p: PhaseManuelEcran): PhaseManuel => (indexForme(p) >= 0 ? "forme" : (p as PhaseManuel));

/** Valeurs à transmettre à la définition d'origine pour l'écran `p` (les autres paramètres laissés vides). */
function versForme(p: PhaseManuelEcran, v: string[]): string[] {
  const i = indexForme(p);
  return i < 0 ? v : SOUS_FORME.map((_, j) => (j === i ? (v[0] ?? "") : ""));
}

export const DEFINITION_MANUEL_ECRAN: DefinitionEcrans<ExerciceManuel, PhaseManuelEcran> = {
  phases: () => [...SOUS_FORME, "amplitude", "periode", "frequence", "decalage"],
  estChoix: () => false,
  mode: (e, p) => {
    const i = indexForme(p);
    const m = mode(e, origine(p));
    return i >= 0 && m.type === "champs" ? { type: "champs", champs: [m.champs[i]] } : m;
  },
  libelle: (e, p) => (indexForme(p) >= 0 ? ["Coefficient A", "Pulsation ω", "Déphasage φ", "Décalage vertical b"][indexForme(p)] : DEFINITION_MANUEL.libelle(e, origine(p))),
  consigneGenerale,
  consigne: (e, p) => consigne(e, origine(p)),
  approchee: (e, p, v) => {
    const i = indexForme(p);
    if (i < 0) return approchee(e, origine(p), v);
    const c = cibles(e, "forme")[i];
    if (!estDecimaleSeule(v[0] ?? "")) return null;
    const x = lireT56(v[0]);
    return x !== null && Math.abs(x - c) > 1e-9 && Math.abs(x - c) < 0.01 * Math.max(1, Math.abs(c)) ? APPROCHEE_EXACTE_MANUEL : null;
  },
  aide1: (e, p) => aide1(e, origine(p)),
  aide2: (e, p) => aide2(e, origine(p)),
  diagnostiquer: (e, p, v) => {
    const i = indexForme(p);
    return i < 0 ? diagnostiquer(e, origine(p), v) : [statutT56(v[0] ?? "", cibles(e, "forme")[i])];
  },
  piege: (e, p, v) => {
    const i = indexForme(p);
    if (i < 0) return piegeManuel(e, origine(p), v);
    if (i === 1) return null;
    if (i === 3) return null;
    // A (i = 0) : signe ; φ (i = 2) : argument non développé — même texte que l'écran regroupé.
    return piegeManuel(e, "forme", i === 0 ? versForme(p, v) : ["", "", v[0] ?? "", ""]);
  },
  messageIllisible: (e, p) => DEFINITION_MANUEL.messageIllisible(e, origine(p)),
  reponseAttendue: (e, p) => {
    const i = indexForme(p);
    if (i < 0) return reponseAttendue(e, origine(p));
    return [[l(`A=${aL(e)}`)], [l(`\\omega=${npL(e.omega)}`)], [l(`\\varphi=${piLatex(e.phi)}`)], [l(`b=${e.b}`)]][i];
  },
  recap: (e, p) => DEFINITION_MANUEL_ECRAN.reponseAttendue(e, p),
  correction: (e) => correctionScindee(correction(e), [4, 1, 1, 1, 1]),
};
