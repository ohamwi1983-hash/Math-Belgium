import type { AdaptateurFeuilleExercices, BaremeExercice, BlocCorrection, CriteresDifficulte, EnoncePapier, EtapeCorrection, FragmentConsigne, LigneCalcul, ProfilInstance, SectionExercice } from "../../../export/genererFeuilleExercices";
import { calcul, piege as lignePiege, resultat, texte, utilise, verification } from "../../../export/corrigeTableau";
import { fragmentsVersHtml } from "../../../export/genererFeuilleExercicesHtml";
import { tableauHtml } from "../../../5e-4h/ui5e/definitionRelevesSinusoide";
import type { AideEcran, ChampEcran, DefinitionEcrans, Frag, OptionEcran, TableauDonnees } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { StatutVerification } from "../../../5e-4h/moteur/statutVerification";

/**
 * Socle commun des « Détective d'erreurs » 56gen177–56gen180 (5e (6h) : « Continuité », « Équations et inéquations
 * trigonométriques », « Orthogonalité dans l'espace », « Géométrie vectorielle du plan et de l'espace » ; chantier
 * DÉTECTIVES du 14/12/2026). MÊME mécanique que 56gen94 (← 5gen72) et 56gen117 (← 5gen81) : un élève fictif a résolu un
 * exercice du chapitre en lignes numérotées ; UNE ligne est fausse et les suivantes en découlent (l'erreur se propage).
 * Trois écrans sur le socle `AppEcransTrigo` : la ligne fausse (choix fermé), l'erreur (quatre descriptions, choix fermé),
 * la correction (champ(s) — nombre, séries de solutions, coordonnées, désignation sur la figure — ou conclusion à choisir).
 *
 * Chaque générateur fournit un SCÉNARIO par instance (énoncé, figure ou tableau, trois lignes justes « avant », la ligne
 * fausse, les lignes « après », aides, correction, corrigé) : une seule source pour l'écran, le papier et le corrigé.
 * `av` (0 à 3 lignes justes avant la ligne fausse) est tiré EN DERNIER par le générateur : la position de la ligne fausse
 * est un verdict, jamais dans `forme`. Variante = type d'erreur (réponse de l'écran 2) : groupe à verdict `groupe_erreur`.
 */

/* ------------------------- Lignes de calcul du corrigé ------------------------- */

const RELATIONS_ECLATEES = new Set(["approx", "neq", "ne", "le", "leq", "ge", "geq", "in", "notin", "parallel", "perp"]);

/** Coupe `latex` aux positions de niveau 0 (hors accolades et `\left…\right`) où `coupe(i)` rend la longueur du séparateur. */
function couperNiveau0(latex: string, coupe: (i: number) => number): { morceau: string; sep: string }[] {
  const out: { morceau: string; sep: string }[] = [];
  let prof = 0;
  let debut = 0;
  let sepAvant = "";
  for (let i = 0; i < latex.length; i++) {
    const c = latex[i];
    if (c === "\\") {
      const m = /^\\([a-zA-Z]+)/.exec(latex.slice(i));
      if (m && m[1] === "left") prof++;
      if (m && m[1] === "right") prof--;
      if (prof === 0) {
        const n = coupe(i);
        if (n > 0) {
          out.push({ morceau: latex.slice(debut, i), sep: sepAvant });
          sepAvant = latex.slice(i, i + n);
          debut = i + n;
          i += n - 1;
          continue;
        }
      }
      i += m ? m[0].length - 1 : 1;
      continue;
    }
    if (c === "{") prof++;
    else if (c === "}") prof--;
    else if (prof === 0) {
      const n = coupe(i);
      if (n > 0) {
        out.push({ morceau: latex.slice(debut, i), sep: sepAvant });
        sepAvant = latex.slice(i, i + n);
        debut = i + n;
        i += n - 1;
      }
    }
  }
  out.push({ morceau: latex.slice(debut), sep: sepAvant });
  return out;
}

/** Longueur approchée d'une formule une fois rendue (commandes comptées pour un signe, accolades et espaces retirés). */
function longueurVisible(latex: string): number {
  return latex
    .replace(/\\(left|right|dfrac|frac|text|mathbb|vec|overrightarrow|quad|,|;|!|\s)/g, "")
    .replace(/\\[a-zA-Z]+/g, "#")
    .replace(/[{}\s^_]/g, "").length;
}

