/**
 * Paramètres du manuel 4h (6e (4h), « Géométrie analytique de l'espace », chantier GÉNÉRATEURS B du 14/12/2026,
 * 64gen49–56). Les modules PARTAGÉS de la 5e (6h) (`generateurs56/communAnalytique`, `generateurs56/communSystemes` : remontée
 * d'un système échelonné, ensemble des solutions, lecture des polynômes) écrivent les paramètres λ et μ ; le manuel 4h écrit
 * **r et s** (« On attribue une valeur r à l'une des inconnues… », équations paramétriques « x = x_A + r x_u »). Ces modules
 * ne changent pas (la 5e (6h) garde λ, μ) : comme `constanteK.ts` au chapitre 2, on RÉÉCRIT ce que voit l'élève ou le
 * professeur, et on relit ce qu'il tape.
 *
 * - SORTIE (`versManuel`) : λ → r, μ → s (texte et KaTeX : `\lambda`, `\mu`), après avoir remplacé les rappels de saisie
 *   propres à λ ⁄ μ (« λ s'écrit lambda… ») par leur version en r, s.
 * - ENTRÉE (`depuisManuel`) : la lettre r (R) tapée seule → λ, s (S) → μ, pour que les lecteurs partagés (qui ne
 *   connaissent que λ ⁄ « l » ⁄ « lambda » et μ ⁄ « mu ») la comprennent ; « lambda », « l », « mu » restent acceptés.
 * - `avecParametresManuel(def)` enveloppe une `DefinitionEcrans` entière (écran, `?code=`, papier, corrigé) ; les boutons
 *   de l'ensemble des solutions reçoivent `parametres: ["r", "s"]` (ajout pur du socle).
 * Seules les copies 64gen49–56 s'en servent (aucun autre générateur ne change).
 */
import type { AideEcran, ChampEcran, DefinitionEcrans, Frag, ModeEcran, SaisieChamp } from "../../5e-4h/ui5e/ecransTrigo.types";

