// Copie 5e (6h) de `5e-4h/generateurs5e/relevesSinusoide/index.ts` (56gen41 ← 5gen57, chantier D2 du 02/12/2026) — copiée pour que les deux années puissent diverger.
import type { EcartReleve, ExerciceRelevesSinusoide, Indice24h, LigneReleve, VarianteReleves } from "./core/relevesSinusoide";
import { heureMinutesT } from "../../../5e-4h/ui5e/nombresTrigo";

export type IdVarianteReleves = VarianteReleves;

/**
 * Couche A — générateur de `56gen41` « Modéliser des relevés réels par une sinusoïde » (copie enrichie de
 * 5gen57). `Math.random()` seul (`?code=`). Ordres de grandeur réels (sources non citées, valeurs arrondies) :
 * - marée semi-diurne : 12 h 24 min entre deux pleines mers ; mer du Nord (pleine mer 4,2–5 m, basse mer
 *   0,3–1 m), côte bretonne (pleine mer 10,5–12,5 m, basse mer 1–2,5 m) ;
 * - durée du jour aux solstices (heures décimales) : Bruxelles 8,13 / 16,37, Oslo 5,88 / 18,83, Stockholm
 *   6,12 / 18,62, Madrid 9,28 / 15,05, Rome 9,10 / 15,23, Montréal 8,70 / 15,68 ; maximum le 21 juin (jour 171
 *   depuis le 1er janvier), période 365 jours ;
 * - températures moyennes mensuelles (janvier / juillet, ± 0,4 °C d'une année à l'autre) : Bruxelles 3,4 / 18,4,
 *   Marseille 7,5 / 24,8, Madrid 6,3 / 25,6, Oslo −2,9 / 17,3, Montréal −9,7 / 21,2.
 * Ajouts 5e (6h) (exercices du manuel) :
 * - Juneau 2015 : jour le plus long le 20 juin (171e jour) 18 h 16 min 50 s, le plus court 6 h 22 min 50 s ;
 * - Uccle, températures minimales mensuelles moyennes 1971–2000 (relevés réels du manuel) ;
 * - marée montante de la règle des douzièmes (heure-marée de 54, 60 ou 66 min, marnage 4 à 10 m) ;
 * - températures d'une journée (période 24 h ; minimum, première moyenne ou deux moyennes donnés).
 * Les relevés d'origine sont les valeurs de la sinusoïde arrondies : les extrêmes du tableau sont ceux du modèle.
 */

function parmi<T>(t: readonly T[]): T {
  return t[Math.floor(Math.random() * t.length)];
}
function entier(min: number, max: number): number {
  return min + Math.floor(Math.random() * (max - min + 1));
}
const arr = (x: number, d: number) => Math.round(x * 10 ** d) / 10 ** d;

interface Base {
  lieu: string;
  unite: string;
  uniteTemps: string;
  decimales: number;
  max: number;
  min: number;
  T: number;
  tDonnee: boolean;
  tMax: number;
  instants: { libelle: string; t: number; heure?: string }[];
  previsions: { libelle: string; t: number }[];
  decimalesPrev: number;
  /** Relevés imposés (Uccle, douzièmes) : pas recalculés par le modèle. */
  relevesFixes?: LigneReleve[];
  /** Lignes du tableau candidates pour l'écran « écart ». */
  ecarts?: number[];
  indice24h?: Indice24h;
}

function baseMaree(): Base {
  const bretagne = Math.random() < 0.4;
  const H = bretagne ? entier(105, 125) / 10 : entier(42, 50) / 10;
  const L = bretagne ? entier(10, 25) / 10 : entier(3, 10) / 10;
  const t1 = entier(10, 50) / 10;
  const T = 12.4;
  const previsions: { libelle: string; t: number }[] = [];
  for (let h = Math.ceil(t1 + 0.6); h <= t1 + T - 0.6; h++) if (Math.abs(h - (t1 + T / 2)) > 0.6 && h < 24) previsions.push({ libelle: `à ${h} h`, t: h });
  return {
    lieu: bretagne ? "un port de la côte bretonne" : "un port de la mer du Nord",
    unite: "m",
    uniteTemps: "h",
    decimales: 1,
    max: H,
    min: L,
    T,
    tDonnee: false,
    tMax: t1,
    instants: [
      { libelle: "pleine mer", t: t1, heure: heureMinutesT(t1) },
      { libelle: "basse mer", t: arr(t1 + T / 2, 4), heure: heureMinutesT(t1 + T / 2) },
      { libelle: "pleine mer", t: arr(t1 + T, 4), heure: heureMinutesT(t1 + T) },
    ],
    previsions,
    decimalesPrev: 2,
  };
}