/** Relation puis membre : une espace après une commande (« \\neq x », jamais « \\neqx »). */
const coller = (sep: string, morceau: string) => `${sep}${/[a-zA-Z]$/.test(sep) ? " " : ""}${morceau.trim()}`;

/**
 * Une transformation par ligne (convention du corrigé « comme au tableau », lisible sur téléphone) : une ligne qui
 * enchaîne plusieurs égalités séparées par « , », « ; » ou `\quad` est coupée en lignes ; ⟺ et ⇒ ouvrent une ligne ;
 * une chaîne « A = B = C » (=, <, >, ≈, ≠…) de plus de deux relations, ou de deux si elle est longue, est coupée en
 * « A = B », « = C ».
 * `\quad\text{ou}\quad` passe en tête de la ligne suivante (« ou x = … »). La justification reste sur la première ligne.
 */
export function eclaterLigneCalcul(l: LigneCalcul): LigneCalcul[] {
  const seps = [",\\quad ", ",\\quad", "\\quad\\text{ou}\\quad ", "\\quad\\text{ou}\\quad", "\\quad\\text{et}\\quad ", "\\quad\\text{et}\\quad", "\\ \\text{ou}\\ ", "\\ \\text{et}\\ ", ",\\ ", "\\ ;\\ ", "\\quad ", "\\quad"];
  const parties = couperNiveau0(l.latex, (i) => {
    for (const sp of seps) if (l.latex.startsWith(sp, i)) return sp.length;
    return 0;
  })
    .map(({ morceau, sep }) => {
      const mot = /\\text\{(ou|et)\}/.exec(sep);
      return (mot ? `\\text{${mot[1]}}\\ ` : "") + morceau.trim();
    })
    .filter((m) => m !== "")
    // Une condition entre parenthèses (« f(x) = x − 3 \quad (x ≠ 2) ») reste sur la ligne qu'elle précise.
    .reduce<string[]>((acc, m) => {
      if (acc.length && /^\([^()]*\)$/.test(m)) acc[acc.length - 1] += `\\quad ${m}`;
      else acc.push(m);
      return acc;
    }, []);
  // Les implications (⟺, ⇒) ouvrent une nouvelle ligne, puis une chaîne de plus de deux relations est coupée.
  const fleches = parties.flatMap((p) =>
    couperNiveau0(p, (i) => {
      const m = /^\\(iff|Rightarrow|Leftrightarrow)(?![a-zA-Z])/.exec(p.slice(i));
      return m ? m[0].length : 0;
    })
      .map(({ morceau, sep }) => `${sep}${sep ? " " : ""}${morceau.trim()}`.trim())
      .filter((m) => m !== ""),
  );
  const lignes: string[] = [];
  for (const p of fleches) {
    const tete = /^\\(iff|Rightarrow|Leftrightarrow|text\{(?:ou|et)\}\\ )/.exec(p)?.[0] ?? "";
    const corps = p.slice(tete.length);
    const rel = couperNiveau0(corps, (i) => {
      const c = corps[i];
      if (c === "=" || c === "<" || c === ">") return 1;
      const m = /^\\([a-zA-Z]+)/.exec(corps.slice(i));
      return m && RELATIONS_ECLATEES.has(m[1]) ? m[0].length : 0;
    });
    // « x = 0 : cos 0 = 1 » (texte entre deux égalités) : jamais coupé.
    if (rel.length <= 2 || (rel.length === 3 && longueurVisible(p) <= 24) || p.includes(" : ")) {
      lignes.push(p);
      continue;
    }
    lignes.push(`${tete}${rel[0].morceau.trim()}${coller(rel[1].sep, rel[1].morceau)}`);
    for (let k = 2; k < rel.length; k++) lignes.push(coller(rel[k].sep, rel[k].morceau));
  }
  if (lignes.length <= 1) return [l];
  return lignes.map((latex, k) => (k === 0 && l.justification !== undefined ? { latex, justification: l.justification } : { latex }));
}

export type PhaseDetective = "ligne" | "erreur" | "correction";
export const PHASES_DETECTIVE: PhaseDetective[] = ["ligne", "erreur", "correction"];

