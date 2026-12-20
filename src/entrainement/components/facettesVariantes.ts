/**
 * Découpeur PUR des libellés de variantes d'un générateur en « facettes » (17/12/2026, choix du type d'exercice en
 * pastilles — `ChoixTypeExercice.tsx`). Aucun libellé n'est réécrit : ils sont seulement lus.
 *
 * Forme habituelle d'un libellé : « A · Situation (précision) — Ce qu'on cherche (précision) ».
 * - la lettre (ou le numéro) de famille en tête (« A · », « B2 · », « A — », « 1a. », « A. », « C(a). ») est ignorée à l'affichage ;
 * - la partie avant « — » est LA SITUATION, celle d'après CE QU'ON CHERCHE (deux rangées de pastilles) ;
 * - un libellé sans « — » forme un seul axe (une rangée) ;
 * - REPLI sur une liste simple (un libellé = une pastille, sans la lettre) quand le découpage n'est pas net : libellés
 *   mélangés (certains coupés, d'autres non), plus de deux parties, deux variantes qui donneraient la même
 *   combinaison, ou deux axes qui n'en font qu'un (chaque situation a son propre « ce qu'on cherche » et inversement).
 * Une combinaison qui ne correspond à AUCUNE variante est seulement grisée (`valeurPossible`), jamais inventée.
 */

export interface OptionVariante {
  id: string;
  label: string;
}

/** Une valeur d'un axe : texte affiché (sans la lettre de famille) et précision finale entre parenthèses, à part. */
export interface ValeurFacette {
  /** Texte complet de la partie (clé de la valeur, stable : c'est le libellé lui-même). */
  cle: string;
  texte: string;
  precision: string | null;
}

export interface AxeFacettes {
  /** `situation` (avant « — »), `cherche` (après), `type` (un seul axe : libellé entier). */
  nom: "situation" | "cherche" | "type";
  valeurs: ValeurFacette[];
}

export interface Facettes {
  axes: AxeFacettes[];
  /** Pour chaque variante, la clé de sa valeur sur chaque axe (même ordre que `axes`). */
  variantes: { id: string; cles: string[] }[];
  /** Vrai quand le découpage n'était pas net : une pastille par libellé. */
  repli: boolean;
  /** Pourquoi le repli (pour la liste des noms à réécrire et les tests). */
  raison: string | null;
}

/** Choix courant : une clé par axe, `null` = « Au hasard » sur cet axe. */
export type ChoixFacettes = (string | null)[];

const LETTRE = /^\s*(?:(?:[Ff]amille\s+)?(?:[A-Z]\d{0,2}|\d{1,2})\s*(?:·|—|–|:|\))|\d{1,2}[a-z]?\.|[A-Z](?:\([a-z0-9]\))?\.)\s+/;
const TIRET = /\s+[—–]\s+/;

const LETTRE_SEULE = /^[A-Z]\d{0,2}$/;

/**
 * Lettre ou numéro de famille en tête retiré (« A · Jet d'eau » → « Jet d'eau »), et lettre seule entre deux « — »
 * (« Exponentielle — A — Même base » → « Exponentielle — Même base »).
 */
export function sansLettre(libelle: string): string {
  let t = libelle.trim();
  const m = LETTRE.exec(t);
  if (m) {
    const reste = t.slice(m[0].length).trim();
    if (reste.length > 0) t = reste;
  }
  const parties = t.split(TIRET);
  if (parties.length > 2) {
    const gardees = parties.filter((p, i) => i === 0 || i === parties.length - 1 || !LETTRE_SEULE.test(p.trim()));
    if (gardees.length !== parties.length) t = gardees.join(" — ");
  }
  return t;
}

/** Précision finale entre parenthèses mise à part (« Équation (seuil ponctuel) » → « Équation » + « seuil ponctuel »). */
export function separerPrecision(texte: string): { texte: string; precision: string | null } {
  const t = texte.trim();
  if (!t.endsWith(")")) return { texte: t, precision: null };
  // Parenthèse ouvrante qui équilibre la dernière fermante.
  let profondeur = 0;
  for (let i = t.length - 1; i >= 0; i--) {
    if (t[i] === ")") profondeur++;
    else if (t[i] === "(") {
      profondeur--;
      if (profondeur === 0) {
        const avant = t.slice(0, i).trim();
        // « f(x) », « x·(aˣ − 1) », « (a + b) » seul… : ce n'est pas une précision (il faut une espace avant « ( »).
        if (!avant || !/\s$/.test(t.slice(0, i))) return { texte: t, precision: null };
        return { texte: avant, precision: t.slice(i + 1, -1).trim() };
      }
    }
  }
  return { texte: t, precision: null };
}