const VILLES_JOUR: [string, number, number][] = [
  ["Bruxelles", 8.13, 16.37],
  ["Oslo", 5.88, 18.83],
  ["Stockholm", 6.12, 18.62],
  ["Madrid", 9.28, 15.05],
  ["Rome", 9.1, 15.23],
  ["Montréal", 8.7, 15.68],
];

function baseJour(): Base {
  const [lieu, min, max] = parmi(VILLES_JOUR);
  return {
    lieu,
    unite: "h",
    uniteTemps: "jours",
    decimales: 2,
    max,
    min,
    T: 365,
    tDonnee: true,
    tMax: 171,
    instants: [
      { libelle: "21 janvier", t: 20 },
      { libelle: "21 mars", t: 79 },
      { libelle: "21 avril", t: 110 },
      { libelle: "21 juin", t: 171 },
      { libelle: "21 août", t: 232 },
      { libelle: "21 octobre", t: 293 },
      { libelle: "21 décembre", t: 354 },
    ],
    previsions: [
      { libelle: "le 1er février", t: 31 },
      { libelle: "le 1er mai", t: 120 },
      { libelle: "le 15 juillet", t: 195 },
      { libelle: "le 1er septembre", t: 243 },
      { libelle: "le 15 novembre", t: 318 },
    ],
    decimalesPrev: 2,
  };
}

const VILLES_TEMP: [string, number, number][] = [
  ["Bruxelles", 3.4, 18.4],
  ["Marseille", 7.5, 24.8],
  ["Madrid", 6.3, 25.6],
  ["Oslo", -2.9, 17.3],
  ["Montréal", -9.7, 21.2],
];
export const MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];

function baseTemperature(): Base {
  const [lieu, jan, jul] = parmi(VILLES_TEMP);
  const min = arr(jan + entier(-4, 4) / 10, 1);
  const max = arr(jul + entier(-4, 4) / 10, 1);
  return {
    lieu,
    unite: "°C",
    uniteTemps: "mois",
    decimales: 1,
    max,
    min,
    T: 12,
    tDonnee: true,
    tMax: 6.5,
    instants: MOIS.map((m, i) => ({ libelle: m, t: i + 0.5 })),
    previsions: [2, 3, 4, 5, 8, 9, 10].map((t) => ({ libelle: `le 1er ${MOIS[t]}`, t })),
    decimalesPrev: 1,
  };
}

// --- Ajouts 5e (6h) ------------------------------------------------------------------------------------

/** Juneau (Alaska), 2015 (exercice « Le jour le plus long » du manuel) : t = numéro du jour (1 = 1er janvier). */
export const JUNEAU = { max: 18 + 16 / 60 + 50 / 3600, min: 6 + 22 / 60 + 50 / 3600, maxHms: "18 h 16 min 50 s", minHms: "6 h 22 min 50 s" };

function baseJuneau(): Base {
  return {
    lieu: "Juneau",
    unite: "h",
    uniteTemps: "jours",
    decimales: 2,
    max: JUNEAU.max,
    min: JUNEAU.min,
    T: 365,
    tDonnee: true,
    tMax: 171,
    instants: [],
    previsions: [
      { libelle: "le 15 mars", t: 74 },
      { libelle: "le 1er mai", t: 121 },
      { libelle: "le 1er août", t: 213 },
      { libelle: "le 1er octobre", t: 274 },
      { libelle: "le 15 décembre", t: 349 },
    ],
    decimalesPrev: 2,
  };
}

/** Uccle, températures minimales mensuelles moyennes 1971–2000 (°C), relevés du manuel ; t = 1 pour janvier. */
export const UCCLE = [0.7, 0.6, 2.9, 4.8, 8.9, 11.5, 13.6, 13.3, 10.8, 7.6, 3.7, 2];

