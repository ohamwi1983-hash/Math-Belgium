import type { EtapeCorrection } from "../../export/genererFeuilleExercices";
import { lettreEtape } from "../../export/corrigeTableau";
import type { AideEcran, DefinitionEcrans, Frag } from "../../5e-4h/ui5e/ecransTrigo.types";

/** Textes propres à un écran scindé (lot 2 de la saisie, décision du professeur du 05/12/2026 : un paramètre de
 * sinusoïde par écran, chaque écran avec sa consigne et son aide, comme 5gen8 / 5gen13) ; absents (ou `null`) : ceux
 * de la phase d'origine. Le papier garde la définition d'origine. */
export interface TextesEcranScinde<E, P extends string> {
  consigne?: (e: E, p: P, i: number) => Frag[] | null;
  aide1?: (e: E, p: P, i: number) => AideEcran | null;
  /** `undefined` : aide 2 de la phase d'origine ; `null` : pas d'aide 2. */
  aide2?: (e: E, p: P, i: number) => AideEcran | null | undefined;
  messageIllisible?: (e: E, p: P, i: number) => string | null;
}

/**
 * « Un paramètre par écran » (copies de 5gen8, 5gen9, 5gen13 — `.claude/rules/saisie-reponses.md`, A-12) pour une
 * famille ajoutée dont la définition regroupe plusieurs paramètres sur une phase : la définition d'ÉCRAN scinde la
 * phase (le papier garde la définition d'origine, ses étapes et son barème). Le corrigé « comme au tableau » de la
 * phase d'origine est montré sur chacun de ses écrans : lettres du corrigé renumérotées.
 *
 * `decoupage[i]` = nombre d'écrans de la i-ième phase d'origine (1 : inchangée).
 */
export function correctionScindee(correction: EtapeCorrection[], decoupage: number[]): EtapeCorrection[] {
  const cibles: string[][] = [];
  let k = 0;
  for (const n of decoupage) {
    cibles.push(Array.from({ length: n }, (_, j) => lettreEtape(k + j)));
    k += n;
  }
  const sortie: EtapeCorrection[] = [];
  for (let i = 0; i < decoupage.length; i++) {
    const origine = lettreEtape(i);
    for (const lettre of cibles[i]) for (const c of correction) if (c.sousQuestion === origine) sortie.push({ ...c, sousQuestion: lettre });
  }
  // Lignes sans lettre (introduction générale) : gardées telles quelles, en tête.
  return [...correction.filter((c) => c.sousQuestion === undefined), ...sortie];
}

/** Phase d'écran « p#i » : i-ième champ de la phase d'origine p (« p » seule : phase à un champ). */
export function decoderPhaseScindee(q: string): { phase: string; champ: number | null } {
  const k = q.lastIndexOf("#");
  return k < 0 ? { phase: q, champ: null } : { phase: q.slice(0, k), champ: Number(q.slice(k + 1)) };
}

/** Coupe une réponse « A = 7 ; b = 3 ; ω = … » en morceaux (séparateur « ; » dans un fragment de texte). */
function couperReponse(f: Frag[]): Frag[][] {
  const morceaux: Frag[][] = [[]];
  for (const x of f) {
    if (x.type === "texte" && x.valeur.includes(";")) {
      x.valeur.split(";").forEach((p, i) => {
        if (i > 0) morceaux.push([]);
        const v = i === 0 ? p.replace(/\s+$/, "") : p.replace(/^\s+/, "");
        if (v !== "") morceaux[morceaux.length - 1].push({ type: "texte", valeur: v });
      });
    } else morceaux[morceaux.length - 1].push(x);
  }
  return morceaux.filter((m) => m.length > 0);
}

/**
 * Définition d'ÉCRAN où chaque phase à plusieurs champs devient un écran par champ (« p#0 », « p#1 »…). Chaque écran
 * est jugé par le statut de SON champ (la définition d'origine juge champ par champ), avec le message ciblé de son
 * champ ; aides et corrigé de la phase d'origine. Le papier garde la définition d'origine.
 */