/** Champs communs à toute instance d'un détective. */
export interface ExerciceDetective56 {
  /** Type d'erreur commis par l'élève fictif (= variante, réponse de l'écran 2). */
  variante: string;
  /** Lignes justes avant la ligne fausse (0 à 3), tiré en dernier. */
  av: number;
  /** Ordre des quatre descriptions de l'écran 2 (identifiants : la variante et trois leurres). */
  options: string[];
  /** Ordre d'affichage des conclusions (correction par choix) : 0 = la bonne ; indices hors limites ignorés. */
  ordreCorrection: number[];
}

export interface LigneCopie {
  f: Frag[];
  /** Règle employée par la ligne (aide 2 de l'écran « ligne »). */
  regle: string;
}

export interface BlocCorrige {
  utilise: Frag[];
  lignes?: LigneCalcul[];
}

export type CorrectionDetective =
  | {
      genre: "choix";
      /** Fin de la consigne (« quelle conclusion faut-il écrire ? »). */
      consigne: Frag[];
      /** Conclusions proposées ; la PREMIÈRE est la bonne. */
      options: Frag[][];
      explication?: string;
    }
  | {
      genre: "champs";
      /** Fin de la consigne après « Corrige la résolution à partir de la ligne k : ». */
      consigne: Frag[];
      champs: ChampEcran[];
      enLigne?: boolean;
      diagnostiquer: (v: string[]) => StatutVerification[];
      /** Message ciblé (jamais la réponse), appelé seulement si la saisie n'est pas juste. */
      piege?: (v: string[]) => Frag[] | null;
      /** Valeur approchée alors que la valeur exacte est demandée : message SANS tentative. */
      approchee?: (v: string[]) => string | null;
      messageIllisible: string;
      reponse: Frag[];
      /** Désignation sur la figure : la figure touchable remplace celle de l'énoncé sur cet écran. */
      designation?: boolean;
    };

export interface ScenarioDetective {
  /** L'exercice que l'élève devait faire. */
  enonce: Frag[];
  tableau?: TableauDonnees | null;
  /** Figure SVG de l'énoncé (écran et papier). */
  figure?: string | null;
  /** Trois lignes JUSTES qui peuvent précéder la ligne fausse (on garde les `av` dernières). */
  avant: [LigneCopie, LigneCopie, LigneCopie];
  /** La ligne fausse : elle doit se lire seule (quand `av` = 0, elle ouvre la copie). */
  fausse: LigneCopie;
  /** Lignes qui découlent correctement de la ligne fausse. */
  apres: LigneCopie[];
  /** Règle du cours, avec son renvoi « (cours, point n) » : aide 2 de l'écran « erreur », aide 1 de la correction. */
  regleCours: AideEcran;
  /** Aide 2 de la correction : la méthode, jamais la réponse. */
  aideCorrection: AideEcran;
  correction: CorrectionDetective;
  /** a) la ligne refaite (« et non … comme dans la copie »). */
  corrigeA: BlocCorrige;
  /** b) la règle juste du cours. */
  corrigeB: BlocCorrige;
  /** c) la résolution reprise à partir de la ligne fausse. */
  corrigeC: BlocCorrige;
  verificationC?: BlocCorrige;
  /** Piège de l'étape c) du corrigé. */
  piegeC: Frag[];
}

export interface CopieDetective extends ScenarioDetective {
  lignes: Frag[][];
  /** Indice (0-based) de la ligne fausse. */
  ligneFausse: number;
  regles: string[];
}

export interface SpecDetective<E extends ExerciceDetective56> {
  scenario: (e: E) => ScenarioDetective;
  /** Description d'un type d'erreur (variante ou leurre), en fragments. */
  description: (id: string) => Frag[];
}

/** Mini-syntaxe « texte $latex$ texte » → fragments. */
export function fragsMini(s: string): Frag[] {
  return s
    .split("$")
    .map((m, i) => (i % 2 ? lx(m) : tx(m)))
    .filter((f) => f.valeur !== "");
}

export function melanger<T>(t: readonly T[]): T[] {
  const r = [...t];
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
}
export const entier = (a: number, b: number) => a + Math.floor(Math.random() * (b - a + 1));
export function parmi<T>(t: readonly T[]): T {
  return t[Math.floor(Math.random() * t.length)];
}

/** Champs communs d'une instance, tirés APRÈS les données (ordre des descriptions, des conclusions, puis `av`). */
export function finInstance(variante: string, leurres: string[]): ExerciceDetective56 {
  const options = melanger([variante, ...leurres]);
  const ordreCorrection = melanger([0, 1, 2, 3, 4]);
  return { variante, options, ordreCorrection, av: entier(0, 3) };
}