function baseUccle(): Base {
  const releves: LigneReleve[] = UCCLE.map((v, i) => ({ libelle: MOIS[i], t: i + 1, valeur: v }));
  const mois = [3, 4, 5, 6, 8, 9, 10, 11, 12];
  return {
    lieu: "Uccle",
    unite: "°C",
    uniteTemps: "mois",
    decimales: 1,
    max: 13.6,
    min: 0.6,
    T: 12,
    tDonnee: true,
    tMax: 7,
    instants: [],
    previsions: mois.map((m) => ({ libelle: `en ${MOIS[m - 1]}`, t: m })),
    decimalesPrev: 2,
    relevesFixes: releves,
    ecarts: mois,
  };
}

/** Règle des douzièmes : part du marnage gagnée à la fin de chaque heure-marée (1, 2, 3, 3, 2, 1 douzièmes). */
export const DOUZIEMES_CUMULES = [0, 1, 3, 6, 9, 11, 12];

function baseMaree12(): Base {
  const hm = parmi([54, 60, 66]); // heure-marée (min) : t avance de 0,9 h, 1 h ou 1,1 h
  const pas = hm / 60;
  const t0 = entier(5, 70) / 10; // basse mer (h depuis minuit), multiple de 6 min
  const L = entier(5, 25) / 10;
  const M = entier(80, 200) / 20; // marnage 4 à 10 m, au vingtième
  const H = arr(L + M, 2);
  const releves: LigneReleve[] = DOUZIEMES_CUMULES.map((c, k) => {
    const t = arr(t0 + k * pas, 4);
    return { libelle: k === 0 ? "basse mer" : k === 6 ? "pleine mer" : `${k} heure${k > 1 ? "s" : ""}-marée`, t, heure: heureMinutesT(t), valeur: arr(L + (M * c) / 12, 2) };
  });
  const tPleine = arr(t0 + 6 * pas, 4);
  const previsions: { libelle: string; t: number }[] = [];
  for (let h = Math.ceil(t0 + 0.3); h <= tPleine - 0.3; h++) if (releves.every((r) => Math.abs(r.t - h) > 0.15)) previsions.push({ libelle: `à ${h} h`, t: h });
  return {
    lieu: "un port",
    unite: "m",
    uniteTemps: "h",
    decimales: 2,
    max: H,
    min: L,
    T: arr(12 * pas, 4),
    tDonnee: false,
    tMax: tPleine,
    instants: [],
    previsions,
    decimalesPrev: 2,
    relevesFixes: releves,
    ecarts: [1, 5].map((k) => releves[k].t),
  };
}

/** Températures d'une journée (exercice « Variations de température » du manuel) : période 24 h, t = 0 à minuit. */
function baseTemp24h(): Base {
  const type = parmi(["min", "moyenne", "deuxMoyennes"] as const);
  const h = type === "min" ? entier(2, 6) : type === "moyenne" ? entier(8, 10) : entier(9, 11);
  const tMax = type === "min" ? h + 12 : h + 6;
  const min = entier(-10, 12);
  const max = min + entier(6, 20);
  const previsions = [0, 3, 6, 9, 12, 18, 21]
    .filter((t) => (((t - tMax) % 6) + 6) % 6 !== 0)
    .map((t) => ({ libelle: t === 0 ? "à minuit" : t === 12 ? "à midi" : `à ${t} h`, t }));
  return { lieu: "une ville", unite: "°C", uniteTemps: "h", decimales: 1, max, min, T: 24, tDonnee: true, tMax, instants: [], previsions, decimalesPrev: 1, indice24h: { type, h } };
}