export function scinderDefinition<E, P extends string>(
  def: DefinitionEcrans<E, P>,
  libelleChamp: (e: E, p: P, i: number) => string,
  textes?: TextesEcranScinde<E, P>,
  /** Phases à scinder (lot 3 de la saisie : 5gen54, 5gen57 — les deux candidats φ₁, φ₂ « dans n'importe quel ordre »
   * restent sur un écran) ; absent : toutes les phases à plusieurs champs (comportement d'origine). */
  phasesAScinder?: readonly P[],
): DefinitionEcrans<E, string> {
  const champsDe = (e: E, p: P) => {
    const m = def.mode(e, p);
    return m.type === "champs" ? m.champs : [];
  };
  const nombre = (e: E, p: P) => (def.estChoix(e, p) || (phasesAScinder !== undefined && !phasesAScinder.includes(p)) ? 1 : Math.max(1, champsDe(e, p).length));
  const orig = (q: string) => decoderPhaseScindee(q) as { phase: P; champ: number | null };
  /** Valeurs complètes pour la définition d'origine : la saisie à la place du champ i, les autres vides. */
  const versOrigine = (e: E, q: string, v: string[]) => {
    const { phase, champ } = orig(q);
    return champ === null ? v : champsDe(e, phase).map((_, j) => (j === champ ? (v[0] ?? "") : ""));
  };
  const self: DefinitionEcrans<E, string> = {
    phases: (e) => def.phases(e).flatMap((p) => (nombre(e, p) === 1 ? [p as string] : Array.from({ length: nombre(e, p) }, (_, i) => `${p}#${i}`))),
    estChoix: (e, q) => def.estChoix(e, orig(q).phase),
    mode: (e, q) => {
      const { phase, champ } = orig(q);
      const m = def.mode(e, phase);
      return champ !== null && m.type === "champs" ? { type: "champs", champs: [m.champs[champ]] } : m;
    },
    libelle: (e, q) => {
      const { phase, champ } = orig(q);
      return champ === null ? def.libelle(e, phase) : libelleChamp(e, phase, champ);
    },
    consigneGenerale: (e) => def.consigneGenerale(e),
    consigne: (e, q) => def.consigne(e, orig(q).phase),
    aide1: (e, q) => {
      const { phase, champ } = orig(q);
      return (champ !== null ? textes?.aide1?.(e, phase, champ) : null) ?? def.aide1(e, phase);
    },
    aide2: (e, q) => {
      const { phase, champ } = orig(q);
      const a = champ !== null ? textes?.aide2?.(e, phase, champ) : undefined;
      return a !== undefined ? a : def.aide2(e, phase);
    },
    diagnostiquer: (e, q, v) => {
      const { phase, champ } = orig(q);
      const s = def.diagnostiquer(e, phase, versOrigine(e, q, v));
      return champ === null ? s : [s[champ] ?? "parse_error"];
    },
    piege: (e, q, v) => def.piege(e, orig(q).phase, versOrigine(e, q, v)),
    messageIllisible: (e, q) => {
      const { phase, champ } = orig(q);
      return (champ !== null ? textes?.messageIllisible?.(e, phase, champ) : null) ?? def.messageIllisible(e, phase);
    },
    reponseAttendue: (e, q) => {
      const { phase, champ } = orig(q);
      const r = def.reponseAttendue(e, phase);
      if (champ === null) return r;
      const m = couperReponse(r);
      return m.length === nombre(e, phase) ? m[champ] : r;
    },
    recap: (e, q) => self.reponseAttendue(e, q),
    correction: (e) => correctionScindee(def.correction(e), def.phases(e).map((p) => nombre(e, p))),
  };
  if (textes?.consigne || def.consigneEcran)
    self.consigneEcran = (e, q) => {
      const { phase, champ } = orig(q);
      return (champ !== null ? textes?.consigne?.(e, phase, champ) : null) ?? (def.consigneEcran ? def.consigneEcran(e, phase) : def.consigne(e, phase));
    };
  if (def.figure) self.figure = (e, q) => def.figure!(e, orig(q).phase);
  if (def.tableau) self.tableau = (e) => def.tableau!(e);
  if (def.approchee) self.approchee = (e, q, v) => def.approchee!(e, orig(q).phase, versOrigine(e, q, v));
  if (def.aReprendre) self.aReprendre = (e, q, v) => def.aReprendre!(e, orig(q).phase, versOrigine(e, q, v));
  if (def.aidesChoixDeuxNiveaux) self.aidesChoixDeuxNiveaux = true;
  if (def.piegeChoixRevele) self.piegeChoixRevele = true;
  if (def.bonneOption) self.bonneOption = (e, q) => def.bonneOption!(e, orig(q).phase);
  if (def.explicationChoix) self.explicationChoix = (e, q) => def.explicationChoix!(e, orig(q).phase);
  if (def.apercuEnonce) self.apercuEnonce = (e) => def.apercuEnonce!(e);
  return self;
}
