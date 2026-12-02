import { parmi, pileOuFace } from "../communOndes/outilsOndes";

/**
 * `56gen48` — « Le son : période, fréquence et longueur d'onde » (5e (6h), « Fonctions trigonométriques », point 11
 * `ondes-marees`, exercice 15 du manuel — longueur d'onde notée λ et période T, à l'inverse du manuel qui écrit T
 * et p). Couche A : types et générateur (`Math.random()` seul, pour `?code=`). Vitesse du son dans l'air : 344 m/s.
 *
 * Variantes : `lireCourbe` (pression p(t) d'un son sur un quadrillage en ms et Pa : T, f = 1/T, λ = 344·T,
 * p(t) = A sin(2πft)) ; `deuxSons` (deux courbes : périodes, fréquences, le plus aigu — tiré à parts égales AVANT
 * les nombres, l'autre son toujours plus FORT ou plus faible au hasard —, longueurs d'onde) ; `frequence` (f donnée :
 * T, λ, ω, comparaison avec un son de période donnée) ; `longueurOnde` (λ donnée : T, f, ω, comparaison avec un
 * son de fréquence donnée). Périodes lues sur des lignes du quadrillage ; fréquences entières.
 */

export const VITESSE_SON = 344;

export type VarianteSon = "lireCourbe" | "deuxSons" | "frequence" | "longueurOnde";

export interface SonPur {
  /** Période en millisecondes. */
  Tms: number;
  /** Amplitude de la pression (Pa) — figures. */
  A: number;
}

export interface ExerciceSon {
  variante: VarianteSon;
  /** Un son (lireCourbe, frequence, longueurOnde) ou deux (deuxSons : A puis B). */
  sons: SonPur[];
  /** Quadrillage : ms par carreau, Pa par carreau, nombre de carreaux en t. */
  pasMs: number;
  pasPa: number;
  nx: number;
  /** deuxSons : indice du son le plus aigu (0 = A, 1 = B). */
  aigu: 0 | 1;
  /** frequence / longueurOnde : second son, comparé au premier. */
  second: { Tms: number } | null;
  /** frequence / longueurOnde : le premier son est-il le plus aigu ? */
  premierPlusAigu: boolean;
  cleCollecteur: string;
}

export const CATALOGUE_VARIANTES: { id: VarianteSon; label: string }[] = [
  { id: "lireCourbe", label: "Lire la période sur la courbe de pression, puis f, λ et p(t)" },
  { id: "deuxSons", label: "Deux sons sur le même graphique : lequel est le plus aigu ?" },
  { id: "frequence", label: "Fréquence donnée : T, λ, ω et comparaison" },
  { id: "longueurOnde", label: "Longueur d'onde donnée : T, f, ω et comparaison" },
];

export const frequenceDe = (Tms: number) => 1000 / Tms;
export const periodeS = (Tms: number) => Tms / 1000;
export const lambdaDe = (Tms: number) => (VITESSE_SON * Tms) / 1000;

/** (ms par carreau, carreaux par période) : périodes dont la fréquence 1000/T est entière. */
const PAS_ET_K: [number, number][] = [
  [0.1, 5],
  [0.1, 8],
  [0.2, 5],
  [0.25, 4],
  [0.25, 5],
  [0.25, 8],
  [0.5, 4],
  [0.5, 5],
  [0.5, 8],
  [1, 4],
  [1, 5],
  [1, 8],
  [2, 4],
  [2, 5],
  [0.5, 10],
  [1, 10],
];
const AMPLITUDES: [number, number][] = [
  [0.2, 0.1],
  [0.3, 0.1],
  [0.4, 0.1],
  [0.4, 0.2],
  [0.6, 0.2],
  [1, 0.5],
  [1.5, 0.5],
  [2, 0.5],
  [3, 1],
];
/** Périodes (ms) des sons « donnés » : fréquences entières, de 100 Hz à 4 000 Hz. */
const PERIODES_DONNEES = [0.4, 0.5, 0.8, 1, 1.25, 1.6, 2, 2.5, 4, 5, 6.25, 8, 10];

const arr = (x: number) => Math.round(x * 1e9) / 1e9;

function construireLire(): ExerciceSon {
  const [pasMs, k] = parmi(PAS_ET_K);
  const [A, pasPa] = parmi(AMPLITUDES);
  const Tms = arr(pasMs * k);
  const nx = Math.min(24, Math.max(12, Math.ceil(2.4 * k)));
  return { variante: "lireCourbe", sons: [{ Tms, A }], pasMs, pasPa, nx, aigu: 0, second: null, premierPlusAigu: true, cleCollecteur: `lireCourbe/T${Tms}` };
}

function construireDeux(): ExerciceSon {
  // Verdict tiré AVANT les nombres.
  const aigu: 0 | 1 = pileOuFace() ? 0 : 1;
  const pasMs = parmi([0.25, 0.5, 1]);
  const paires: [number, number][] = [
    [4, 5],
    [4, 8],
    [5, 8],
    [4, 10],
    [5, 10],
    [8, 10],
  ];
  const [kCourt, kLong] = parmi(paires);
  const pasPa = parmi([0.1, 0.2, 0.5]);
  // Amplitudes en carreaux, toujours différentes (plus fort ≠ plus aigu), indépendantes du verdict.
  const [ka, kb] = pileOuFace() ? [2, 3] : [3, 2];
  const kA = aigu === 0 ? kCourt : kLong;
  const kB = aigu === 0 ? kLong : kCourt;
  const sons: SonPur[] = [
    { Tms: arr(pasMs * kA), A: arr(ka * pasPa) },
    { Tms: arr(pasMs * kB), A: arr(kb * pasPa) },
  ];
  return { variante: "deuxSons", sons, pasMs, pasPa, nx: Math.min(24, Math.max(16, Math.ceil(2.2 * kLong))), aigu, second: null, premierPlusAigu: aigu === 0, cleCollecteur: `deuxSons/aigu${aigu}` };
}

function construireCalcul(variante: "frequence" | "longueurOnde"): ExerciceSon {
  const premierPlusAigu = pileOuFace();
  for (;;) {
    const T1 = parmi(PERIODES_DONNEES);
    const T2 = parmi(PERIODES_DONNEES);
    if (T1 === T2 || T1 < T2 !== premierPlusAigu) continue;
    // Écart d'au moins 20 % : la comparaison se décide sans hésiter sur les arrondis.
    if (Math.max(T1, T2) / Math.min(T1, T2) < 1.2) continue;
    return {
      variante,
      sons: [{ Tms: T1, A: 1 }],
      pasMs: 1,
      pasPa: 1,
      nx: 0,
      aigu: 0,
      second: { Tms: T2 },
      premierPlusAigu,
      cleCollecteur: `${variante}/${premierPlusAigu ? "premier" : "second"}`,
    };
  }
}

export function construireAvecVarianteId(id: string): ExerciceSon {
  switch (id) {
    case "deuxSons":
      return construireDeux();
    case "frequence":
      return construireCalcul("frequence");
    case "longueurOnde":
      return construireCalcul("longueurOnde");
    default:
      return construireLire();
  }
}

export function genererExerciceSon(): ExerciceSon {
  return construireAvecVarianteId(parmi(CATALOGUE_VARIANTES).id);
}