function construire(variante: VarianteReleves): ExerciceRelevesSinusoide {
  for (;;) {
    const base =
      variante === "maree"
        ? baseMaree()
        : variante === "jour"
          ? baseJour()
          : variante === "temperature"
            ? baseTemperature()
            : variante === "juneau"
              ? baseJuneau()
              : variante === "uccle"
                ? baseUccle()
                : variante === "maree12"
                  ? baseMaree12()
                  : baseTemp24h();
    if (base.previsions.length === 0) continue;
    const A = arr((base.max - base.min) / 2, 6);
    const b = arr((base.max + base.min) / 2, 6);
    const omega = (2 * Math.PI) / base.T;
    // φ ramené dans ]−π ; π] (températures d'une journée, marée des douzièmes : π/2 − ω·t_max < −π possible).
    let phi = Math.PI / 2 - omega * base.tMax;
    while (phi <= -Math.PI) phi += 2 * Math.PI;
    while (phi > Math.PI) phi -= 2 * Math.PI;
    const f = (t: number) => A * Math.sin(omega * t + phi) + b;
    const releves: LigneReleve[] = base.relevesFixes ?? base.instants.map((x) => ({ ...x, valeur: arr(f(x.t), base.decimales) }));
    // Honnêteté : les extrêmes du tableau sont exactement max et min (relevés recalculés par le modèle).
    if (!base.relevesFixes && releves.length > 0 && (Math.max(...releves.map((r) => r.valeur)) !== base.max || Math.min(...releves.map((r) => r.valeur)) !== base.min)) continue;
    const prev = parmi(base.previsions);
    let ecart: EcartReleve | null = null;
    if (base.ecarts) {
      // Uccle : un mois DIFFÉRENT de celui de la prévision ; marée : une des heures-marée 1 ou 5.
      const candidats = base.ecarts.filter((t) => Math.abs(t - prev.t) > 1e-9);
      const tE = parmi(candidats);
      const r = releves.find((x) => Math.abs(x.t - tE) < 1e-9)!;
      ecart = { libelle: r.libelle, t: r.t, valeurTable: r.valeur, modele: f(r.t), ecart: r.valeur - f(r.t) };
    }
    return {
      variante,
      lieu: base.lieu,
      unite: base.unite,
      uniteTemps: base.uniteTemps,
      decimales: base.decimales,
      releves,
      max: base.max,
      min: base.min,
      T: base.T,
      tDonnee: base.tDonnee,
      tMax: base.tMax,
      tMin: arr(base.tMax + base.T / 2, 4),
      A,
      b,
      omega,
      phi,
      tPrev: prev.t,
      libellePrev: prev.libelle,
      prevision: f(prev.t),
      decimalesPrev: base.decimalesPrev,
      ecart,
      ...(base.indice24h ? { indice24h: base.indice24h } : {}),
      cleCollecteur: `${variante}/${base.lieu}`,
    };
  }
}

/** Contextes d'origine (5gen57) : tirage libre de l'adaptateur et des `?code=` libres. */
const CATALOGUE_ORIGINE: { id: IdVarianteReleves; label: string }[] = [
  { id: "maree", label: "Marée : heures et hauteurs des pleines et basses mers" },
  { id: "jour", label: "Durée du jour au fil de l'année (selon la ville)" },
  { id: "temperature", label: "Températures moyennes mensuelles" },
];

/** 5e (6h) : quatre relevés du manuel AJOUTÉS EN FIN (indices 0–2 et `?code=` d'origine inchangés). */
export const CATALOGUE_VARIANTES: { id: IdVarianteReleves; label: string }[] = [
  ...CATALOGUE_ORIGINE,
  { id: "juneau", label: "Juneau : jour le plus long et le plus court (h min s)" },
  { id: "uccle", label: "Uccle : températures minimales mensuelles, modèle comparé aux relevés" },
  { id: "maree12", label: "Marée de la règle des douzièmes, règle comparée au modèle" },
  { id: "temp24h", label: "Températures d'une journée : instant du maximum à déduire" },
];

export function construireAvecVarianteId(id: IdVarianteReleves): ExerciceRelevesSinusoide {
  return construire(id);
}

export function genererExerciceRelevesSinusoide(): ExerciceRelevesSinusoide {
  return construire(parmi(CATALOGUE_ORIGINE).id);
}

/** Tirage de l'appli 56gen41 : un relevé du manuel une fois sur deux, sinon le tirage d'origine. */
export function genererExercice56gen41Libre(): ExerciceRelevesSinusoide {
  return Math.random() < 0.5 ? construire(parmi(CATALOGUE_VARIANTES.slice(3)).id) : genererExerciceRelevesSinusoide();
}