const fr = (x: unknown) => x as FragmentConsigne[];

export const CONSIGNE_GLOBALE_DETECTIVE =
  "Une seule ligne de cette résolution est fausse (les lignes suivantes en découlent). Trouve-la, explique l'erreur et corrige la résolution.";

/** Tous les outils d'un détective : modèle (copie), définition d'écrans, corrigé, adaptateur papier. */
export function outilsDetective<E extends ExerciceDetective56>(spec: SpecDetective<E>) {
  const cache = new WeakMap<object, CopieDetective>();
  function copie(e: E): CopieDetective {
    const deja = cache.get(e);
    if (deja) return deja;
    const s = spec.scenario(e);
    const av = Math.max(0, Math.min(3, e.av));
    const avant = s.avant.slice(3 - av);
    const lignes = [...avant, s.fausse, ...s.apres];
    const c: CopieDetective = { ...s, lignes: lignes.map((x) => x.f), ligneFausse: avant.length, regles: lignes.map((x) => x.regle) };
    cache.set(e, c);
    return c;
  }
  const numero = (e: E) => copie(e).ligneFausse + 1;
  const corr = (e: E) => copie(e).correction;
  const optionsCorrection = (e: E): OptionEcran[] => {
    const c = corr(e);
    if (c.genre !== "choix") return [];
    return e.ordreCorrection.filter((k) => k < c.options.length).map((k) => ({ id: `C${k}`, fragments: c.options[k]! }));
  };

  function consigne(e: E, p: PhaseDetective): Frag[] {
    const k = numero(e);
    if (p === "ligne") return [tx("Quelle ligne est fausse ? (la première ligne qui contient une erreur) Choisis ta réponse.")];
    if (p === "erreur") return [tx(`Quelle erreur a été commise à la ligne ${k} ? Choisis ta réponse.`)];
    const c = corr(e);
    if (c.genre === "choix") return [tx(`Corrige la conclusion de l'élève à partir de la ligne ${k} : `), ...c.consigne];
    return [tx(`Corrige la résolution à partir de la ligne ${k} : `), ...c.consigne];
  }

  function reponse(e: E, p: PhaseDetective): Frag[] {
    if (p === "ligne") return [tx(`Ligne ${numero(e)}`)];
    if (p === "erreur") return spec.description(e.variante);
    const c = corr(e);
    return c.genre === "choix" ? c.options[0]! : c.reponse;
  }

  function diagnostiquer(e: E, p: PhaseDetective, v: string[]): StatutVerification[] {
    const st = (ok: boolean): StatutVerification => (ok ? "correct" : "not_equivalent");
    if (p === "ligne") return [st(v[0] === `L${numero(e)}`)];
    if (p === "erreur") return [st(v[0] === e.variante)];
    const c = corr(e);
    if (c.genre === "choix") return [st(v[0] === "C0")];
    return c.diagnostiquer(v);
  }

  function piege(e: E, p: PhaseDetective, v: string[]): Frag[] | null {
    const c = copie(e);
    if (p === "ligne") {
      const k = Number((v[0] ?? "").slice(1)) - 1;
      if (!Number.isInteger(k)) return null;
      if (k > c.ligneFausse) return [tx(`La ligne ${k + 1} découle correctement d'une ligne précédente : l'erreur est plus haut.`)];
      if (k < c.ligneFausse) return [tx(`La ligne ${k + 1} est juste : relis la règle employée par les lignes suivantes.`)];
      return null;
    }
    if (p === "erreur") return null;
    const k = c.correction;
    if (k.genre === "choix") return v[0] === "C0" ? null : k.explication ? [tx(k.explication)] : null;
    if (k.diagnostiquer(v).every((s) => s === "correct")) return null;
    return k.piege ? k.piege(v) : null;
  }

  function aide1(e: E, p: PhaseDetective): AideEcran {
    if (p === "ligne") return { texte: [tx("Contrôle les lignes l'une après l'autre : la règle employée est-elle juste ? Une ligne qui découle correctement d'une ligne fausse n'est pas « la » ligne fausse.")] };
    if (p === "erreur") {
      const k = numero(e);
      return { texte: [tx(k === 1 ? "Refais toi-même la ligne 1 à partir de l'énoncé, sans regarder la copie, puis compare." : `Refais toi-même la ligne ${k}, sans regarder la copie, puis compare.`)] };
    }
    return copie(e).regleCours;
  }
  function aide2(e: E, p: PhaseDetective): AideEcran | null {
    const c = copie(e);
    if (p === "ligne") return { texte: [tx("Règle employée par chaque ligne : "), ...c.regles.map((r, i) => tx(`${i > 0 ? " ; " : ""}ligne ${i + 1} : ${r}`)), tx(". Laquelle est mal appliquée ?")] };
    if (p === "erreur") return c.regleCours;
    return c.aideCorrection;
  }

  const definition: DefinitionEcrans<E, PhaseDetective> = {
    phases: () => PHASES_DETECTIVE,
    estChoix: (e, p) => p !== "correction" || corr(e).genre === "choix",
    mode: (e, p) => {
      if (p === "ligne") return { type: "choix", options: Array.from({ length: copie(e).lignes.length }, (_, i) => ({ id: `L${i + 1}`, fragments: [tx(`Ligne ${i + 1}`)] })) };
      if (p === "erreur") return { type: "choix", options: e.options.map((id) => ({ id, fragments: spec.description(id) })) };
      const c = corr(e);
      if (c.genre === "choix") return { type: "choix", options: optionsCorrection(e) };
      return { type: "champs", champs: c.champs, ...(c.enLigne ? { enLigne: true } : {}) };
    },
    libelle: (_e, p) => (p === "ligne" ? "Ligne fausse" : p === "erreur" ? "Erreur" : "Correction"),
    consigneGenerale: (e) => [tx("Un élève a résolu l'exercice suivant. "), ...copie(e).enonce, tx(" Une seule ligne de sa résolution est fausse ; les lignes suivantes en découlent.")],
    figure: (e, p) => {
      const c = corr(e);
      if (p === "correction" && c.genre === "champs" && c.designation) return null;
      return copie(e).figure ?? null;
    },
    tableau: (e) => copie(e).tableau ?? null,
    copie: (e, p) => ({ lignes: copie(e).lignes, signalee: p === "ligne" ? null : copie(e).ligneFausse }),
    consigne,
    aide1,
    aide2,
    aidesChoixDeuxNiveaux: true,
    approchee: (e, p, v) => {
      if (p !== "correction") return null;
      const c = corr(e);
      return c.genre === "champs" && c.approchee ? c.approchee(v) : null;
    },
    diagnostiquer,
    piege,
    piegeChoixRevele: true,
    bonneOption: (e, p) => (p === "ligne" ? `L${numero(e)}` : p === "erreur" ? e.variante : "C0"),
    messageIllisible: (e, p) => {
      const c = corr(e);
      return p === "correction" && c.genre === "champs" ? c.messageIllisible : "";
    },
    reponseAttendue: reponse,
    recap: reponse,
    explicationChoix: (e, p) => {
      if (p === "ligne") return `La première erreur est à la ligne ${numero(e)} ; les lignes suivantes en découlent.`;
      const c = corr(e);
      return p === "correction" && c.genre === "choix" ? (c.explication ?? "") : "";
    },
    correction: (e) => correctionDetaillee(e),
    apercuEnonce: (e) => [tx(`Copie d'élève de ${copie(e).lignes.length} lignes`)],
  };

  /** Corrigé « comme au tableau », une lettre par écran : a) la ligne refaite ; b) la règle ; c) la résolution reprise. */
  function correctionDetaillee(e: E): EtapeCorrection[] {
    const c = copie(e);
    const bloc = (lettre: string, b: BlocCorrige): EtapeCorrection[] => [utilise(lettre, fr(b.utilise)), ...(b.lignes && b.lignes.length ? [calcul(lettre, b.lignes.flatMap(eclaterLigneCalcul))] : [])];
    return [
      ...bloc("a", c.corrigeA),
      resultat("a", fr(reponse(e, "ligne"))),
      lignePiege("a", [texte("Signaler une ligne qui découle correctement de l'erreur : son raisonnement est juste, seul son point de départ est faux.")]),
      ...bloc("b", c.corrigeB),
      resultat("b", fr(reponse(e, "erreur"))),
      ...bloc("c", c.corrigeC),
      resultat("c", fr(reponse(e, "correction"))),
      ...(c.verificationC ? [verification("c", fr(c.verificationC.utilise), c.verificationC.lignes?.flatMap(eclaterLigneCalcul))] : []),
      lignePiege("c", fr(c.piegeC)),
    ];
  }

  /* ------------------------------ Papier ------------------------------ */
  function copieHtml(e: E): string {
    const c = copie(e);
    const items = c.lignes
      .map(
        (frs, i) =>
          `<div style="display:flex;align-items:baseline;margin:3px 0">` +
          `<span style="flex:0 0 2em;text-align:right;padding-right:0.6em;border-right:2px solid #c0392b;color:#555">${i + 1}</span>` +
          `<span style="flex:1 1 auto;min-width:0;padding-left:0.7em;overflow-x:auto;overflow-y:hidden">${fragmentsVersHtml(fr(frs))}</span></div>`,
      )
      .join("");
    return `${c.figure ?? ""}${c.tableau ? tableauHtml(c.tableau) : ""}<p class="paragraphe">Copie de l'élève :</p><div class="paragraphe copie-eleve">${items}</div>`;
  }
  const reponseBreve = (e: E): FragmentConsigne[] => [texte(`Ligne ${numero(e)} fausse. `), ...fr(spec.description(e.variante)), texte(" Correction : "), ...fr(reponse(e, "correction"))];

  function adaptateur(meta: {
    titreDocument: string;
    nomFichierBase: string;
    catalogue: { id: string; label: string }[];
    genererLibre: () => E;
    genererVariante: (id: string) => E;
    reponsesAcceptees: string;
  }): AdaptateurFeuilleExercices<E> {
    const construireEnonce = (e: E): SectionExercice => ({
      enteteFragments: fr([tx("Un élève a résolu l'exercice suivant. "), ...copie(e).enonce]),
      enteteHtml: copieHtml(e),
      questions: PHASES_DETECTIVE.map((p) => ({ consigne: fr(consigne(e, p)) })),
    });
    const enoncePapier = (e: E): EnoncePapier => ({
      section: { enteteFragments: fr([tx("Voici la résolution d'un exercice rédigée par un élève. "), ...copie(e).enonce]), enteteHtml: copieHtml(e), questions: [{ consigne: [texte(CONSIGNE_GLOBALE_DETECTIVE)] }] },
      etapesParQuestion: [["a", "b", "c"]],
      reponseBreve: reponseBreve(e),
    });
    const construireCorrection = (e: E): BlocCorrection[] => [{ type: "paragraphe", fragments: reponseBreve(e) }];
    const criteresDifficulte = (_e: E): CriteresDifficulte => ({ etapesTransformation: 3, etapesLecture: 0, methode: 1, piege: 0, nombres: 0, sansCharge: true });
    const bareme = (e: E): BaremeExercice => ({
      reponseFinale: reponseBreve(e),
      criteres: [
        { sousQuestion: "a", critere: [texte("Ligne fausse identifiée et justifiée : "), ...fr(reponse(e, "ligne"))], points: 1 },
        { sousQuestion: "b", critere: [texte("Erreur nommée, règle juste du cours")], points: 1 },
        { sousQuestion: "c", critere: [texte("Résolution reprise : "), ...fr(reponse(e, "correction"))], points: 2 },
      ],
      erreursFrequentes: [
        { description: [texte("Ligne signalée = une conséquence de l'erreur au lieu de la ligne qui la cause")], cout: "0 pt sur la ligne" },
        { description: [texte("Erreur seulement constatée (« c'est faux ») sans nommer la règle du cours")], cout: "moitié des points de l'explication" },
        { description: [texte("Ligne fausse corrigée sans reprendre la suite de la résolution")], cout: "moitié des points de la correction" },
      ],
      reponsesAcceptees: [[texte(meta.reponsesAcceptees)]],
    });
    const profilInstance = (e: E): ProfilInstance => ({ casParticulier: null, forme: e.variante });
    return {
      titreDocument: meta.titreDocument,
      nomFichierBase: meta.nomFichierBase,
      genererInstance: meta.genererLibre,
      catalogueVariantes: meta.catalogue,
      genererInstanceAvecVariante: meta.genererVariante,
      construireEnonce,
      construireCorrection,
      criteresDifficulte,
      reponseBreve,
      correctionDetaillee,
      bareme,
      enoncePapier,
      profilInstance,
      groupesVerdict: [{ id: "groupe_erreur", label: "Copie d'élève (type d'erreur tiré au hasard)", variantes: meta.catalogue.map((c) => c.id) }],
    };
  }

  return { copie, numero, definition, correctionDetaillee, reponse, consigne, adaptateur, copieHtml };
}