/** Rappels de saisie propres à λ, μ (modules partagés) → leur version r, s. */
const PHRASES: [RegExp | string, string][] = [
  ["Saisie : λ peut s'écrire lambda (ou l), μ peut s'écrire mu ; par exemple 7 − 13lambda.", "Saisie : une expression en r (et en s), par exemple 7 − 13r."],
  ["Saisie : λ s'écrit l (ou lambda), μ s'écrit mu ; k ou t conviennent aussi.", "Saisie : une expression en r et en s, par exemple 7 + 13r − 2s."],
  ["Saisie : λ s'écrit l (ou lambda) ; k ou t conviennent aussi.", "Saisie : une expression en r, par exemple 7 − 13r."],
  [/ \((?:λ|μ)[^()]*s'écrit[^()]*\)/g, ""],
];

/** Texte ou KaTeX vu par l'élève : λ → r, μ → s. */
export function versManuel(s: string): string {
  let t = s;
  for (const [a, b] of PHRASES) t = typeof a === "string" ? t.split(a).join(b) : t.replace(a, b);
  return t
    .replace(/\\lambda(?![a-zA-Z])/g, "r")
    .replace(/\\mu(?![a-zA-Z])/g, "s")
    .replace(/λ/g, "r")
    .replace(/[μµ]/g, "s");
}

/** Saisie de l'élève : r ⁄ s isolés (jamais dans un mot) → λ ⁄ μ, lus par les modules partagés. */
export function depuisManuel(s: string): string {
  return (s ?? "").replace(/(?<![A-Za-zÀ-ÿ])[rR](?![A-Za-zÀ-ÿ])/g, "λ").replace(/(?<![A-Za-zÀ-ÿ])[sS](?![A-Za-zÀ-ÿ])/g, "μ");
}

/** Réécrit toutes les chaînes d'une valeur (fragments, corrigé, objets) ; les fonctions sont gardées. */
export function profond<T>(x: T): T {
  if (typeof x === "string") return versManuel(x) as unknown as T;
  if (Array.isArray(x)) return x.map((y) => profond(y)) as unknown as T;
  if (x && typeof x === "object") {
    const r: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(x as Record<string, unknown>)) r[k] = typeof v === "function" ? v : profond(v);
    return r as T;
  }
  return x;
}

export const fragsManuel = (f: Frag[]): Frag[] => profond(f);

function saisieManuel(s: SaisieChamp): SaisieChamp {
  if (s.type === "ensembleSolutions") {
    const apercu = s.apercu;
    return {
      ...s,
      placeholders: profond(s.placeholders),
      ...(s.aideSaisie ? { aideSaisie: versManuel(s.aideSaisie) } : {}),
      ...(apercu ? { apercu: (f, champs) => { const r = apercu(f, champs.map(depuisManuel)); return r === null ? null : versManuel(r); } } : {}),
      parametres: ["r", "s"],
    };
  }
  return profond(s);
}

function champManuel(c: ChampEcran): ChampEcran {
  const apercuLatex = c.apercuLatex;
  return {
    ...c,
    label: versManuel(c.label),
    ...(c.labelLatex !== undefined ? { labelLatex: versManuel(c.labelLatex) } : {}),
    placeholder: versManuel(c.placeholder),
    ...(c.aideSaisie ? { aideSaisie: versManuel(c.aideSaisie) } : {}),
    ...(apercuLatex ? { apercuLatex: (t: string) => { const r = apercuLatex(depuisManuel(t)); return r === null ? null : versManuel(r); } } : {}),
    ...(c.saisie ? { saisie: saisieManuel(c.saisie) } : {}),
  };
}

function modeManuel(m: ModeEcran): ModeEcran {
  if (m.type === "champs") return { ...m, champs: m.champs.map(champManuel), ...(m.symboles ? { symboles: profond(m.symboles) } : {}) };
  if (m.type === "choix") return { ...m, options: profond(m.options) };
  return m;
}

const aide = (a: AideEcran): AideEcran => profond(a);

/** `DefinitionEcrans` avec les paramètres du manuel (r, s) : sorties réécrites, saisies relues. */
export function avecParametresManuel<E, P extends string>(d: DefinitionEcrans<E, P>): DefinitionEcrans<E, P> {
  const v = (x: string[]) => x.map(depuisManuel);
  return {
    ...d,
    mode: (e, p) => modeManuel(d.mode(e, p)),
    libelle: (e, p) => versManuel(d.libelle(e, p)),
    consigneGenerale: (e) => profond(d.consigneGenerale(e)),
    consigne: (e, p) => profond(d.consigne(e, p)),
    ...(d.consigneEcran ? { consigneEcran: (e: E, p: P) => profond(d.consigneEcran!(e, p)) } : {}),
    ...(d.approchee ? { approchee: (e: E, p: P, x: string[]) => { const r = d.approchee!(e, p, v(x)); return r === null ? null : versManuel(r); } } : {}),
    aide1: (e, p) => aide(d.aide1(e, p)),
    aide2: (e, p) => { const a = d.aide2(e, p); return a ? aide(a) : null; },
    diagnostiquer: (e, p, x) => d.diagnostiquer(e, p, v(x)),
    ...(d.aReprendre ? { aReprendre: (e: E, p: P, x: string[]) => { const r = d.aReprendre!(e, p, v(x)); return r ? profond(r) : null; } } : {}),
    piege: (e, p, x) => { const r = d.piege(e, p, v(x)); return r ? profond(r) : null; },
    messageIllisible: (e, p) => versManuel(d.messageIllisible(e, p)),
    reponseAttendue: (e, p) => profond(d.reponseAttendue(e, p)),
    recap: (e, p) => profond(d.recap(e, p)),
    ...(d.explicationChoix ? { explicationChoix: (e: E, p: P) => versManuel(d.explicationChoix!(e, p)) } : {}),
    ...(d.copie ? { copie: (e: E, p: P) => { const c = d.copie!(e, p); return c ? { ...c, lignes: profond(c.lignes) } : null; } } : {}),
    ...(d.tableau ? { tableau: (e: E) => profond(d.tableau!(e)) } : {}),
    correction: (e) => profond(d.correction(e)),
    ...(d.apercuEnonce ? { apercuEnonce: (e: E) => profond(d.apercuEnonce!(e)) } : {}),
  };
}