/** Mots en minuscules qui sont des NOTATIONS (fonctions, opérateurs) : jamais de majuscule. */
const NOTATIONS = new Set(["sin", "cos", "tan", "cot", "ln", "log", "exp", "arcsin", "arccos", "arctan", "arc", "lim", "max", "min", "mod", "det", "pgcd", "ppcm", "sinh", "cosh", "tanh", "arg", "card"]);
/** Mots français de une ou deux lettres qui peuvent ouvrir une pastille. */
const MOTS_COURTS = new Set(["à", "au", "de", "du", "en", "la", "le", "un", "ni", "ou", "on", "si", "sa", "se"]);

/**
 * Majuscule au début du texte d'une pastille (20/12/2026, demande du professeur) — seulement quand il commence par un MOT
 * français : « asymptote oblique » → « Asymptote oblique », « à la calculatrice » → « À la calculatrice » ; jamais une
 * notation (« k constant », « ln(x) », « x² », « ax + b », « f(x) » restent tels quels).
 */
export function majusculeInitiale(texte: string): string {
  const m = /^([a-zà-ÿœæ]+)(?=$|[\s,;:'’\-]|\u00a0)/.exec(texte);
  if (!m) return texte;
  const mot = m[1];
  if (NOTATIONS.has(mot)) return texte;
  if (mot.length < 3 && !MOTS_COURTS.has(mot)) return texte;
  return mot.charAt(0).toLocaleUpperCase("fr") + texte.slice(1);
}

function valeur(cle: string): ValeurFacette {
  const { texte, precision } = separerPrecision(cle);
  return { cle, texte: majusculeInitiale(texte), precision };
}

function unAxe(options: OptionVariante[], nom: AxeFacettes["nom"], repli: boolean, raison: string | null): Facettes {
  let textes = options.map((o) => sansLettre(o.label));
  // Deux libellés identiques une fois la lettre retirée : on garde les libellés entiers.
  if (new Set(textes).size !== textes.length) textes = options.map((o) => o.label.trim());
  // Encore identiques (libellés en double dans le code) : la clé reste distincte par l'id.
  const cles = textes.map((t, i) => (textes.indexOf(t) === i ? t : `${t} [${options[i].id}]`));
  return {
    axes: [{ nom, valeurs: cles.map((c, i) => ({ ...valeur(textes[i]), cle: c })) }],
    variantes: options.map((o, i) => ({ id: o.id, cles: [cles[i]] })),
    repli,
    raison,
  };
}

function uniques(liste: string[]): string[] {
  return [...new Set(liste)];
}

/** Facettes d'une liste d'options (même ordre que le générateur). */
export function facettesDe(options: OptionVariante[]): Facettes {
  if (options.length === 0) return { axes: [], variantes: [], repli: false, raison: null };
  const parties = options.map((o) => sansLettre(o.label).split(TIRET).map((p) => p.trim()));
  const compte = new Set(parties.map((p) => p.length));
  if (options.length === 1) return unAxe(options, "type", false, null);
  if (compte.size > 1) return unAxe(options, "type", true, "libellés mélangés (certains avec « — », d'autres non)");
  const n = parties[0].length;
  if (n === 1) return unAxe(options, "type", false, null);
  if (n > 2) return unAxe(options, "type", true, "plus de deux parties séparées par « — »");
  if (parties.some((p) => p.some((x) => x.length === 0))) return unAxe(options, "type", true, "partie vide");

  const gauches = parties.map((p) => p[0]);
  const droites = parties.map((p) => p[1]);
  const paires = parties.map((p) => `${p[0]}\u0000${p[1]}`);
  if (new Set(paires).size !== paires.length) return unAxe(options, "type", true, "deux variantes donnent la même combinaison");
  const S = uniques(gauches);
  const C = uniques(droites);
  // Un des deux côtés ne change jamais : une seule rangée, l'autre côté (le seul qui varie).
  if (S.length === 1) return axeDepuis(options, "cherche", droites);
  if (C.length === 1) return axeDepuis(options, "situation", gauches);
  // Chaque situation a son propre « ce qu'on cherche » et inversement : deux rangées n'apportent rien.
  if (S.length === options.length && C.length === options.length) return unAxe(options, "type", true, "aucune valeur partagée entre deux variantes");
  return {
    axes: [
      { nom: "situation", valeurs: S.map(valeur) },
      { nom: "cherche", valeurs: C.map(valeur) },
    ],
    variantes: options.map((o, i) => ({ id: o.id, cles: [gauches[i], droites[i]] })),
    repli: false,
    raison: null,
  };
}

function axeDepuis(options: OptionVariante[], nom: "situation" | "cherche", cles: string[]): Facettes {
  return {
    axes: [{ nom, valeurs: uniques(cles).map(valeur) }],
    variantes: options.map((o, i) => ({ id: o.id, cles: [cles[i]] })),
    repli: false,
    raison: null,
  };
}

/** Choix « tout au hasard ». */
export function choixVide(f: Facettes): ChoixFacettes {
  return f.axes.map(() => null);
}

export function estAuHasard(choix: ChoixFacettes): boolean {
  return choix.every((c) => c === null);
}

/** Ids des variantes qui respectent le choix (« Au hasard » sur un axe = toutes ses valeurs). */
export function idsCompatibles(f: Facettes, choix: ChoixFacettes): string[] {
  return f.variantes.filter((v) => v.cles.every((c, i) => choix[i] == null || choix[i] === c)).map((v) => v.id);
}

/** La valeur `cle` de l'axe `axe` donne-t-elle au moins une variante avec les choix des AUTRES axes ? */
export function valeurPossible(f: Facettes, axe: number, cle: string, choix: ChoixFacettes): boolean {
  const essai = choix.map((c, i) => (i === axe ? cle : c));
  return idsCompatibles(f, essai).length > 0;
}

/** Choix relu (mémoire de l'appareil) : chaque clé doit encore exister et la combinaison donner une variante. */
export function choixValide(f: Facettes, choix: unknown): ChoixFacettes | null {
  if (!Array.isArray(choix) || choix.length !== f.axes.length) return null;
  const propre: ChoixFacettes = [];
  for (let i = 0; i < f.axes.length; i++) {
    const c = choix[i];
    if (c === null) propre.push(null);
    else if (typeof c === "string" && f.axes[i].valeurs.some((v) => v.cle === c)) propre.push(c);
    else return null;
  }
  return idsCompatibles(f, propre).length > 0 ? propre : null;
}

/** Texte court du choix pour la pastille repliée (« Jet d'eau · Équation »), « Au hasard » sans choix. */
export function resumeChoix(f: Facettes, choix: ChoixFacettes): string {
  const morceaux = f.axes
    .map((a, i) => (choix[i] == null ? null : (a.valeurs.find((v) => v.cle === choix[i])?.texte ?? null)))
    .filter((t): t is string => !!t);
  return morceaux.length > 0 ? morceaux.join(" · ") : "Au hasard";
}

/** Libellé de la pastille « au hasard » d'un axe : « Les deux » quand l'axe n'a que deux valeurs. */
export function libelleHasard(axe: AxeFacettes): string {
  return axe.valeurs.length === 2 && axe.nom !== "type" ? "Les deux" : "Au hasard";
}

/** Titre de la rangée (`null` : une seule rangée sans titre). */
export function titreAxe(f: Facettes, axe: AxeFacettes): string | null {
  if (axe.nom === "situation") return "La situation";
  if (axe.nom === "cherche") return "Ce qu’on cherche";
  return f.axes.length > 1 ? "Le type" : null;
}

/** Tirage d'une variante parmi les compatibles (`hasard` injectable pour les tests). */
export function tirerId(f: Facettes, choix: ChoixFacettes, hasard: () => number = Math.random): string | null {
  const ids = idsCompatibles(f, choix);
  if (ids.length === 0) return null;
  return ids[Math.min(ids.length - 1, Math.floor(hasard() * ids.length))];
}
