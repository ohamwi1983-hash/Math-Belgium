import type { AdaptateurFeuilleExercices, FragmentConsigne, PrecisionRegroupement, RegroupementInstance, SectionExercice } from "./genererFeuilleExercices";

/**
 * Regroupement a), b), c) des exercices d'un même générateur qui ont la même consigne générale
 * (décision de l'utilisateur : « pour des économies de place et une certaine cohérence, regroupe dans
 * les feuilles d'exercices, de remédiation, d'évaluation et d'examen tous les exercices au sein d'un
 * même générateur qui ont la même consigne générale, comme pour les vrai ou faux »).
 *
 * Ce module remplit le champ `AdaptateurFeuilleExercices.regroupement` à partir de l'énoncé PAPIER
 * réel de l'instance (jamais une seconde source) : l'énoncé imprimé (`enoncePapier`, sinon
 * `construireEnonce`) est sérialisé — formules entre « $ », consigne d'une question unique après un
 * saut de ligne — puis découpé par l'expression régulière de la table `REGROUPEMENTS` : la LIGNE (les
 * données de l'instance : l'équation, « f(x) = … », « cercle d'équation … ») est recopiée telle
 * qu'elle est imprimée, la consigne commune est écrite à la forme « chaque » (« Résous chaque
 * équation par la méthode la plus rapide. »), et une précision propre à certaines variantes (« Donne
 * le rayon en valeur exacte. ») est repérée par un groupe nommé `p_<id>`. Un énoncé que le motif ne
 * reconnaît pas ou à plusieurs questions (vraies questions a) b) c) d'un problème) → `null` :
 * l'instance reste un exercice ordinaire, rendu inchangé. Générateurs à GRAPHIQUE (entrée
 * `figure: true`) : la figure de l'énoncé papier (`enteteHtml`) devient celle de la ligne
 * (`figureHtml`, recopiée telle quelle), la ligne de texte peut être vide (gen10 : la courbe est la
 * seule donnée) ; sans `figure: true`, un énoncé à figure n'est jamais regroupé.
 *
 * Ajouter un générateur : une entrée dans `REGROUPEMENTS` (relire son énoncé papier sur TOUTES ses
 * variantes ; le motif doit reconnaître chacune — sinon elle n'est simplement jamais regroupée).
 * Écartés et raisons : `.claude/rules/feuilles-evaluations.md`, section « Regroupement a), b), c) ».
 */

type Groupes = Record<string, string | undefined>;

export interface FormeRegroupement {
  /** Motif sur l'énoncé papier sérialisé (formules entre « $ », espaces insécables lus comme des
   * espaces, apostrophe typographique lue « ' », « \n » avant la consigne d'une question unique). */
  motif: RegExp;
  /** Consigne commune (mini-syntaxe : formules entre « $ ») ; fonction : construite depuis les
   * groupes nommés du motif (partie de la consigne propre à une variante). `null` = pas de regroupement. */
  consigne: string | ((g: Groupes) => string | null);
  /** Ligne (mini-syntaxe) ; défaut : le groupe `ligne`. */
  ligne?: (g: Groupes) => string;
  /** Générateur à graphique : consigne et ligne quand toutes les lignes du groupe ont la même figure
   * (imprimée une seule fois, sous la consigne). */
  figureCommune?: { consigne: (g: Groupes) => string; ligne: (g: Groupes) => string };
}

export interface SpecRegroupement {
  formes: FormeRegroupement[];
  /** Précisions fusionnables : le groupe nommé `p_<id>` du motif, non vide, active la précision `id`. */
  precisions?: Record<string, { texte: string; pluriel?: string }>;
  /** Générateur à graphique : l'énoncé papier peut avoir une figure (`enteteHtml`), qui devient la
   * figure de la ligne ; la ligne de texte peut alors être vide. */
  figure?: boolean;
}

/* ----------------------------------------------------------------------------------------------
 * Sérialisation de l'énoncé papier
 * -------------------------------------------------------------------------------------------- */

const lisible = (t: string) => t.replace(/[   ]/g, " ").replace(/’/g, "'");

/** Énoncé papier d'une instance, sérialisé — `null` s'il a une figure (sauf `avecFigure` : générateur
 * à graphique, la figure est rendue à part), plusieurs questions, ou un texte qui contient « $ »
 * (jamais vu : la sérialisation serait ambiguë). */
export function enoncePapierSerialise(section: SectionExercice, avecFigure = false): string | null {
  if (section.enteteHtml && !avecFigure) return null;
  if (section.questions.length > 1) return null;
  const morceaux = [section.enteteFragments ?? [], ...section.questions.map((q) => q.consigne)];
  const textes: string[] = [];
  for (const fragments of morceaux) {
    let s = "";
    for (const f of fragments) {
      if (f.type === "latex") s += `$${f.valeur}$`;
      else if (f.valeur.includes("$")) return null;
      else s += lisible(f.valeur);
    }
    textes.push(s.trim());
  }
  return textes.filter((t) => t.length > 0).join("\n");
}

/** Mini-syntaxe « texte $formule$ texte » → fragments (texte vide retiré, bords sans espaces). */
export function fragmentsDepuis(miniSyntaxe: string): FragmentConsigne[] {
  const morceaux = miniSyntaxe.split("$");
  const fragments: FragmentConsigne[] = [];
  morceaux.forEach((m, i) => {
    if (i % 2 === 1) fragments.push({ type: "latex", valeur: m });
    else if (m.length > 0) fragments.push({ type: "texte", valeur: m });
  });
  const premier = fragments[0];
  if (premier?.type === "texte") premier.valeur = premier.valeur.replace(/^\s+/, "");
  const dernier = fragments[fragments.length - 1];
  if (dernier?.type === "texte") dernier.valeur = dernier.valeur.replace(/\s+$/, "");
  return fragments.filter((f) => f.type === "latex" || f.valeur.length > 0);
}

/** Première lettre en minuscule (« Détermine … » → « détermine … »), pour une consigne précédée de
 * « Dans chaque cas, ». */
export function minusculeInitiale(t: string): string {
  return t.length === 0 ? t : t[0].toLocaleLowerCase("fr") + t.slice(1);
}

/** Découpe un énoncé papier sérialisé selon une spécification (fonction pure, testée seule).
 * `figureHtml` : figure de l'énoncé papier (générateur à graphique), recopiée dans la ligne. */
export function decouperEnonce(spec: SpecRegroupement, enonce: string, figureHtml?: string): RegroupementInstance | null {
  for (const forme of spec.formes) {
    const m = forme.motif.exec(enonce);
    if (!m) continue;
    const g: Groupes = m.groups ?? {};
    const consigne = typeof forme.consigne === "string" ? forme.consigne : forme.consigne(g);
    if (consigne === null) continue;
    // Générateur à graphique : la ligne de texte peut être vide (la figure est la donnée).
    const ligne = (forme.ligne ? forme.ligne(g) : g.ligne) ?? (spec.figure ? "" : undefined);
    if (ligne === undefined || (!ligne && !(spec.figure && figureHtml))) continue;
    const precisions: PrecisionRegroupement[] = [];
    for (const [nom, valeur] of Object.entries(g)) {
      if (!nom.startsWith("p_") || !valeur) continue;
      const id = nom.slice(2);
      const p = spec.precisions?.[id];
      if (!p) continue;
      precisions.push({ id, fragments: fragmentsDepuis(p.texte), ...(p.pluriel ? { pluriel: fragmentsDepuis(p.pluriel) } : {}) });
    }
    return {
      consigne: fragmentsDepuis(consigne),
      ligne: fragmentsDepuis(ligne),
      ...(precisions.length > 0 ? { precisions } : {}),
      ...(spec.figure && figureHtml ? { figureHtml } : {}),
      ...(spec.figure && figureHtml && forme.figureCommune
        ? { figureCommune: { consigne: fragmentsDepuis(forme.figureCommune.consigne(g)), ligne: fragmentsDepuis(forme.figureCommune.ligne(g)) } }
        : {}),
    };
  }
  return null;
}

/** Adaptateur identique, dont `regroupement` découpe l'énoncé papier selon `REGROUPEMENTS[id]`
 * (même enveloppe que les autres champs dans le registre). Sans entrée : adaptateur inchangé. */
export function avecRegroupement<T>(id: string, adaptateur: AdaptateurFeuilleExercices<T>): AdaptateurFeuilleExercices<T> {
  const spec = REGROUPEMENTS[id];
  if (!spec || adaptateur.regroupement) return adaptateur;
  return {
    ...adaptateur,
    regroupement: (instance) => {
      const section = adaptateur.enoncePapier ? adaptateur.enoncePapier(instance).section : adaptateur.construireEnonce(instance);
      const enonce = enoncePapierSerialise(section, !!spec.figure);
      return enonce === null ? null : decouperEnonce(spec, enonce, section.enteteHtml);
    },
  };
}

/* ----------------------------------------------------------------------------------------------
 * Table des générateurs regroupés (énoncé papier « consigne + données », sans vraies questions ;
 * générateurs à graphique : entrées `fig(…)` en fin de table). `M` = une formule.
 * -------------------------------------------------------------------------------------------- */

const M = String.raw`\$[^$]*\$`;
const re = (source: string) => new RegExp(`^${source}$`, "s");
/** Formule mini-syntaxe. */
const f = (latex: string) => `$${latex}$`;

/** Une seule forme « consigne fixe + une formule ». */
function simple(motif: string, consigne: string): SpecRegroupement {
  return { formes: [{ motif: re(motif), consigne }] };
}

/** « Dans chaque cas, <question> » (la question de l'énoncé, première lettre en minuscule). */
const dansChaqueCas = (g: Groupes) => (g.q ? `Dans chaque cas, ${minusculeInitiale(g.q)}` : null);
/** Remplace un démonstratif (« cette équation ») par « chaque … » — `null` s'il est absent. */
const chaque = (texte: string | undefined, cherche: string, remplace: string) => (texte && texte.includes(cherche) ? texte.replace(cherche, remplace) : null);
/** Une seule forme « Dans chaque cas, <question> » (6e ch. 10, lot E). */
const simpleQ = (motif: string): SpecRegroupement => ({ formes: [{ motif: re(motif), consigne: dansChaqueCas }] });

/** Générateur à graphique : une figure par ligne (`figure: true`). */
const fig = (...formes: FormeRegroupement[]): SpecRegroupement => ({ figure: true, formes });
/** Formule sans le point (ou la virgule `{,}`) final écrit DANS la formule (« $f(x)<0.$ »). */
const sansPointFinal = (m: string | undefined) => (m ?? "").replace(/(?:\.|\{,\})\$$/, "$");
/** « Lis sur le graphique » → « Lis sur chaque graphique » (première occurrence de chaque tournure). */
function surChaque(q: string | undefined): string {
  let t = q ?? "";
  for (const [a, b] of [
    ["sur le graphique", "sur chaque graphique"],
    ["Par lecture du graphique", "Par lecture de chaque graphique"],
    ["sur la figure", "sur chaque figure"],
  ] as const)
    t = t.replace(a, b);
  return t;
}

export const REGROUPEMENTS: Record<string, SpecRegroupement> = {
  /* ---------------------------------- 4e ---------------------------------- */
  gen1: simple(String.raw`Résous l'équation suivante par la méthode la plus rapide : (?<ligne>${M})\.`, "Résous chaque équation par la méthode la plus rapide."),
  gen2: simple(String.raw`Résous l'inéquation suivante à l'aide d'un tableau de signes : (?<ligne>${M})\.`, "Résous chaque inéquation à l'aide d'un tableau de signes."),
  gen3: simple(
    String.raw`Simplifie au maximum la fraction rationnelle (?<ligne>${M}), après avoir déterminé ses conditions d'existence\.`,
    "Simplifie au maximum chaque fraction rationnelle, après avoir déterminé ses conditions d'existence.",
  ),
  gen4: simple(String.raw`Résous dans ℝ l'équation (?<ligne>${M})\.`, "Résous dans ℝ chaque équation."),
  gen5: simple(
    String.raw`Résous l'inéquation suivante en étudiant le signe de chacun de ses facteurs : (?<ligne>${M})\.`,
    "Résous chaque inéquation en étudiant le signe de chacun de ses facteurs.",
  ),
  gen6: { formes: [{ motif: re(String.raw`Résous dans (?<R>${M}) l'inéquation suivante : (?<ligne>${M})\.`), consigne: (g) => `Résous dans ${g.R} chaque inéquation.` }] },
  gen7: {
    formes: [{ motif: re(String.raw`On considère la fonction (?<ligne>${M})\. Étudie cette fonction du second degré : (?<s>.+)`), consigne: (g) => `Étudie chaque fonction du second degré : ${g.s}` }],
  },
  gen116: {
    formes: [{ motif: re(String.raw`Résous dans ℝ l'équation \$(?<eq>[^$]*?)(?:\\text\{\.\})?\$\.?`), consigne: "Résous dans ℝ chaque équation.", ligne: (g) => f(g.eq ?? "") }],
  },
  gen115: {
    formes: [
      {
        motif: re(String.raw`(?<debut>m est un nombre réel\. Discute, selon les valeurs de m, le nombre de solutions de )l'équation \(E\)(?<milieu>, d'inconnue x\..*?)\s*\$\{?\(E\)\\ :\\ (?<eq>[^$]*?)\}?\$\.?`),
        consigne: (g) => `${g.debut}chaque équation${g.milieu}`,
        ligne: (g) => f(`{${g.eq}}`),
      },
    ],
  },
  gen13: { formes: [{ motif: re(String.raw`Étudie algébriquement la fonction (?<ligne>${M}) : (?<s>.+)`), consigne: (g) => `Étudie algébriquement chaque fonction : ${g.s}` }] },
  gen14: { formes: [{ motif: re(String.raw`On considère l'angle orienté (?<ligne>${M})\. Situe cet angle (?<s>.+)`), consigne: (g) => `Situe chaque angle orienté ${g.s}` }] },
  gen15: {
    formes: [
      { motif: re(String.raw`On considère l'angle (?<ligne>${M})\. Donne, sans calculatrice, la valeur exacte de (?<s>.+)\.`), consigne: (g) => `Donne, sans calculatrice, la valeur exacte de ${g.s} pour chaque angle.` },
    ],
  },
  gen16: { formes: [{ motif: re(String.raw`On donne (?<ligne>${M}, avec ${M})\. (?<q>Calcule .+)`), consigne: dansChaqueCas }] },
  gen17: {
    formes: [
      {
        motif: re(String.raw`Sachant que (?<donnees>.+), détermine sans calculatrice une valeur approchée de (?<cible>${M}) \(au millième\)\.`),
        consigne: "Détermine sans calculatrice une valeur approchée de chaque nombre (au millième), à l'aide des valeurs données.",
        ligne: (g) => `${g.cible}, sachant que ${g.donnees}`,
      },
    ],
  },
  gen18: {
    formes: [
      {
        motif: re(String.raw`On considère l'équation (?<ligne>${M}), avec (?<int>${M})\. Trouve toutes les valeurs de α satisfaisant cette équation dans cet intervalle\.`),
        consigne: (g) => `Trouve, pour chaque équation, toutes les valeurs de ${g.int} qui la satisfont.`,
      },
    ],
  },
  gen76: simple(String.raw`Calcule, sans calculatrice, la valeur exacte de : (?<ligne>${M})\.?`, "Calcule, sans calculatrice, la valeur exacte de chaque expression."),
  gen78: {
    formes: [{ motif: re(String.raw`Résous l'équation (?<ligne>${M}) pour (?<int>${M})\.(?<p_dixieme> Donne les angles au dixième de degré\.)?`), consigne: (g) => `Résous chaque équation pour ${g.int}.` }],
    precisions: { dixieme: { texte: "Donne les angles au dixième de degré." } },
  },
  gen22: {
    formes: [
      {
        motif: re(String.raw`On donne les vecteurs (?<vec>${M})(?:, ainsi que les points (?<pts>${M}))?\. Calcule les composantes du vecteur (?<t>${M})\.`),
        consigne: String.raw`Calcule, dans chaque cas, les composantes du vecteur $\vec{t}$.`,
        ligne: (g) => `${g.vec}${g.pts ? `, ${g.pts}` : ""} ; ${g.t}`,
      },
    ],
  },
  gen24: { formes: [{ motif: re(String.raw`On donne les (?:vecteurs|points) (?<ligne>${M})\. (?<q>.+)`), consigne: dansChaqueCas }] },
  gen25: { formes: [{ motif: re(String.raw`On donne les (?:vecteurs|points) (?<ligne>${M})\. (?<q>.+)`), consigne: dansChaqueCas }] },
  gen26: {
    formes: [
      {
        // La norme visée est une donnée de l'instance : elle va dans la ligne, pas dans la consigne.
        motif: re(String.raw`On donne le vecteur (?<v>${M}), où \$x\$ est un réel\. Détermine la ou les valeurs de \$x\$ pour lesquelles (?<norme>${M}), s'il en existe\.`),
        consigne: String.raw`Dans chaque cas, détermine la ou les valeurs du réel $x$ pour lesquelles le vecteur a la norme indiquée, s'il en existe.`,
        ligne: (g) => `${g.v} ; ${g.norme}`,
      },
      { motif: re(String.raw`On donne (?:le vecteur|les points) (?<ligne>${M})\. (?<q>.+)`), consigne: dansChaqueCas },
    ],
  },
  gen42: {
    formes: [
      {
        motif: re(String.raw`La droite d passe par (?<d>.+?)\. (?<q>Si c'est possible, .+|Détermine .+)`),
        consigne: (g) => `Pour chaque droite d : ${minusculeInitiale(g.q ?? "")}`,
        ligne: (g) => `d passe par ${g.d}`,
      },
    ],
  },
  gen44: {
    formes: [
      {
        motif: re(String.raw`Trace, dans un repère orthonormé sur ta feuille, la droite d (?:dont des équations paramétriques sont|d'équation) ?:\s*(?<ligne>${M})\.?`),
        consigne: "Trace, dans un repère orthonormé sur ta feuille, chacune des droites suivantes.",
      },
    ],
  },
  gen45: {
    formes: [
      {
        motif: re(String.raw`On donne la droite :\s*(?<d>${M})\n(?<q1>Détermine .+? passant par le point )\$(?<nom>[A-Z])(?<coord>\([^$]*\))\$(?<q2> et .+)`),
        consigne: (g) => `Dans chaque cas, ${minusculeInitiale(g.q1 ?? "")}${f(g.nom ?? "")}${g.q2}`,
        ligne: (g) => `${g.d} ; ${f(`${g.nom}${g.coord}`)}`,
      },
      { motif: re(String.raw`On donne les droites :\s*(?<ligne>${M})\n(?<q>.+)`), consigne: dansChaqueCas },
    ],
  },
  gen46: {
    formes: [{ motif: re(String.raw`On donne la droite d d'(?:équation|équations paramétriques) :\s*(?<ligne>${M})\n(?<q>.+)`), consigne: (g) => `Pour chaque droite d, ${minusculeInitiale(g.q ?? "")}` }],
  },
  gen47: { formes: [{ motif: re(String.raw`On donne :\s*(?<ligne>${M})\n(?<q>.+)`), consigne: dansChaqueCas }] },
  gen48: { formes: [{ motif: re(String.raw`On donne les droites :\s*(?<ligne>${M})\n(?<q>.+)`), consigne: dansChaqueCas }] },
  gen98: {
    formes: [
      { motif: re(String.raw`On donne les cercles (?<ligne>${M} et ${M})\.\n(?<q>Détermine .+)`), consigne: dansChaqueCas },
      { motif: re(String.raw`On donne le cercle (?<ligne>${M} et la parabole ${M})\.\n(?<q>Détermine .+)`), consigne: dansChaqueCas, ligne: (g) => `Cercle ${g.ligne}` },
    ],
  },
  gen96: { formes: [{ motif: re(String.raw`On donne le point (?<ligne>${M} et la droite ${M})\.\n(?<q>Détermine .+)`), consigne: dansChaqueCas, ligne: (g) => `Point ${g.ligne}` }] },
  // gen131 : « On considère le lieu des points M(x ; y) <description>. » + une consigne commune à toutes
  // les variantes ; la description du lieu est la ligne.
  gen131: {
    formes: [
      {
        motif: re(String.raw`On considère le lieu des points \$M\(x\\,;\\,y\)\$ (?<ligne>.+)\.\nReconnais ce lieu et détermine son équation \(ou ses équations\)\.`),
        consigne: "Reconnais chacun des lieux de points $M(x\\,;\\,y)$ ci-dessous et détermine son équation (ou ses équations).",
        ligne: (g) => `Points ${g.ligne}`,
      },
    ],
  },
  // gen130 : « réduire » et « simplifier » partagent la même consigne ; « démontrer » a la sienne
  // (les points cités restent hors de la ligne) ; « insérer » (données propres) n'est jamais regroupé.
  gen130: {
    formes: [
      {
        motif: re(String.raw`Réduis (?<ligne>${M}) à un seul vecteur \(multiplié au besoin par un nombre\) ou au vecteur nul\.`),
        consigne: "Réduis chaque expression à un seul vecteur (multiplié au besoin par un nombre) ou au vecteur nul.",
      },
      { motif: re(String.raw`Démontre que (?<ligne>${M}), quels que soient les points [^.]+\.`), consigne: "Démontre chaque égalité vectorielle, quels que soient les points qui y figurent." },
    ],
  },
  gen50: {
    formes: [
      {
        motif: re(String.raw`Détermine le centre et le rayon du (?<ligne>cercle d'équation ${M})\.(?<p_exacte> Donne le rayon en valeur exacte\.)?`),
        consigne: "Détermine le centre et le rayon de chaque cercle.",
      },
    ],
    precisions: { exacte: { texte: "Donne le rayon en valeur exacte.", pluriel: "Donne les rayons en valeur exacte." } },
  },
  gen52: simple(
    String.raw`Détermine le sommet S, le foyer F, le paramètre p et l'équation de la directrice d de la (?<ligne>parabole d'équation ${M})\.`,
    "Détermine le sommet S, le foyer F, le paramètre p et l'équation de la directrice d de chaque parabole.",
  ),
  // gen92 : « On donne le cercle Γ ≡ … et son point P(…). » / « la droite d ≡ … et le cercle Γ ≡ … » /
  // « le point C(…) et la droite d ≡ … », puis la consigne de la variante (une consigne par variante).
  gen92: {
    formes: [
      {
        motif: re(String.raw`On donne (?:le cercle|la droite|le point) (?<a>${M}) et (?:son point|le cercle|la droite) (?<b>${M})\.\n(?<q>.+)`),
        consigne: dansChaqueCas,
        ligne: (g) => `${g.a} et ${g.b}`,
      },
    ],
  },
  // gen93 : « On donne les points A(…), B(…) [et C(…) | et la droite d ≡ …]. » + consigne de la variante.
  gen93: { formes: [{ motif: re(String.raw`On donne les points (?<ligne>.+)\.\n(?<q>Détermine une équation du cercle .+)`), consigne: dansChaqueCas }] },
  // gen94 : « On donne le triangle ABC de sommets A(…), B(…) et C(…). » + consigne de la variante.
  gen94: { formes: [{ motif: re(String.raw`On donne le triangle ABC de sommets (?<ligne>.+)\.\n(?<q>.+)`), consigne: dansChaqueCas }] },
  // gen95 : « On considère la famille de droites dₘ ≡ … (m réel) [et la droite d ≡ … | et le point P(…)]. »
  gen95: {
    formes: [
      {
        motif: re(String.raw`On considère la famille de droites (?<f>${M}) \(m réel\)(?: et (?<x>la droite ${M}|le point ${M}))?\.\n(?<q>Détermine la ou les valeurs de m .+)`),
        consigne: dansChaqueCas,
        ligne: (g) => (g.x ? `${g.f} et ${g.x}` : `${g.f}`),
      },
    ],
  },
  gen11: {
    formes: [{ motif: re(String.raw`On considère la fonction (?<ligne>${M})\.\nDétermine la forme canonique de la fonction(?<s>.*)`), consigne: (g) => `Détermine la forme canonique de chaque fonction${g.s}` }],
  },
  gen30: {
    formes: [
      {
        motif: re(String.raw`Voici la répartition (?<serie>.+?)\.\nConstruis le tableau de fréquences complet de cette série(?<s>.*)`),
        consigne: (g) => `Construis le tableau de fréquences complet de chaque série${g.s}`,
        ligne: (g) => `Répartition ${g.serie}.`,
      },
    ],
  },
  gen113: { formes: [{ motif: re(String.raw`Équation : (?<ligne>${M})\.\n(?<q>.+)`), consigne: (g) => chaque(g.q, "cette équation", "chaque équation") }] },
  gen114: { formes: [{ motif: re(String.raw`Équation : (?<ligne>${M})\.\n(?<q>.+)`), consigne: (g) => chaque(g.q, "cette équation", "chaque équation") }] },
  gen126: {
    formes: [
      {
        motif: re(String.raw`On donne \$(?<fx>[^$]*?)(?:\\text\{\.\})?\$\.?\n(?<q>Écris f .+)`),
        consigne: (g) => `Pour chaque fonction f : ${minusculeInitiale(g.q ?? "")}`,
        ligne: (g) => f(g.fx ?? ""),
      },
    ],
  },

  /* ---------------------------------- 5e ---------------------------------- */
  "5gen1": simple(String.raw`On considère la fonction (?<ligne>${M})\. Détermine son domaine de définition, en justifiant\.`, "Détermine le domaine de définition de chaque fonction, en justifiant."),
  "5gen2": { formes: [{ motif: re(String.raw`On considère la fonction (?<ligne>${M})\. Écris f comme (?<s>.+)`), consigne: (g) => `Écris chaque fonction f comme ${g.s}` }] },
  "5gen3": {
    formes: [
      {
        motif: re(String.raw`Soient les fonctions (?<fg>${M} et ${M})\. Détermine l'expression simplifiée de (?<c>${M}) et son domaine de définition\.`),
        consigne: "Dans chaque cas, détermine l'expression simplifiée de la composée indiquée et son domaine de définition.",
        ligne: (g) => `${g.fg} ; ${g.c}`,
      },
      {
        motif: re(String.raw`Soient les fonctions (?<fg>${M} et ${M})\. Détermine l'expression simplifiée de (?<c>${M} et de ${M}), ainsi que leurs domaines de définition\.`),
        consigne: "Dans chaque cas, détermine l'expression simplifiée des deux composées indiquées, ainsi que leurs domaines de définition.",
        ligne: (g) => `${g.fg} ; ${(g.c ?? "").replace(" et de ", " et ")}`,
      },
    ],
  },
  "5gen6": {
    formes: [
      {
        motif: re(String.raw`Convertis en (?<u>degrés|radians) la mesure d'angle (?<ligne>${M})(?<r> \(en radians\))?\. (?<s>.+)`),
        consigne: (g) => `Convertis en ${g.u} chaque mesure d'angle${g.r ?? ""}. ${g.s}`,
      },
    ],
  },
  "5gen8": {
    formes: [{ motif: re(String.raw`On considère la fonction sinusoïdale (?<ligne>${M})\.\n(?<q>.+)`), consigne: (g) => chaque(g.q, "de cette fonction", "de chaque fonction") }],
  },
  "5gen10": {
    formes: [
      {
        motif: re(
          String.raw`Résous l'équation (?<ligne>${M}), (?<s>d'abord dans .+?)\.(?: Arrondis au centième les valeurs qui ne sont pas (?:(?<p_exactes>exactes)|(?<p_remarquables>des angles remarquables))\.)?`,
        ),
        consigne: (g) => `Résous chaque équation, ${g.s}.`,
      },
    ],
    precisions: {
      exactes: { texte: "Arrondis au centième les valeurs qui ne sont pas exactes." },
      remarquables: { texte: "Arrondis au centième les valeurs qui ne sont pas des angles remarquables." },
    },
  },
  "5gen11": {
    formes: [
      {
        motif: re(
          String.raw`On considère la fonction (?<fx>${M})\. Détermine où f atteint (?<ext>ses minimums|ses maximums|tous ses extremums \(maximums et minimums\)) : d'abord pour tout x réel \(k désigne un entier\), puis dans (?<int>.+?)\.`,
        ),
        consigne: (g) => `Pour chaque fonction f, détermine où f atteint ${g.ext} : d'abord pour tout x réel (k désigne un entier), puis dans l'intervalle indiqué.`,
        ligne: (g) => `${g.fx}, dans ${g.int}`,
      },
    ],
  },
  "5gen16": {
    formes: [
      {
        motif: re(String.raw`On considère la (?<ligne>suite (?:arithmétique|géométrique) définie par ${M})\. Cette suite converge-t-elle ou diverge-t-elle \? (?<s>.+)`),
        consigne: (g) => `Chaque suite converge-t-elle ou diverge-t-elle ? ${g.s}`,
      },
      {
        motif: re(String.raw`On considère la suite définie, (?<n>pour n ≥ 1), par (?<u>${M})\. Étudie la limite de cette suite (?<s>.+)`),
        consigne: (g) => `Étudie la limite de chaque suite ${g.s}`,
        ligne: (g) => `${g.u}, ${g.n}`,
      },
    ],
  },
  "5gen20": { formes: [{ motif: re(String.raw`(?<ligne>${M})\n(?<q>Détermine cette limite.+)`), consigne: (g) => chaque(g.q, "cette limite", "chaque limite") }] },
  "5gen64": simple(String.raw`Calcule la valeur exacte de la limite suivante : (?<ligne>${M})\.`, "Calcule la valeur exacte de chaque limite."),
  "5gen21": {
    formes: [
      { motif: re(String.raw`On considère la fonction (?<ligne>${M})\.\n(?<q>.+)`), consigne: (g) => `Pour chaque fonction f : ${minusculeInitiale(g.q ?? "")}` },
      // Famille « position » (lots B–D) : la fonction ET la droite asymptote donnée forment la ligne.
      {
        motif: re(String.raw`On considère la fonction (?<f>${M}) et la droite (?<d>${M}), asymptote (?<n>oblique|horizontale) de sa courbe\.\n(?<q>Étudie la position .+)`),
        consigne: (g) => `Pour chaque fonction f et sa droite asymptote d : ${minusculeInitiale(g.q ?? "")}`,
        ligne: (g) => `${g.f} ; ${g.d} (asymptote ${g.n})`,
      },
    ],
  },
  "5gen24": {
    formes: [
      {
        motif: re(String.raw`On considère la fonction (?<fx>${M})\. Étudie cette fonction : (?<s>.+?\(verticales, horizontale ou oblique\)\.)(?<rec> La courbe de f recoupe .+)?`),
        consigne: (g) => `Étudie chaque fonction : ${g.s}`,
        ligne: (g) => (g.rec ? `${g.fx} ; ${minusculeInitiale(g.rec.trim())}` : (g.fx ?? "")),
      },
    ],
  },
  "5gen26": {
    formes: [
      {
        motif: re(String.raw`On considère la fonction (?<fx>${M})\. Calcule le nombre dérivé (?<d>\S+) à partir de sa définition en termes de limite\.`),
        consigne: "Pour chaque fonction, calcule le nombre dérivé indiqué à partir de sa définition en termes de limite.",
        ligne: (g) => `${g.fx} ; ${f(g.d ?? "")}`,
      },
    ],
  },
  "5gen27": simple(String.raw`On considère la fonction (?<ligne>${M})\. Calcule sa dérivée f.?\(x\)\.`, "Calcule la dérivée de chaque fonction."),
  // Lot C (5e ch. 5) : f′ peut être donnée (« ; sa dérivée est … ») ; familles « pente donnée » et
  // « point extérieur » (la pente ou le point vont dans la ligne).
  "5gen28": {
    formes: [
      {
        motif: re(String.raw`On considère la fonction (?<fx>${M})(?: ; sa dérivée est (?<fp>${M}))?\.?\nDétermine l'équation de la tangente à la courbe de f au point d'abscisse (?<x>x = \S+?)\.(?<p_exactes> Donne des valeurs exactes \(racines carrées acceptées\)\.)?`),
        consigne: "Pour chaque fonction f, détermine l'équation de la tangente à la courbe de f au point d'abscisse indiqué.",
        ligne: (g) => `${g.fx}${g.fp ? ` (${g.fp})` : ""}, au point d'abscisse ${g.x}`,
      },
      {
        motif: re(String.raw`On considère la fonction (?<fx>${M})(?: ; sa dérivée est (?<fp>${M}))?\.?\n(?<q>Détermine les points de la courbe de f où la tangente est horizontale.+)`),
        consigne: (g) => `Pour chaque fonction f, ${minusculeInitiale(g.q ?? "")}`,
        ligne: (g) => `${g.fx}${g.fp ? ` (${g.fp})` : ""}`,
      },
      {
        motif: re(String.raw`On considère la fonction (?<fx>${M})(?: ; sa dérivée est (?<fp>${M}))?\.?\nDétermine les points de la courbe de f où la tangente a pour pente (?<m>\S+?), puis l'équation de la tangente en chacun de ces points\.`),
        consigne: "Pour chaque fonction f, détermine les points de la courbe de f où la tangente a la pente indiquée, puis l'équation de la tangente en chacun de ces points.",
        ligne: (g) => `${g.fx}${g.fp ? ` (${g.fp})` : ""}, pente ${g.m}`,
      },
      {
        motif: re(String.raw`On considère la fonction (?<fx>${M})(?: ; sa dérivée est (?<fp>${M}))?\.?\nLe point (?<P>P\(.+?\)) n'est pas sur la courbe de f\. Détermine les équations des tangentes à la courbe de f qui passent par P\.`),
        consigne: "Pour chaque fonction f, détermine les équations des tangentes à la courbe de f qui passent par le point P indiqué (P n'est pas sur la courbe).",
        ligne: (g) => `${g.fx}${g.fp ? ` (${g.fp})` : ""}, ${g.P}`,
      },
    ],
    precisions: { exactes: { texte: "Donne des valeurs exactes (racines carrées acceptées)." } },
  },
  "5gen29": {
    formes: [
      {
        motif: re(
          String.raw`On considère la fonction f ; (?<intro>sa dérivée f[′'] est donnée|ses dérivées f[′'] et f(?:″|'') sont données) : (?<ligne>${M})\n(?<q>.+?)(?: (?:(?<p_exactes>Donne des valeurs exactes\.)|(?<p_abscisses>Donne les abscisses en valeur exacte ; les valeurs de f peuvent être arrondies au centième\.)))?`,
        ),
        consigne: (g) => `Dans chaque cas, on considère la fonction f ; ${g.intro}. ${g.q}`,
      },
    ],
    precisions: {
      exactes: { texte: "Donne des valeurs exactes." },
      abscisses: { texte: "Donne les abscisses en valeur exacte ; les valeurs de f peuvent être arrondies au centième." },
    },
  },
  // 5e ch. 5, nouveaux générateurs 5gen68–5gen70 (5gen70 : vraies questions a) b) c) — écarté).
  "5gen68": {
    formes: [
      {
        motif: re(String.raw`Estime (?<n>${M}) sans calculatrice, à l'aide de l'approximation affine de la fonction (?<fx>${M})(?<rad> \(x en radians\))? près d'un nombre bien choisi\. La calculatrice affiche (?<c>${M}) : calcule l'erreur commise, à deux chiffres significatifs\.`),
        consigne: "Estime chaque nombre sans calculatrice, à l'aide de l'approximation affine de la fonction indiquée près d'un nombre bien choisi, puis calcule l'erreur commise, à deux chiffres significatifs, à l'aide de la valeur affichée par la calculatrice.",
        ligne: (g) => `${g.n}, avec ${g.fx}${g.rad ? " (x en radians)" : ""} ; calculatrice : ${g.c}`,
      },
    ],
  },
  "5gen69": {
    formes: [
      {
        motif: re(String.raw`On cherche une fonction (?<forme>${M}) dont la courbe admet (?<ligne>.+?)\. (?<q>Détermine a, b, c et d, .+)`),
        consigne: (g) => `Dans chaque cas, on cherche une fonction ${g.forme} dont la courbe vérifie les conditions données. ${g.q}`,
        ligne: (g) => (g.ligne ?? "").replace(/^./, (c) => c.toUpperCase()).replace(/, et qui passe par (les points|le point) /, " ; $1 "),
      },
    ],
  },
  "5gen46": { formes: [{ motif: re(String.raw`On note (?<ligne>${M}, ${M} et ${M})\. (?<q>Pour quelle.+)`), consigne: dansChaqueCas }] },
  // 5e ch. 6, lot H2 : la situation rédigée (deux grandeurs corrélées et la conclusion hâtive) est la ligne.
  "5gen80": simple(
    String.raw`(?<ligne>.+)\nCette corrélation traduit-elle une relation de cause à effet \? Explique-la : causalité plausible, cause commune \(nomme-la\), coïncidence, causalité inverse ou effet décalé dans le temps\.`,
    "Pour chaque situation, dis si la corrélation traduit une relation de cause à effet et explique-la : causalité plausible, cause commune (nomme-la), coïncidence, causalité inverse ou effet décalé dans le temps.",
  ),
  // 5e (6h), algèbre financière (chantier F) : la situation en contexte est la ligne.
  "56gen23": simple(
    String.raw`(?<ligne>.+)\nReconnais le type de problème, la grandeur cherchée et la formule à utiliser \(transformée si nécessaire\)\. Ne fais pas le calcul\.`,
    "Pour chaque situation, reconnais le type de problème, la grandeur cherchée et la formule à utiliser (transformée si nécessaire). Ne fais pas les calculs.",
  ),
  "5gen55": {
    formes: [{ motif: re(String.raw`Résous dans (?<int>${M}) l'inéquation (?<ligne>${M})\. (?<s>Donne .+)`), consigne: (g) => `Résous dans ${g.int} chaque inéquation. ${g.s}` }],
  },
  "5gen60": {
    formes: [
      {
        motif: re(String.raw`Soient (?<fg>${M} et ${M})\. Calcule la valeur exacte de (?<c>${M}), ou justifie que ce nombre n'existe pas\.`),
        consigne: "Dans chaque cas, calcule la valeur exacte du nombre indiqué, ou justifie que ce nombre n'existe pas.",
        ligne: (g) => `${g.fg} ; ${g.c}`,
      },
    ],
  },
  "5gen62": { formes: [{ motif: re(String.raw`Soit (?<ligne>${M} et ${M})\. (?<q>Détermine .+)`), consigne: dansChaqueCas }] },

  /* ---------------------------------- 6e ---------------------------------- */
  "6gen1": { formes: [{ motif: re(String.raw`On considère la fonction (?<ligne>${M})\. (?<s>Détermine son domaine\..+)`), consigne: (g) => `Pour chaque fonction f : ${minusculeInitiale(g.s ?? "")}` }] },
  "6gen2": simple(String.raw`Cette expression existe-t-elle \? Si oui, donne sa valeur exacte\. (?<ligne>${M})\.?`, "Chaque expression existe-t-elle ? Si oui, donne sa valeur exacte."),
  "6gen3": simple(String.raw`Résous dans ℝ l'équation (?<ligne>${M}), en justifiant chaque étape\.`, "Résous dans ℝ chaque équation, en justifiant chaque étape."),
  "6gen4": simple(String.raw`Dérive la fonction suivante : (?<ligne>${M})\s*Simplifie le résultat\.`, "Dérive chaque fonction et simplifie le résultat."),
  "6gen157": { formes: [{ motif: re(String.raw`Étudie la fonction (?<ligne>${M}) : (?<s>.+)`), consigne: (g) => `Étudie chaque fonction : ${g.s}` }] },
  // 6gen160 : seule la variante « valeurs » (données sans figure ni contexte) se regroupe.
  "6gen160": simple(String.raw`\$A\$ et \$B\$ sont deux événements tels que (?<ligne>.+)\.\nLes événements \$A\$ et \$B\$ sont-ils indépendants, incompatibles, ou ni l'un ni l'autre \? Justifie par un calcul\.`, "Dans chaque cas, les événements $A$ et $B$ ont les probabilités indiquées. Sont-ils indépendants, incompatibles, ou ni l'un ni l'autre ? Justifie par un calcul."),
  "6gen6": simple(String.raw`Calcule la limite suivante : (?<ligne>${M})\s*Justifie chaque étape\.`, "Calcule chaque limite. Justifie chaque étape."),
  "6gen7": simple(String.raw`Détermine le domaine puis calcule la dérivée de la fonction suivante : (?<ligne>${M})\.?`, "Détermine le domaine puis calcule la dérivée de chaque fonction."),
  "6gen9": simple(String.raw`Résous l'équation suivante : (?<ligne>${M})\s*Justifie chaque étape\.`, "Résous chaque équation. Justifie chaque étape."),
  "6gen10": simple(String.raw`Résous l'inéquation suivante : (?<ligne>${M})\.`, "Résous chaque inéquation."),
  // 6gen107 : consigne commune, ligne = l'expression à développer.
  "6gen107": simple(String.raw`Détermine le terme indépendant de \$x\$ dans le développement de (?<ligne>${M}), s'il existe\.\nJustifie chaque étape\.`, "Détermine, s'il existe, le terme indépendant de $x$ dans le développement de chaque expression. Justifie chaque étape."),
  "6gen145": { formes: [{ motif: re(String.raw`Calcule (?<ligne>${M}) sans calculatrice\. (?<s>Justifie .+)`), consigne: (g) => `Calcule chaque limite sans calculatrice. ${g.s}` }] },
  "6gen13": {
    formes: [
      {
        motif: re(String.raw`Sachant que (?<don>.+?), exprime en fonction de (?<vars>.+?) l'expression suivante : (?<ligne>${M})\.`),
        consigne: (g) => `Sachant que ${g.don}, exprime chaque expression en fonction de ${g.vars}.`,
      },
      {
        motif: re(String.raw`Sachant que (?<don>.+?), exprime d'abord la première expression (?<s>.+?) : (?<ligne>${M})\.`),
        consigne: (g) => `Sachant que ${g.don}, exprime, dans chaque cas, d'abord la première expression ${g.s}.`,
      },
    ],
  },
  "6gen14": {
    formes: [{ motif: re(String.raw`Résous l'équation suivante : (?<ligne>${M})\.(?<p_millieme> Donne chaque solution en valeur exacte ou arrondie au millième\.)?`), consigne: "Résous chaque équation." }],
    precisions: { millieme: { texte: "Donne chaque solution en valeur exacte ou arrondie au millième." } },
  },
  "6gen15": {
    formes: [
      {
        motif: re(String.raw`Résous l'inéquation logarithmique suivante : (?<ineq>${M})(?:\.|(?<suite>, où .+))`),
        consigne: "Résous chaque inéquation logarithmique.",
        ligne: (g) => `${g.ineq}${g.suite ?? ""}`,
      },
    ],
  },
  "6gen16": { formes: [{ motif: re(String.raw`Soit (?<ligne>${M})\. (?<q>.+)`), consigne: (g) => `Pour chaque fonction f : ${minusculeInitiale(g.q ?? "")}` }] },
  "6gen17": simple(String.raw`Calcule la limite suivante : (?<ligne>${M})\.?`, "Calcule chaque limite."),
  "6gen19": {
    formes: [
      {
        motif: re(String.raw`(?<rappel>Rappel : .+?\.) On donne (?<ligne>${M})\.\n(?<q>.+)`),
        consigne: (g) => `${g.rappel} ${chaque(g.q, "de cette fonction", "de chaque fonction") ?? `Dans chaque cas, ${minusculeInitiale(g.q ?? "")}`}`,
      },
    ],
  },
  "6gen87": {
    formes: [
      {
        motif: re(String.raw`On considère la fonction (?<fx>${M}) et son graphique \$C_f\$\. Détermine l'équation de la tangente à \$C_f\$ au point d'abscisse (?<x>${M})\. (?<s>Donne .+)`),
        consigne: (g) => `Pour chaque fonction f, de graphique $C_f$, détermine l'équation de la tangente à $C_f$ au point d'abscisse $x_0$ indiqué. ${g.s}`,
        ligne: (g) => `${g.fx}, ${g.x}`,
      },
      {
        motif: re(String.raw`On considère la fonction (?<fx>${M}) et son graphique \$C_f\$\. Détermine les équations de toutes les tangentes à \$C_f\$ parallèles à la droite (?<d>${M})\. (?<s>Donne .+)`),
        consigne: (g) => `Pour chaque fonction f, de graphique $C_f$, détermine les équations de toutes les tangentes à $C_f$ parallèles à la droite d indiquée. ${g.s}`,
        ligne: (g) => `${g.fx}, ${g.d}`,
      },
      {
        motif: re(String.raw`On considère la fonction (?<fx>${M}) et son graphique \$C_f\$\. Détermine l'équation de la tangente à \$C_f\$ qui passe par le point (?<p>${M})(?:, origine du repère)?\. (?<s>Donne .+)`),
        consigne: (g) => `Pour chaque fonction f, de graphique $C_f$, détermine l'équation de la tangente à $C_f$ qui passe par le point P indiqué. ${g.s}`,
        ligne: (g) => `${g.fx}, ${g.p}`,
      },
    ],
  },
  "6gen23": {
    formes: [{ motif: re(String.raw`Calcule une primitive F de la fonction f définie par (?<ligne>${M})(?<m> .+?)?\.`), consigne: (g) => `Calcule une primitive F de chaque fonction f${g.m ?? ""}.` }],
  },
  "6gen24": {
    formes: [
      {
        motif: re(String.raw`Détermine la primitive F de la fonction f définie par (?<fx>${M})(?: sur l'intervalle (?<i>${M}))? qui vérifie (?<c>${M})(?<m>, en calculant .+?)?\. (?<s>Donne .+)`),
        consigne: (g) => `Pour chaque fonction f, détermine la primitive F qui vérifie la condition indiquée${g.m ?? ""}. ${g.s}`,
        ligne: (g) => `${g.fx}${g.i ? ` sur ${g.i}` : ""} ; ${g.c}`,
      },
    ],
  },
  "6gen25": {
    formes: [
      {
        motif: re(String.raw`Calcule (?<int>${M}), où (?<fx>${M})(?<m> \(calcule une primitive de f [^)]*\))?\. (?<s>Donne .+)`),
        consigne: (g) => `Calcule chaque intégrale${g.m ?? ""}. ${g.s}`,
        ligne: (g) => `${g.int}, où ${g.fx}`,
      },
      {
        motif: re(String.raw`On considère la fonction f définie par (?<fx>${M})\. Détermine la ou les valeurs du réel m(?<app> appartenant à l'intervalle ${M})? telles que (?<eg>${M})\. (?<s>Donne .+)`),
        consigne: (g) => `Pour chaque fonction f, détermine la ou les valeurs du réel m telles que l'égalité indiquée soit vraie. ${g.s}`,
        ligne: (g) => `${g.fx} ; ${g.eg}${g.app ? `, m${g.app}` : ""}`,
      },
    ],
  },
  "6gen26": {
    formes: [{ motif: re(String.raw`(?<intro>.+?) Données : (?<ligne>.+?)\. (?<outro>(?:Calcule|Détermine) .+)`), consigne: (g) => `Dans chaque cas, ${minusculeInitiale(g.intro ?? "")} ${g.outro}` }],
  },
  "6gen27": {
    formes: [{ motif: re(String.raw`(?<intro>.+?) Données : (?<ligne>.+?)\. (?<outro>(?:Rappel|Calcule|Détermine) .+)`), consigne: (g) => `Dans chaque cas, ${minusculeInitiale(g.intro ?? "")} ${g.outro}` }],
  },
  "6gen28": {
    formes: [
      {
        motif: re(String.raw`(?<intro>.+?) Données : (?<don>.+?)\.(?<sub> Utilise la substitution ${M}\.)? (?<outro>Calcule .+)`),
        consigne: (g) => `Dans chaque cas, ${minusculeInitiale(g.intro ?? "")} ${g.outro}`,
        ligne: (g) => (g.sub ? `${g.don} ; ${minusculeInitiale(g.sub.trim())}` : (g.don ?? "")),
      },
    ],
  },
  "6gen34": simple(String.raw`Calcule et écris le résultat sous la forme \$a\+bi\$ : (?<ligne>${M})\.`, "Calcule et écris chaque résultat sous la forme $a+bi$."),
  "6gen35": {
    formes: [
      { motif: re(String.raw`Soit (?<ligne>\$z=[^$]*\$)\. (?<q>Calcule .+)`), consigne: dansChaqueCas },
      { motif: re(String.raw`Détermine les racines carrées complexes de (?<ligne>${M})\. (?<s>.+)`), consigne: (g) => `Détermine les racines carrées complexes de chaque nombre. ${g.s}` },
      {
        // « A, B, C sont 3 points… » / « A et B sont 2 points… » : le nom de point garde sa majuscule.
        motif: re(String.raw`(?<intro>A(?:, B, C sont 3| et B sont 2) points du plan, donnés par leurs affixes)\. (?<q>.+?) Données : (?<ligne>${M})\.`),
        consigne: (g) => `Dans chaque cas, ${g.intro}. ${g.q}`,
      },
    ],
  },
  "6gen36": {
    formes: [
      {
        motif: re(String.raw`Résous dans ℂ l'équation (?<eq>${M})(?<p_conjugue>, où \$\\bar z\$ désigne le conjugué de \$z\$)?\.(?<rac> Le polynôme admet .+?\.)? Donne les solutions sous la forme \$a\+bi\$\.`),
        consigne: "Résous dans ℂ chaque équation. Donne les solutions sous la forme $a+bi$.",
        ligne: (g) => (g.rac ? `${g.eq} (${minusculeInitiale(g.rac.trim().replace(/\.$/, ""))})` : (g.eq ?? "")),
      },
    ],
    precisions: { conjugue: { texte: String.raw`$\bar z$ désigne le conjugué de $z$.` } },
  },
  "6gen37": { formes: [{ motif: re(String.raw`(?:Soit|On donne) (?<ligne>${M}(?: et ${M})?)\. (?<q>.+)`), consigne: dansChaqueCas }] },
  "6gen38": (() => {
    const fin = String.raw` par le binôme de Newton\. On rappelle la formule de Moivre : .+`;
    const developpe = String.raw`en développant \$\(\\cos\(x\)\+i\\sin\(x\)\)\^\{\k<n>\}\$`;
    const suite = String.raw`en développant $(\cos(x)+i\sin(x))^{n}$ par le binôme de Newton. On rappelle la formule de Moivre : $(\cos(x)+i\sin(x))^{n}=\cos(nx)+i\sin(nx)$.`;
    return {
      formes: [
        {
          motif: re(String.raw`Exprime \$\\cos\((?<n>\d+)x\)\$ et \$\\sin\(\k<n>x\)\$ en fonction de \$\\cos\(x\)\$ et \$\\sin\(x\)\$, ${developpe}${fin}`),
          consigne: String.raw`Exprime $\cos(nx)$ et $\sin(nx)$ en fonction de $\cos(x)$ et $\sin(x)$ pour chaque valeur de n, ${suite}`,
          ligne: (g) => f(`n=${g.n}`),
        },
        {
          motif: re(String.raw`Exprime \$\\cos\((?<n>\d+)x\)\$ en fonction de \$\\cos\(x\)\$ seulement, ${developpe}${fin}`),
          consigne: String.raw`Exprime $\cos(nx)$ en fonction de $\cos(x)$ seulement pour chaque valeur de n, ${suite}`,
          ligne: (g) => f(`n=${g.n}`),
        },
        {
          motif: re(String.raw`Exprime \$\\frac\{\\sin\((?<n>\d+)x\)\}\{\\sin\(x\)\}\$ en fonction de \$\\cos\(x\)\$ seulement, ${developpe}${fin}`),
          consigne: String.raw`Exprime $\frac{\sin(nx)}{\sin(x)}$ en fonction de $\cos(x)$ seulement pour chaque valeur de n, ${suite}`,
          ligne: (g) => f(`n=${g.n}`),
        },
      ],
    };
  })(),
  "6gen40": {
    formes: [
      {
        motif: re(String.raw`Le point P a pour affixe (?<zp>${M})\. Calcule l'affixe de son image P. par (?<t>.+)\.`),
        consigne: "Dans chaque cas, calcule l'affixe de l'image P′ du point P par la transformation indiquée.",
        ligne: (g) => `${g.zp} ; ${g.t}`,
      },
      {
        motif: re(String.raw`On considère la transformation du plan qui associe au point M d'affixe \$z\$ le point M. d'affixe (?<ligne>${M})\. (?<s>Détermine .+)`),
        consigne: (g) => `Dans chaque cas, on considère la transformation du plan qui associe au point M d'affixe $z$ le point M′ d'affixe $z'$ indiquée. ${g.s}`,
      },
    ],
  },
  "6gen93": { formes: [{ motif: re(String.raw`Linéarise (?<ligne>${M}) : écris-la (?<s>.+)`), consigne: (g) => `Linéarise chaque fonction : écris-la ${g.s}` }] },
  "6gen98": {
    formes: [
      {
        motif: re(String.raw`On considère l'ensemble E des points M du plan complexe dont l'affixe \$z\$ vérifie (?<ligne>.+?)\.\n(?<q>.+)`),
        consigne: (g) => `Dans chaque cas, on considère l'ensemble E des points M du plan complexe dont l'affixe $z$ vérifie la condition indiquée. ${g.q}`,
      },
    ],
  },
  "6gen149": {
    formes: [
      {
        motif: re(String.raw`Soit (?<fx>${M})\. Détermine l'équation de la tangente à la courbe de \$f\$ au point d'abscisse (?<x>${M}) (?<s>\(.+\))\.`),
        consigne: (g) => `Pour chaque fonction f, détermine l'équation de la tangente à la courbe de $f$ au point d'abscisse indiqué ${g.s}.`,
        ligne: (g) => `${g.fx}, au point d'abscisse ${g.x}`,
      },
    ],
  },

  /* ----------- Générateurs à graphique : une figure par ligne (`figure: true`, lot 2) ----------- */
  /* 4e */
  gen8: fig({
    motif: re(String.raw`Le graphique ci-dessous représente une parabole, obtenue en transformant la parabole de référence (?<ref>${M})\. Détermine l'équation de cette parabole sous la forme (?<forme>${M})\.`),
    consigne: (g) => `Chaque graphique ci-dessous représente une parabole, obtenue en transformant la parabole de référence ${g.ref}. Détermine l'équation de chaque parabole sous la forme ${g.forme}.`,
    ligne: () => "",
  }),
  gen10: fig({
    motif: re(String.raw`Le graphique ci-dessous représente une fonction f obtenue en transformant l'une des fonctions de référence (?<refs>.+?)\. Détermine l'équation de f, sous sa forme la plus simple\.`),
    consigne: (g) => `Chaque graphique ci-dessous représente une fonction f obtenue en transformant l'une des fonctions de référence ${g.refs}. Détermine, dans chaque cas, l'équation de f, sous sa forme la plus simple.`,
    ligne: () => "",
  }),
  gen12: fig({
    // La valeur demandée (« sa valeur en x = 7 ») est propre à l'instance : elle passe dans la ligne.
    motif: re(String.raw`Le graphique ci-dessous représente une fonction f (?<leg>\(.+?\))\.\n(?<q1>Lis sur le graphique les caractéristiques de f : .+?, sa valeur en )(?<x>${M})(?<q2> \(si elle existe\) .+)`),
    consigne: (g) => `Chaque graphique ci-dessous représente une fonction f ${g.leg}. ${surChaque(g.q1)}l'abscisse indiquée${g.q2}`,
    ligne: (g) => `valeur en ${g.x}`,
  }),
  gen71: fig(
    {
      motif: re(String.raw`Une fonction f est obtenue en transformant une fonction de référence (?<t>\(translations, symétrie, étirement vertical\))\. Elle possède les caractéristiques suivantes\.\n(?<q>Trouve une expression de f et justifie ta démarche\.)`),
      consigne: (g) => `Dans chaque cas, une fonction f est obtenue en transformant une fonction de référence ${g.t} ; elle possède les caractéristiques indiquées. ${g.q}`,
      ligne: () => "",
    },
    {
      motif: re(String.raw`Une seule des quatre courbes ci-dessous respecte toutes les conditions suivantes\.\n(?<q>Laquelle \? Justifie .+)`),
      consigne: (g) => `Dans chaque cas, une seule des quatre courbes respecte toutes les conditions indiquées. ${g.q}`,
      ligne: () => "",
    },
  ),
  gen72: fig({
    motif: re(String.raw`On ne connaît de la fonction f que son domaine et son ensemble image\. Son graphique subit successivement les transformations ci-dessous, dans cet ordre ; on note g la fonction obtenue\.\n(?<q>Détermine le domaine et l'ensemble image de g\. .+)`),
    consigne: (g) => `Dans chaque cas, on ne connaît de la fonction f que son domaine et son ensemble image. Son graphique subit successivement les transformations indiquées, dans cet ordre ; on note g la fonction obtenue. ${g.q}`,
    ligne: () => "",
  }),
  gen117: fig({
    motif: re(String.raw`On a tracé la parabole (?<P>${M}) d'équation (?<eqP>${M}) \(trait plein\)(?<droite> et la droite (?<d>${M}) d'équation (?<eqd>${M}) \(pointillés\))?\. Résous graphiquement l'inéquation (?<ineq>${M})\.?\n(?<q>.+)`),
    consigne: (g) =>
      g.droite
        ? `On a tracé, dans chaque cas, la parabole ${g.P} d'équation ${g.eqP} (trait plein) et une droite ${g.d} (pointillés). Résous graphiquement chaque inéquation. ${g.q}`
        : `On a tracé, dans chaque cas, la parabole ${g.P} d'équation ${g.eqP} (trait plein). Résous graphiquement chaque inéquation. ${g.q}`,
    ligne: (g) => (g.droite && !/g\(x\)/.test(g.eqd ?? "") ? `${sansPointFinal(g.ineq)}, avec ${g.d} : ${g.eqd}` : sansPointFinal(g.ineq)),
  }),
  gen122: fig({
    motif: re(String.raw`Le point (?<M>${M}) est l'image de l'angle (?<t>${M}) \((?<int>${M})\) sur le cercle trigonométrique\. (?<s>Les lignes du quadrillage .+?)\n(?<q>Lis sur la figure .+)`),
    consigne: (g) => `Sur chaque figure, le point ${g.M} est l'image d'un angle ${g.t} (${g.int}) sur le cercle trigonométrique. ${g.s} ${surChaque(g.q)}`,
    ligne: () => "",
  }),
  gen123: fig({
    motif: re(String.raw`On a tracé la parabole d'équation (?<eq>${M})\. (?<s>Son sommet, .+?)\n(?<q>Lis sur le graphique .+)`),
    consigne: (g) => `On a tracé, dans chaque cas, la parabole d'équation ${g.eq}. ${g.s} ${surChaque(g.q)}`,
    ligne: () => "",
  }),
  gen124: fig({
    motif: re(String.raw`Voici un tableau de valeurs d'une fonction (?<f>${M}) (?<s>\(les valeurs de ${M} vont de 1 en 1\))\.\n(?<q>Calcule les différences premières.+)`),
    consigne: (g) => `Voici, dans chaque cas, un tableau de valeurs d'une fonction ${g.f} ${g.s}. ${g.q}`,
    ligne: () => "",
  }),
  gen125: (() => {
    const fin = String.raw` Détermine son équation, sous forme développée\.`;
    const consigne = "Détermine l'équation de chaque parabole, sous forme développée.";
    return fig(
      { motif: re(String.raw`Une parabole a pour sommet (?<S>${M}) et passe par le point (?<P>${M})\.${fin}`), consigne, ligne: (g) => `sommet ${g.S}, passe par le point ${g.P}` },
      { motif: re(String.raw`Une parabole coupe l'axe des x en (?<a>${M}) et en (?<b>${M}), et passe par le point (?<P>${M})\.${fin}`), consigne, ligne: (g) => `coupe l'axe des x en ${g.a} et en ${g.b}, passe par le point ${g.P}` },
      { motif: re(String.raw`On a tracé une parabole ; (?<s>le point ${M} marqué est sur un nœud du quadrillage)\.${fin}`), consigne, ligne: (g) => `parabole tracée ; ${g.s}` },
      { motif: re(String.raw`Une parabole passe par les points (?<pts>.+?)\.${fin}`), consigne, ligne: (g) => `passe par les points ${g.pts}` },
    );
  })(),
  gen128: fig({
    motif: re(String.raw`Voici quatre équations et leurs quatre paraboles, dans le désordre : (?<liste>.+?)\n(?<q>.+)`),
    consigne: (g) => `Dans chaque cas, voici quatre équations et leurs quatre paraboles, dans le désordre. ${g.q}`,
    ligne: (g) => sansPointFinal(g.liste),
  }),
  // gen135 (4e ch. 8, manuel) : seule la figure change d'une instance à l'autre.
  gen135: fig({
    motif: re(String.raw`On a dessiné en perspective cavalière le solide ABCDEF ci-dessous \(base ABC, dessus DEF\)\.\nCe solide, dont les faces sont supposées planes, peut-il exister \? Justifie\.`),
    consigne: "On a dessiné en perspective cavalière chacun des solides ABCDEF ci-dessous (base ABC, dessus DEF). Chacun de ces solides, dont les faces sont supposées planes, peut-il exister ? Justifie.",
    ligne: () => "",
  }),
  gen23: fig({
    // Exception « réponse graphique » (décision 2, audit 4e ch. 6) : la construction se trace sur la
    // figure de l'énoncé, jointe à la feuille.
    motif: re(String.raw`On donne les points (?<pts>${M}) ci-dessous\. Construis le vecteur (?<v>${M}) à partir du point de ton choix\. Trace ta construction sur la figure de l'énoncé, que tu joins à ta feuille\.`),
    consigne: "Construis chaque vecteur à partir du point de ton choix. Trace chaque construction sur sa figure, que tu joins à ta feuille.",
    ligne: (g) => `${g.v}, avec ${g.pts}`,
  }),
  gen27: fig({
    motif: re(String.raw`On considère la figure ci-dessous \((?<desc>[^)]+)\)\. Réduis l'expression suivante en un seul vecteur, désigné par deux points de la figure : (?<e>${M})\.`),
    consigne: "Réduis chaque expression en un seul vecteur, désigné par deux points de sa figure.",
    ligne: (g) => `${g.e} (${g.desc})`,
    // Même figure pour toutes les lignes (même hexagone…) : une seule figure, décrite une fois.
    figureCommune: { consigne: (g) => `On considère la figure ci-dessous (${g.desc}). Réduis chaque expression en un seul vecteur, désigné par deux points de la figure.`, ligne: (g) => g.e ?? "" },
  }),
  gen43: fig(
    {
      motif: re(String.raw`Détermine une équation cartésienne de la droite représentée ci-dessous \(sous la forme de ton choix\)\.`),
      consigne: "Détermine une équation cartésienne de chaque droite représentée ci-dessous (sous la forme de ton choix).",
      ligne: () => "",
    },
    { motif: re(String.raw`Détermine des équations paramétriques de la droite représentée ci-dessous\.`), consigne: "Détermine des équations paramétriques de chaque droite représentée ci-dessous.", ligne: () => "" },
  ),
  gen49: fig({
    motif: re(String.raw`Le graphique ci-dessous représente un cercle ; le point marqué P appartient à ce cercle\. Détermine l'équation cartésienne de ce cercle, sous la forme non développée (?<f>${M})\.`),
    consigne: (g) => `Chaque graphique ci-dessous représente un cercle ; le point marqué P appartient à ce cercle. Détermine l'équation cartésienne de chaque cercle, sous la forme non développée ${g.f}.`,
    ligne: () => "",
  }),
  gen51: fig({
    motif: re(String.raw`Le graphique ci-dessous représente une parabole, son foyer F et sa directrice d\. Détermine l'équation de cette parabole sous la forme réduite (?<f>${M}) \(selon son axe\)\.`),
    consigne: (g) => `Chaque graphique ci-dessous représente une parabole, son foyer F et sa directrice d. Détermine l'équation de chaque parabole sous la forme réduite ${g.f} (selon son axe).`,
    ligne: () => "",
  }),
  gen53: fig({
    motif: re(String.raw`On donne (?<donnees>le foyer .+? d'une parabole(?: et trois points .+? de ${M})?)\. (?<q>Construis au compas .+)`),
    consigne: (g) => `Dans chaque cas, on donne ${g.donnees}. ${g.q}`,
    ligne: () => "",
  }),
  gen82: fig(
    {
      motif: re(String.raw`Sur la figure \([^)]+\) : (?<l>.+?)\.\n(?<q>Écris .+)`),
      consigne: (g) => `Dans chaque cas, ${minusculeInitiale(g.q ?? "")}`,
      ligne: (g) => g.l ?? "",
    },
    { motif: re(String.raw`On donne (?<ligne>.+?)\.\n(?<q>.+)`), consigne: dansChaqueCas },
  ),
  gen83: fig(
    {
      motif: re(String.raw`On donne le point O et les vecteurs (?<uv>${M} et ${M}) ci-dessous\. Trace le vecteur (?<v>${M}) à partir du point O\. Trace ta construction sur la figure de l'énoncé, que tu joins à ta feuille\.`),
      consigne: (g) => `Dans chaque cas, on donne le point O et les vecteurs ${g.uv}. Trace le vecteur indiqué à partir du point O, sur la figure de l'énoncé, que tu joins à ta feuille.`,
      ligne: (g) => g.v ?? "",
    },
    {
      motif: re(String.raw`On donne les points A, B et C ci-dessous\. Place le point M tel que (?<r>${M})\. Trace ta construction sur la figure de l'énoncé, que tu joins à ta feuille\.`),
      consigne: "Dans chaque cas, on donne les points A, B et C. Place le point M tel que la relation indiquée soit vraie, sur la figure de l'énoncé, que tu joins à ta feuille.",
      ligne: (g) => g.r ?? "",
    },
    {
      motif: re(String.raw`Donne les composantes des vecteurs (?<uv>${M} et ${M}) tracés ci-dessous \(un carreau = une unité\)\.`),
      consigne: (g) => `Donne les composantes des vecteurs ${g.uv} tracés sur chaque figure (un carreau = une unité).`,
      ligne: () => "",
    },
  ),
  /* 5e */
  "5gen4": fig({
    motif: re(String.raw`Voici les graphes des fonctions f et g\. Les graphes ci-dessous (?<s>sont complets : .+?\))\. Calcule, si elles existent, les valeurs suivantes : (?<ligne>.+)\.`),
    consigne: (g) => `Dans chaque cas, voici les graphes de deux fonctions f et g. Les graphes ${g.s}. Calcule, si elles existent, les valeurs indiquées.`,
  }),
  "5gen9": fig({
    motif: re(String.raw`Le graphique ci-dessous représente une fonction sinusoïdale (?<f>${M}), avec (?<c>${M} et ${M})\.\n(?<q>Lis sur le graphique .+)`),
    consigne: (g) => `Chaque graphique ci-dessous représente une fonction sinusoïdale ${g.f}, avec ${g.c}. ${surChaque(g.q)}`,
    ligne: () => "",
  }),
  "5gen12": fig(
    {
      motif: re(String.raw`Détermine l'aire du (?<quoi>secteur balayé|segment circulaire)(?<s>.*?)\. Données : (?<ligne>${M})\. Donne l'aire arrondie à l'unité\.`),
      consigne: (g) => `Détermine l'aire de chaque ${g.quoi}${g.s}. Donne les aires arrondies à l'unité.`,
    },
    {
      motif: re(String.raw`Deux cercles de rayons r₁ et r₂ se coupent : (?<s>.+?)\. Détermine l'aire de la lentille (?<l>\(.+?\))\. Données : (?<ligne>${M})\. Donne l'aire arrondie à l'unité\.`),
      consigne: (g) => `Dans chaque cas, deux cercles de rayons r₁ et r₂ se coupent : ${g.s}. Détermine l'aire de la lentille ${g.l}. Donne les aires arrondies à l'unité.`,
    },
  ),
  "5gen22": fig({
    motif: re(String.raw`Le graphique ci-dessous représente une fonction f (?<leg>\(.+?\))\.\n(?<q>Lis sur le graphique .+)`),
    consigne: (g) => `Chaque graphique ci-dessous représente une fonction f ${g.leg}. ${surChaque(g.q)}`,
    ligne: () => "",
  }),
  "5gen30": fig({
    motif: re(String.raw`Le graphique ci-dessous représente une fonction f (?<leg>\(.+?\))\.\n(?<q>Par lecture du graphique : .+)`),
    consigne: (g) => `Chaque graphique ci-dessous représente une fonction f ${g.leg}. ${surChaque(g.q)}`,
    ligne: () => "",
  }),
  "5gen51": fig({
    motif: re(String.raw`On donne l'angle (?<t>${M}) \(en radians\)\. Le cercle trigonométrique est quadrillé aux valeurs remarquables\.\nRamène \k<t> dans (?<suite>.+)`),
    consigne: (g) => String.raw`Pour chaque angle $\theta$ (en radians) — le cercle trigonométrique est quadrillé aux valeurs remarquables —, ramène $\theta$ dans ${g.suite}`,
    ligne: (g) => g.t ?? "",
  }),
  "5gen52": fig({
    motif: re(String.raw`On donne (?<f>${M}) à représenter sur (?<i>${M})\n(?<q>.+? puis prolonge la courbe sur )\k<i>`),
    consigne: (g) => `Pour chaque fonction, ${minusculeInitiale(g.q ?? "")}l'intervalle indiqué.`,
    ligne: (g) => `${sansPointFinal(g.f)} à représenter sur ${sansPointFinal(g.i)}`,
  }),
  "5gen53": fig({
    motif: re(String.raw`Voici quatre expressions et leurs quatre courbes, dans le désordre : (?<liste>.+?)\n(?<q>.+)`),
    consigne: (g) => `Dans chaque cas, voici quatre expressions et leurs quatre courbes, dans le désordre. ${g.q}`,
    ligne: (g) => sansPointFinal(g.liste),
  }),
  "5gen65": fig(
    {
      motif: re(String.raw`Une fonction f de la forme (?<forme>${M}) admet (?<ligne>l'asymptote verticale d'équation ${M}, l'asymptote (?:horizontale|oblique) d'équation ${M}, et son graphe passe par le point ${M})\. (?<q>Détermine .+)`),
      consigne: (g) => `Dans chaque cas, une fonction f de la forme ${g.forme} admet les asymptotes indiquées et son graphe passe par le point donné. ${g.q}`,
      ligne: (g) => (g.ligne ?? "").replace(/^l'asymptote verticale d'équation /, "asymptote verticale ").replace(/, l'asymptote (horizontale|oblique) d'équation /, ", asymptote $1 ").replace(/, et son graphe passe par le point /, ", point "),
    },
    {
    motif: re(String.raw`Le graphique ci-dessous représente une fonction f de la forme (?<forme>${M}) (?<p>\(.+?\))\. (?<q>Détermine f\(x\).+)`),
    consigne: (g) => `Chaque graphique ci-dessous représente une fonction f de la forme ${g.forme} ${g.p}. Pour chacune, ${minusculeInitiale(g.q ?? "")}`,
    ligne: () => "",
    },
  ),
  "5gen63": fig({
    motif: re(String.raw`Les graphes de f et de g ci-dessous sont complets (?<p>\(.+?\))\. À l'aide de la droite (?<d>${M}), détermine (?<v>${M}) s'il existe ; justifie ta réponse\.`),
    consigne: (g) => `Dans chaque cas, les graphes de f et de g sont complets ${g.p}. À l'aide de la droite ${g.d}, détermine le nombre indiqué s'il existe ; justifie ta réponse.`,
    ligne: (g) => g.v ?? "",
  }),
  /* 6e */
  "6gen5": fig({
    motif: re(String.raw`On considère la fonction (?<ligne>${M})\. Indique lequel des graphiques représente f, (?<s>puis justifie .+)`),
    consigne: (g) => `Pour chaque fonction f, indique lequel des graphiques la représente, ${g.s}`,
  }),
  "6gen8": fig(
    {
      motif: re(String.raw`On considère la fonction (?<ligne>${M})\. Indique lequel des graphiques A à D représente (?<s>f.\. Justifie à partir de f.\(x\)\.)`),
      consigne: (g) => `Pour chaque fonction f, indique lequel des graphiques A à D représente ${g.s}`,
    },
    {
      motif: re(String.raw`On considère la fonction (?<ligne>${M})\. (?<s>Calcule f.\(x\), puis indique lequel des graphiques A à D représente f.\. Justifie\.)`),
      consigne: (g) => `Pour chaque fonction f, ${minusculeInitiale(g.s ?? "")}`,
    },
  ),
  "6gen11": fig({
    motif: re(String.raw`On considère la fonction (?<ligne>${M})\.\nÉtudie la fonction f : (?<s>.+)`),
    consigne: (g) => `Étudie chaque fonction f : ${g.s}`,
  }),
  "6gen18": fig({
    motif: re(String.raw`Le graphique est celui de (?<f>${M}), où a et b sont des nombres entiers\. Retrouve a et b à partir du graphique, puis écris l'expression de f\(x\)\. Sur le graphique : (?<ligne>.+)\.`),
    consigne: (g) => `Chaque graphique est celui d'une fonction ${g.f}, où a et b sont des nombres entiers. Dans chaque cas, retrouve a et b à partir du graphique, puis écris l'expression de f(x).`,
  }),
  "6gen20": fig({
    motif: re(String.raw`On considère la fonction (?<ligne>${M}), dont le graphique est donné \(f\), et quatre graphiques A à D\.\n(?<q>Indique lequel .+)`),
    consigne: (g) => `Pour chaque fonction f, dont le graphique est donné (f), et ses quatre graphiques A à D : ${minusculeInitiale(g.q ?? "")}`,
  }),
  "6gen21": fig({
    motif: re(String.raw`On considère la fonction suivante : (?<ligne>${M})\nÉtudie la fonction f : (?<s>.+)`),
    consigne: (g) => `Étudie chaque fonction f : ${g.s}`,
  }),
  "6gen77": fig(
    {
      motif: re(String.raw`La courbe ci-dessous représente une fonction (?<f>${M}) sur (?<I>${M}) (?<u>\(une case du quadrillage mesure une unité\))\. Sans chercher de primitive, calcule (?<int>${M}) à l'aide d'aires de figures simples\. Donne la valeur exacte\.`),
      consigne: (g) => `Chaque courbe ci-dessous représente une fonction ${g.f} ${g.u}. Sans chercher de primitive, calcule chaque intégrale à l'aide d'aires de figures simples. Donne les valeurs exactes.`,
      ligne: (g) => `${g.int} (${g.f} tracée sur ${g.I})`,
    },
    {
      motif: re(String.raw`La courbe ci-dessous représente une fonction (?<f>${M}) sur (?<I>${M}) (?<u>\(une case du quadrillage mesure une unité\))\. Sans chercher de primitive, compare l'intégrale (?<int>${M}) et l'aire de la région comprise entre la courbe de ${M}, l'axe des abscisses et les droites ${M} et ${M}\. (?<s>Calcule ces deux nombres \(valeurs exactes\)\.)`),
      consigne: (g) => `Chaque courbe ci-dessous représente une fonction ${g.f} ${g.u}. Sans chercher de primitive, compare, dans chaque cas, l'intégrale indiquée et l'aire de la région comprise entre la courbe de ${g.f}, l'axe des abscisses et les droites verticales menées par ses bornes. ${g.s}`,
      ligne: (g) => `${g.int} (${g.f} tracée sur ${g.I})`,
    },
  ),
  "6gen85": fig(
    {
      motif: re(String.raw`Le graphique ci-dessous est celui d'une fonction (?<f>${M}), (?<ou>où .+? sont inconnus)\. Détermine (?<q>.+)`),
      consigne: (g) => `Chaque graphique ci-dessous est celui d'une fonction ${g.f}, ${g.ou}. Pour chaque graphique, détermine ${g.q}`,
      ligne: () => "",
    },
    {
      motif: re(String.raw`Les courbes 1 à 4 ci-dessous représentent les fonctions A à D suivantes (?<p>\(asymptotes verticales en pointillés\)) : (?<ligne>.+?)\. (?<q>Associe chaque courbe à son expression, en justifiant\.)`),
      consigne: (g) => `Dans chaque cas, les courbes 1 à 4 représentent les fonctions A à D indiquées ${g.p}. ${g.q}`,
    },
  ),
  "6gen148": fig({
    motif: re(String.raw`La courbe ci-dessous représente la fonction (?<f>${M}), (?<ou>où .+? sont des nombres réels) ; la droite en pointillés est son asymptote\. Les points de la courbe d'abscisses (?<abs>.+?) sont sur des nœuds du quadrillage\. (?<q>Donne .+)`),
    consigne: (g) => `Chaque courbe ci-dessous représente une fonction ${g.f}, ${g.ou} ; la droite en pointillés est son asymptote. Pour chaque courbe, ${minusculeInitiale(g.q ?? "")}`,
    ligne: (g) => `points de la courbe d'abscisses ${g.abs} sur des nœuds du quadrillage`,
  }),
  "6gen158": fig({
    motif: re(String.raw`La courbe ci-dessous représente (?<f>${M}), (?<ou>où .+? est réel)\. (?<s>Les lignes verticales du quadrillage .+? ; les points marqués sont des nœuds)\. (?<q>Lis .+)`),
    consigne: (g) => `Chaque courbe ci-dessous représente la fonction f indiquée, ${g.ou}. ${g.s}. Pour chaque courbe, ${minusculeInitiale(g.q ?? "")}`,
    ligne: (g) => g.f ?? "",
  }),
  // 6e ch. 7, lot H (6gen100–6gen104) : la situation (ou l'équation, l'égalité, le mot) est la ligne.
  "6gen100": simple(String.raw`(?<ligne>[^\n]+)\nReconnais le type de groupement en répondant aux trois questions du cours .+, puis calcule le nombre demandé\.`, "Pour chaque situation, reconnais le type de groupement en répondant aux trois questions du cours (l'ordre compte-t-il ? la répétition est-elle permise ? tous les éléments sont-ils utilisés ?), puis calcule le nombre demandé."),
  "6gen101": { formes: [{ motif: re(String.raw`Résous l'équation (?<ligne>${M}), d'inconnue naturelle \$(?<x>[nk])\$\.`), consigne: (g) => `Résous chaque équation, d'inconnue naturelle $${g.x}$.` }] },
  // 6gen102 : seule la variante « identité » (une égalité à juger) se regroupe.
  "6gen102": simple(String.raw`On considère l'égalité (?<ligne>${M})\.\nCette égalité est-elle vraie ou fausse \? Justifie sans calculatrice, par une propriété du cours\.`, "Chaque égalité est-elle vraie ou fausse ? Justifie sans calculatrice, par une propriété du cours."),
  // 6gen103 : seule la variante « anagrammes » se regroupe (« le mot … » garde ses capitales sur papier).
  "6gen103": {
    formes: [
      {
        motif: re(String.raw`Une anagramme d'un mot [^\n]+\nCombien d'anagrammes le mot (?<w>[A-Z]+) a-t-il \? Justifie ton calcul\.`),
        consigne: "Une anagramme d'un mot est un mot (ayant un sens ou non) écrit avec toutes ses lettres et différent de lui. Combien d'anagrammes chaque mot a-t-il ? Justifie tes calculs.",
        ligne: (g) => `le mot ${g.w}`,
      },
    ],
  },
  "6gen104": simple(String.raw`(?<ligne>[^\n]+)\nCalcule ce nombre en justifiant par la méthode des étoiles et des barres\.`, "Dans chaque situation, calcule le nombre demandé en justifiant par la méthode des étoiles et des barres."),
  // 6e ch. 8, lot H1 (6gen110–6gen115) : la situation est la ligne (6gen111, 6gen114) ; 6gen110, 6gen112,
  // 6gen113, 6gen115 écartés (tableau, figure ou événements propres à l'instance dans la consigne).
  "6gen111": simple(String.raw`(?<ligne>[^\n]+)\nÉcris Y sous la forme \$Y=aX\+b\$, puis calcule \$E\(Y\)\$, \$V\(Y\)\$ et \$\\sigma\(Y\)\$ sans chercher la loi de Y\.`, "Dans chaque situation, écris Y sous la forme $Y=aX+b$, puis calcule $E(Y)$, $V(Y)$ et $\\sigma(Y)$ sans chercher la loi de Y."),
  "6gen114": simple(String.raw`(?<ligne>[^\n]+)\nLa variable X est-elle discrète ou continue \? Donne l'ensemble de ses valeurs possibles, puis dis comment on calcule une probabilité \$P\(a\\leq X\\leq b\)\$ et si \$P\(X=c\)\$ peut être non nulle\. Justifie\.`, "Dans chaque situation, la variable X est-elle discrète ou continue ? Donne l'ensemble de ses valeurs possibles, puis dis comment on calcule une probabilité $P(a\\leq X\\leq b)$ et si $P(X=c)$ peut être non nulle. Justifie."),
  // 6e ch. 9, lot H1 (6gen123–6gen127) : la donnée de l'instance (sommets, cercle et droite / point,
  // condition du lieu) est la ligne ; 6gen123 (l'énoncé EST la propriété) et 6gen125 (figure codée) écartés.
  "6gen124": simple(String.raw`Dans un repère orthonormé, on donne les points (?<ligne>\$[^$]*\$, \$[^$]*\$ et \$[^$]*\$)\.\nCalcule les coordonnées du centre de gravité G du triangle ABC\.[^\n]*alignés\.`, "Pour chaque triangle ABC, calcule les coordonnées du centre de gravité G, établis une équation cartésienne de la médiatrice de [AB] et de la hauteur issue de C, puis calcule les coordonnées du centre O du cercle circonscrit, de l'orthocentre H et du centre N du cercle des neuf points ; vérifie que O, G et H sont alignés."),
  "6gen126": {
    formes: [
      { motif: re(String.raw`Dans un repère orthonormé, on donne (?<ligne>le cercle \$[^$]*\$ et la droite \$[^$]*\$)\.\nDétermine le centre et le rayon du cercle, puis la distance du centre à la droite d\.[^\n]*`), consigne: "Dans chaque cas, détermine le centre et le rayon du cercle, puis la distance du centre à la droite d. Déduis-en la position relative de d et du cercle (sécante, tangente ou extérieure). Justifie." },
      { motif: re(String.raw`Dans un repère orthonormé, on donne (?<ligne>le cercle \$[^$]*\$ et son point \$[^$]*\$)\.\nDétermine le centre du cercle, puis une équation cartésienne de la tangente au cercle en T\.`), consigne: "Dans chaque cas, détermine le centre du cercle, puis une équation cartésienne de la tangente au cercle en T." },
      { motif: re(String.raw`Dans un repère orthonormé, on donne (?<ligne>le cercle \$[^$]*\$ et le point \$[^$]*\$), extérieur au cercle\.\nCalcule la longueur PT[^\n]*`), consigne: "Dans chaque cas, le point P est extérieur au cercle. Calcule la longueur PT d'une tangente menée de P au cercle (T est le point de contact), puis établis une équation cartésienne de chacune des deux tangentes au cercle passant par P." },
    ],
  },
  "6gen127": simple(String.raw`On cherche le lieu des points \$P\(x\\,;y\)\$ du plan (?<ligne>[^\n]+)\nQuelle est la nature de ce lieu \?[^\n]*`, "Pour chaque condition, on cherche le lieu des points $P(x\\,;y)$ du plan qui la vérifient. Quelle est la nature de ce lieu ? Donne ses éléments caractéristiques (centre et rayon, sommets, équations des droites…), s'il y en a. Justifie."),
  // 6e ch. 10, lot H1 (6gen132–6gen137) : la donnée de l'instance (équation, F / d / e, ellipse et point P)
  // est la ligne ; écartés : 6gen132 « figure » (phrase de description propre à la nature) et « optique »
  // (situation propre à l'instance), 6gen136 « aire » (angle et question dans la consigne).
  "6gen132": simple(String.raw`Dans un repère orthonormé, on donne (?<ligne>la conique d'équation \$[^$]*\$)\.\nDonne la nature de cette conique et son axe focal[^\n]*`, "Pour chaque conique, donne sa nature et son axe focal (pour une parabole : son sens d'ouverture), puis ses sommets, ses foyers et, selon sa nature, son excentricité, ses asymptotes ou sa directrice."),
  "6gen133": simple(String.raw`Dans un repère orthonormé, on donne (?<ligne>la conique d'équation \$[^$]*\$)\.\nReprésente-la[^\n]*`, "Représente chaque conique dans un repère orthonormé : place son centre (pour une parabole : son sommet), ses sommets et ses foyers, puis ce qu'il faut pour tracer ses asymptotes ou sa directrice, et trace la courbe."),
  "6gen134": simple(String.raw`Dans un repère orthonormé, une conique a pour équation (?<ligne>\$[^$]*\$)\.\nRéduis cette équation[^\n]*`, "Réduis chaque équation par une translation des axes : donne le nouveau centre (ou le sommet) Ω et l'équation réduite dans le repère translaté (x′ ; y′). Identifie la conique, puis donne, dans le repère initial, ses sommets, ses foyers et, selon le cas, ses directrices, ses asymptotes ou son paramètre et sa directrice."),
  "6gen135": simple(String.raw`Dans un repère orthonormé, on donne (?<ligne>le point \$[^$]*\$, la droite \$[^$]*\$ et le nombre \$[^$]*\$)\. On considère la conique de foyer F, de directrice d et d'excentricité e\.\nDonne la nature[^\n]*`, "Dans chaque cas, on considère la conique de foyer F, de directrice d et d'excentricité e. Donne sa nature, établis une équation cartésienne de cette conique, puis donne les coordonnées de son sommet situé entre F et d."),
  "6gen136": simple(String.raw`Dans un repère orthonormé, on donne (?<ligne>l'ellipse \$[^$]*\$, ses foyers \$[^$]*\$ et \$[^$]*\$, et son point \$[^$]*\$)\.\nCalcule l'excentricité de l'ellipse[^\n]*`, "Dans chaque cas, calcule l'excentricité de l'ellipse, puis les rayons focaux |PF| et |PF′| du point P, sans calculer de racine carrée."),
  "6gen137": {
    formes: [
      { motif: re(String.raw`Dans un repère orthonormé, on donne l'hyperbole équilatère (?<ligne>\$[^$]*\$)\. Dans le repère orthonormé \(X ; Y\) dont les axes sont ses asymptotes[^\n]*\nCalcule la demi-distance focale[^\n]*`), consigne: "Pour chaque hyperbole équilatère $\\mathcal{H}$, on note $XY=k$ (avec $k>0$) son équation dans le repère orthonormé $(X\\,;Y)$ dont les axes sont ses asymptotes (branches dans les quadrants où X et Y ont le même signe). Calcule la demi-distance focale c de $\\mathcal{H}$, puis la constante k, et donne les coordonnées des sommets de $\\mathcal{H}$ dans le repère $(X\\,;Y)$." },
      { motif: re(String.raw`Dans un repère orthonormé, on donne l'hyperbole (?<ligne>\$[^$]*\$)\. Ses asymptotes sont les axes du repère[^\n]*\nCalcule \$a\^2\$[^\n]*`), consigne: "Pour chaque hyperbole $\\mathcal{H}$, on note $X^2-Y^2=a^2$ son équation dans le repère orthonormé $(X\\,;Y)$ dont les axes sont ses axes de symétrie (l'axe des X porté par la droite $y=x$). Calcule $a^2$, puis donne, dans le repère de départ, les coordonnées des sommets et des foyers de $\\mathcal{H}$." },
    ],
  },
  // 6e ch. 10, lot E (6gen58–6gen63) : l'équation, la conique décrite ou les données (« On donne … ») sont la
  // ligne, la consigne passe à « chaque » / « Dans chaque cas ». Écartés : 6gen60 B (condition géométrique
  // longue, propre à l'instance) et 6gen63 (Transférer : miroir et rayon propres à l'instance).
  "6gen58": {
    formes: [
      { motif: re(String.raw`On donne l'équation (?<ligne>${M})\.\n(?<q>Détermine [^\n]+)`), consigne: (g) => chaque(g.q, "cette équation", "chaque équation") },
      { motif: re(String.raw`On donne la courbe ${M} d'équation (?<ligne>${M})\.\n(?<q>Détermine [^\n]+)`), consigne: (g) => (g.q ? `Pour chaque équation, on note $\\Gamma$ la courbe qu'elle décrit. ${g.q}` : null) },
    ],
  },
  "6gen59": simpleQ(String.raw`(?<ligne>[^\n]+)\.\n(?<q>Détermine [^\n]+)`),
  "6gen60": simpleQ(String.raw`On donne (?<ligne>l'ellipse [^\n]+)\.\n(?<q>Détermine [^\n]+)`),
  "6gen61": simpleQ(String.raw`(?<ligne>[^\n]+)\.\n(?<q>(?:Détermine|Montre)[ ,][^\n]+)`),
  "6gen62": simpleQ(String.raw`On donne (?<ligne>[^\n]+)\.\n(?<q>Détermine [^\n]+)`),
  // 6e ch. 9, lot E (6gen54–6gen57) : « On donne … » (les données de l'instance) est la ligne, la consigne
  // de l'énoncé papier passe à la forme « chaque ». Écartés : 6gen54 G et H (massif, dalle, miroir, billard :
  // contexte propre à l'instance), 6gen57 (Transférer : configuration de trois phrases propre à l'instance).
  "6gen54": {
    formes: [
      { motif: re(String.raw`On donne (?<ligne>[^\n]+), milieux respectifs des côtés [^\n]+ d'un triangle ${M}\.\nDétermine les coordonnées des sommets [^\n]+`), consigne: "Dans chaque cas, $A'$, $B'$ et $C'$ sont les milieux respectifs des côtés $[BC]$, $[CA]$ et $[AB]$ d'un triangle $ABC$. Détermine les coordonnées de ses sommets." },
      { motif: re(String.raw`On donne le triangle ${M} : (?<ligne>[^\n]+)\.\nLa bissectrice de l'angle [^\n]+`), consigne: "Dans chaque triangle $ABC$, la bissectrice de l'angle $\\widehat{ABC}$ coupe $[AC]$ en $I$. Détermine les coordonnées de $I$." },
      { motif: re(String.raw`On donne (?<ligne>[^\n]+)\.\nDétermine les points ${M} de ${M} tels que l'aire [^\n]+`), consigne: "Dans chaque cas, détermine les points $C$ de la droite $d$ (paramétrée par $C(t)$) tels que l'aire du triangle $ABC$ soit égale à $k$." },
      { motif: re(String.raw`Dans le triangle ${M}, on donne (?<ligne>[^\n]+)\.\nDétermine les coordonnées de ${M} et de ${M}, puis [^\n]+`), consigne: "Dans chaque triangle $ABC$, on donne le sommet $A$ et les médianes issues de $B$ et de $C$. Détermine les coordonnées de $B$ et de $C$, puis une équation de chacun des trois côtés." },
      { motif: re(String.raw`On donne les points (?<ligne>[^\n]+)\.\n(?<q>Détermine toutes les droites qui passent par [^\n]+)`), consigne: dansChaqueCas },
      { motif: re(String.raw`On donne les points (?<ligne>[^\n]+)\.\n(?<q>Détermine les coordonnées du symétrique [^\n]+)`), consigne: dansChaqueCas },
    ],
  },
  "6gen55": {
    formes: [
      { motif: re(String.raw`On donne (?:les points |le point )?(?<ligne>[^\n]+)\.\n(?<q>Détermine [^\n]+)`), consigne: dansChaqueCas },
      { motif: re(String.raw`On donne les droites (?<ligne>[^\n]+)\.\nCes trois droites forment le triangle ${M}\. (?<q>Détermine [^\n]+)`), consigne: (g) => `Dans chaque cas, les trois droites données forment un triangle $ABC$. ${g.q}` },
    ],
  },
  "6gen56": {
    formes: [
      { motif: re(String.raw`On considère l'équation (?<ligne>${M})\.\n(?<q>[^\n]+)`), consigne: (g) => chaque(g.q, "cette équation", "chaque équation") },
      { motif: re(String.raw`Le point ${M} dépend du paramètre ${M} : (?<ligne>[^\n]+)\.\n(?<q>[^\n]+)`), consigne: (g) => `Dans chaque cas, le point $P(x\\,;y)$ dépend du paramètre $t$. ${g.q}` },
      { motif: re(String.raw`On donne (?<ligne>[^\n]+)\.\n(?<q>Détermine [^\n]+)`), consigne: dansChaqueCas },
    ],
  },
  // 6gen129 (finition du lot E) : la représentation paramétrique et son intervalle sont la ligne.
  "6gen129": simple(String.raw`Dans un repère orthonormé, un point ${M} se déplace selon la représentation paramétrique (?<ligne>${M}, avec ${M})\.\nÉlimine le paramètre t pour obtenir une équation cartésienne de la courbe, puis précise la partie de cette courbe réellement décrite par M\.`, "Dans chaque cas, un point $M$ se déplace dans un repère orthonormé selon la représentation paramétrique donnée. Élimine le paramètre t pour obtenir une équation cartésienne de la courbe, puis précise la partie de cette courbe réellement décrite par M."),
  // 6e ch. 8, lot E (6gen49–6gen53) : la situation (avec sa question) est la ligne ; la consigne commune
  // est la consigne globale de l'énoncé papier. 6gen51 A et C : « Z suit 𝒩(0 ; 1) » passe dans la
  // consigne, la probabilité (ou l'égalité donnée) est la ligne. Écartés : 6gen49 A (tableau propre à
  // l'instance dans l'en-tête), 6gen49 C « imposer », 6gen51 B et E avec un groupe (vraies questions),
  // 6gen51 B, D, E (contexte et consigne propres) et 6gen52 (Transférer : contextes longs, à plusieurs lignes).
  "6gen49": {
    formes: [
      { motif: re(String.raw`(?<ligne>[^\n]+)\nDétermine la loi de [^\n]*`), consigne: "Dans chaque situation, détermine la loi de $X$, puis calcule son espérance $E(X)$. Probabilités en valeur exacte ; espérance exacte ou arrondie au centième." },
      { motif: re(String.raw`(?<ligne>[^\n]+)\nOn note \$\{?X\}?\$ le gain net[^\n]*`), consigne: "Dans chaque situation, on note $X$ le gain net du joueur (montant reçu moins la mise). Le jeu est-il favorable au joueur, défavorable ou équitable ? Justifie par un calcul." },
    ],
  },
  "6gen50": {
    formes: [
      { motif: re(String.raw`(?<ligne>[^\n]+)\nLa variable \$\{?X\}?\$ suit-elle une loi binomiale \?[^\n]*`), consigne: "Dans chaque situation, la variable $X$ suit-elle une loi binomiale ? Justifie. Si oui, donne ses paramètres $n$ et $p$ ; sinon, indique la condition qui n'est pas respectée." },
      { motif: re(String.raw`(?<ligne>[^\n]+)\nDétermine la loi de [^\n]*`), consigne: "Dans chaque situation, détermine la loi de $X$ (probabilités en valeur exacte), puis calcule $E(X)$, $V(X)$ et l'écart-type $\\sigma(X)$ (valeur exacte ou arrondie au centième)." },
      { motif: re(String.raw`(?<ligne>[^\n]+)\nRéponds en justifiant par un calcul\.`), consigne: "Dans chaque situation, réponds en justifiant par un calcul." },
    ],
  },
  "6gen51": {
    formes: [
      { motif: re(String.raw`\$\{?Z\}?\$ suit la loi normale centrée réduite ${M}\. On cherche (?<ligne>${M})\.\nCalcule cette probabilité, [^\n]*`), consigne: "$Z$ suit la loi normale centrée réduite $\\mathcal{N}(0\\,;\\,1)$. Calcule chaque probabilité, arrondie à $10^{-4}$ (table de $\\Phi$ en annexe)." },
      { motif: re(String.raw`\$\{?Z\}?\$ suit la loi normale centrée réduite ${M}\. On sait que (?<ligne>${M})\.\nDétermine \$\{?t\}?\$ au centième[^\n]*`), consigne: "$Z$ suit la loi normale centrée réduite $\\mathcal{N}(0\\,;\\,1)$. Dans chaque cas, détermine $t$ au centième (table de $\\Phi$ en annexe)." },
    ],
  },
  "6gen53": {
    formes: [
      { motif: re(String.raw`(?<ligne>[^\n]+)\nPeut-on approcher la loi de [^\n]*`), consigne: "Dans chaque situation, peut-on approcher la loi de $X$ par une loi de Poisson ? Justifie à l'aide des conditions du cours. Si oui, donne son paramètre $\\lambda$ et calcule la probabilité cherchée, arrondie à $10^{-4}$." },
      { motif: re(String.raw`(?<ligne>[^\n]+)\nCalcule cette probabilité, arrondie à [^\n]*`), consigne: "Dans chaque situation, calcule la probabilité cherchée, arrondie à $10^{-4}$." },
    ],
  },
  // 6e ch. 7, lot E (6gen43–6gen48) : la situation (avec sa question) est la ligne ; la consigne commune
  // est la consigne globale de l'énoncé papier. Énoncés à vraies questions (6gen45 C, D ; 6gen47 B) : jamais.
  "6gen43": simple(String.raw`(?<ligne>[^\n]+)\nRéponds en justifiant ta démarche\.`, "Dans chaque situation, réponds à la question en justifiant ta démarche."),
  "6gen44": simple(String.raw`(?<ligne>[^\n]+)\nRéponds en justifiant ta démarche\.`, "Dans chaque situation, réponds à la question en justifiant ta démarche."),
  "6gen46": simple(String.raw`(?<ligne>[^\n]+)\nRéponds en justifiant ta démarche\.`, "Dans chaque situation, réponds à la question en justifiant ta démarche."),
  "6gen45": {
    formes: [
      { motif: re(String.raw`On considère l'expression (?<ligne>${M})\.\nDéveloppe et réduis cette expression\.`), consigne: "Développe et réduis chaque expression." },
      {
        motif: re(String.raw`On développe (?<b>${M}) et on ordonne les termes selon les puissances décroissantes de ${M}\.\nCalcule le terme de rang ${M}, noté (?<T>${M})\.`),
        consigne: "Dans chaque développement, ordonné selon les puissances décroissantes de $x$, calcule le terme demandé.",
        ligne: (g) => `${g.b}, terme ${g.T}`,
      },
      {
        motif: re(String.raw`On développe (?<b>${M}) et on ordonne les termes selon les puissances décroissantes de ${M}\.\nCalcule le coefficient du terme en (?<x>${M})\.`),
        consigne: "Dans chaque développement, calcule le coefficient du terme demandé.",
        ligne: (g) => `${g.b}, terme en ${g.x}`,
      },
    ],
  },
  "6gen47": simple(String.raw`(?<ligne>[^\n]+)\nDonne la valeur exacte \(une fraction\) ou un arrondi au millième\.`, "Dans chaque situation, calcule la probabilité demandée. Donne chaque fois la valeur exacte (une fraction) ou un arrondi au millième."),
  "6gen48": simple(
    String.raw`(?<ligne>[^\n]+)\nDonne la valeur exacte \(une fraction\) ou un arrondi au millième \(davantage de décimales pour une très petite probabilité\)\.`,
    "Dans chaque situation, calcule la probabilité demandée. Donne chaque fois la valeur exacte (une fraction) ou un arrondi au millième (davantage de décimales pour une très petite probabilité).",
  ),
  // 6e ch. 10, lot H2 : la conique et ses données (points, famille de droites et valeur étudiée) forment la
  // ligne ; la consigne de l'énoncé papier passe à la forme « Dans chaque cas, … ». Écartés : 6gen140, 6gen141,
  // 6gen142 (situation propre à l'instance), 6gen143 (copie d'élève).
  "6gen138": { formes: [{ motif: re(String.raw`Dans un repère orthonormé, on donne (?<ligne>[^\n]+ et ses points ${M} et ${M})\.\n(?<q>Détermine une équation de la tangente [^\n]+)`), consigne: dansChaqueCas }] },
  "6gen139": { formes: [{ motif: re(String.raw`Dans un repère orthonormé, on donne (?<ligne>[^\n]+, obtenue pour ${M})\.\n(?<q>Détermine les valeurs de [^\n]+)`), consigne: dansChaqueCas }] },
  // 6gen116 : deux consignes (calculer une probabilité / retrouver z), ligne = l'événement.
  "6gen116": {
    formes: [
      {
        motif: re(String.raw`La variable \$Z\$ suit la loi normale centrée réduite ${M}\.\nÀ l'aide de la table de \$\\Phi\$, calcule (?<ligne>${M})\. Donne le résultat à quatre décimales\.`),
        consigne: "La variable $Z$ suit la loi normale centrée réduite $\\mathcal{N}(0\\,;1)$. À l'aide de la table de $\\Phi$, calcule chaque probabilité. Donne les résultats à quatre décimales.",
      },
      {
        motif: re(String.raw`La variable \$Z\$ suit la loi normale centrée réduite ${M}\.\nÀ l'aide de la table de \$\\Phi\$, détermine le réel \$z\$ tel que (?<ligne>${M})\. Donne \$z\$ au centième \(case de la table la plus proche\)\.`),
        consigne: "La variable $Z$ suit la loi normale centrée réduite $\\mathcal{N}(0\\,;1)$. À l'aide de la table de $\\Phi$, détermine le réel $z$ dans chaque cas. Donne $z$ au centième (case de la table la plus proche).",
      },
    ],
  },
  // 5e ch. 6, lot H1 : 5gen76 « forme » et « intensité » (la figure est la ligne) ; écartés : 5gen76
  // « associer » (coefficients dans la consigne), 5gen77, 5gen36, 5gen37, 5gen38 (série de données propre
  // à chaque instance, comme gen31 / gen33).
  "5gen76": fig(
    {
      motif: re(String.raw`Observe le nuage de points ci-dessous\.\nY a-t-il une relation entre x et y \? Si oui, quelle fonction pourrait ajuster ce nuage \(affine, du second degré ou exponentielle\), et comment y varie-t-il quand x augmente \? Justifie\.`),
      consigne: "Pour chaque nuage de points ci-dessous, dis s'il y a une relation entre x et y ; si oui, quelle fonction pourrait l'ajuster (affine, du second degré ou exponentielle) et comment y varie quand x augmente. Justifie.",
      ligne: () => "",
    },
    {
      motif: re(String.raw`Observe le nuage de points ci-dessous : il justifie un ajustement affine\.\nDonne le sens \(positive ou négative\) et l'intensité \(forte, moyenne, faible ou nulle\) de la corrélation entre x et y\. Justifie\.`),
      consigne: "Chaque nuage de points ci-dessous justifie un ajustement affine. Pour chacun, donne le sens (positive ou négative) et l'intensité (forte, moyenne, faible ou nulle) de la corrélation entre x et y. Justifie.",
      ligne: () => "",
    },
  ),
};

// 5e (6h), copies des générateurs de la 5e (4h) (chantier D, 26/11/2026) : mêmes énoncés papier que leurs
// originaux, donc mêmes découpes (56gen5 ← 5gen46, 56gen6 ← 5gen16). Les variantes ajoutées en fin de catalogue
// des copies ont leur propre forme quand elles se regroupent (voir chaque entrée).
REGROUPEMENTS["56gen5"] = REGROUPEMENTS["5gen46"];
REGROUPEMENTS["56gen6"] = REGROUPEMENTS["5gen16"];

// 5e (6h), nouveaux (chantier E2) : 56gen21 — la somme est la ligne, une consigne par variante (calculer,
// développer, en fonction de n ; « écrire avec Σ » et « changement d'indice » restent seuls) ; 56gen22 —
// la suite et ε sont la ligne (rationnelle et géométrique ; Fibonacci a deux vraies questions).
REGROUPEMENTS["56gen21"] = {
  formes: [
    { motif: re(String.raw`On considère la somme (?<ligne>${M})\.\nCalcule cette somme\.`), consigne: "Calcule chaque somme." },
    { motif: re(String.raw`On considère la somme (?<ligne>${M})\.\nDéveloppe cette somme, puis calcule-la\.`), consigne: "Développe chaque somme, puis calcule-la." },
    {
      motif: re(String.raw`On considère la somme (?<ligne>${M}), où \$n\$ est un naturel non nul\.\nCalcule \$S_n\$ en fonction de \$n\$\.`),
      consigne: "Calcule chaque somme en fonction du naturel non nul $n$.",
    },
  ],
};
REGROUPEMENTS["56gen22"] = {
  formes: [
    {
      motif: re(String.raw`On considère la suite définie par (?<u>${M}) pour \$\{n\\in\\mathbb\{N\}_0\}\$, et le réel (?<eps>${M})\.\nDétermine la limite \$\\ell\$ de cette suite, puis (?<q>le plus petit rang .+)`),
      consigne: (g) => `Pour chaque suite, définie pour $n\\in\\mathbb{N}_0$, détermine la limite $\\ell$, puis ${g.q}`,
      ligne: (g) => `${g.u} ; ${g.eps}`,
    },
  ],
};

// 5e (6h), nouveaux générateurs « Les nombres réels » (chantier E1, 26/11/2026). 56gen14 (quatre nombres en vraies
// questions) et 56gen17 (vraies questions, ou calcul numéroté propre à l'instance) ne se regroupent pas.
REGROUPEMENTS["56gen15"] = simple(
  String.raw`Le nombre (?<ligne>${M}) est-il rationnel ou irrationnel\s?\? Démontre ta réponse\.`,
  "Chacun des nombres suivants est-il rationnel ou irrationnel ? Démontre chaque réponse.",
);
REGROUPEMENTS["56gen16"] = {
  formes: [
    { motif: re(String.raw`Écris (?<ligne>${M}) sous forme de fraction irréductible\.`), consigne: "Écris chaque nombre sous forme de fraction irréductible." },
    {
      motif: re(String.raw`Sans effectuer la division, dis si (?<ligne>${M}) a une écriture décimale limitée ou illimitée périodique\. Justifie\.`),
      consigne: "Sans effectuer la division, dis si chaque fraction a une écriture décimale limitée ou illimitée périodique. Justifie.",
    },
    {
      motif: re(String.raw`Écris (?<ligne>${M}) sous forme décimale et donne la longueur de sa période\. Sans poser la division, combien de chiffres cette période pouvait-elle compter au plus\s?\? Justifie\.`),
      consigne: "Écris chaque fraction sous forme décimale et donne la longueur de sa période. Sans poser la division, combien de chiffres chaque période pouvait-elle compter au plus ? Justifie.",
    },
  ],
};
REGROUPEMENTS["56gen18"] = {
  formes: [
    {
      motif: re(String.raw`Résous dans (?<int>${M})\s?: (?<ligne>${M})\.`),
      consigne: (g) => `Résous dans ${g.int} chaque ${/<|>|\\leq|\\geq/.test(g.ligne ?? "") ? "inéquation" : "équation"}.`,
    },
  ],
};
REGROUPEMENTS["56gen19"] = simple(String.raw`Écris (?<ligne>${M}) sans valeur absolue\.`, "Écris chaque expression sans valeur absolue.");

// 5e (6h), « Fonctions trigonométriques », nouveaux générateurs (chantier E1, 02/12/2026). 56gen43 : la mesure est la
// ligne (une consigne par variante et par précision) ; 56gen44 : l'égalité sin θ = c (cos, tan) ; 56gen45 : le nombre
// (valeur exacte) ou l'expression E (simplifier) — vrai ou faux et cercle ont de vraies questions : seuls ; 56gen46 :
// la fonction, une consigne par liste de caractéristiques.
REGROUPEMENTS["56gen43"] = {
  formes: [
    { motif: re(String.raw`Un angle mesure (?<ligne>${M})\.\nDonne sa mesure en radians, sous la forme d'une fraction de ${M} irréductible\.`), consigne: "Donne la mesure en radians de chaque angle, sous la forme d'une fraction de $\\pi$ irréductible." },
    { motif: re(String.raw`Un angle mesure (?<ligne>${M})\.\nDonne sa mesure en radians, arrondie à ${M}\.`), consigne: "Donne la mesure en radians de chaque angle, arrondie à $10^{-4}$." },
    { motif: re(String.raw`Un angle mesure (?<ligne>${M})\.\nDonne sa mesure en degrés\.`), consigne: "Donne la mesure en degrés de chaque angle." },
    { motif: re(String.raw`Un angle mesure (?<ligne>${M})\.\nDonne sa mesure en degrés, arrondie au centième\.`), consigne: "Donne la mesure en degrés de chaque angle, arrondie au centième." },
    {
      motif: re(String.raw`Un angle orienté a pour mesure (?<ligne>${M}) \(en radians\)\.\nDétermine sa mesure principale \(valeur exacte\) et le quadrant de son point image\.`),
      consigne: "Pour chaque angle orienté (mesure en radians), détermine sa mesure principale (valeur exacte) et le quadrant de son point image.",
    },
    {
      motif: re(String.raw`Un angle orienté a pour mesure (?<ligne>${M}) \(en radians\)\.\nDétermine sa mesure principale, arrondie à ${M}, et le quadrant de son point image\.`),
      consigne: "Pour chaque angle orienté (mesure en radians), détermine sa mesure principale, arrondie à $10^{-4}$, et le quadrant de son point image.",
    },
    {
      motif: re(String.raw`Deux angles orientés ont pour mesures (?<a>${M}) et (?<b>${M}) \(en radians\)\.\nCes deux mesures sont-elles celles d'un même angle orienté\s?\? Justifie\.`),
      consigne: "Dans chaque cas, les mesures $a$ et $b$ (en radians) sont-elles celles d'un même angle orienté ? Justifie.",
      ligne: (g) => `${g.a} et ${g.b}`,
    },
  ],
};
REGROUPEMENTS["56gen44"] = simple(
  String.raw`Sur le cercle trigonométrique, repère les angles θ dont (?:le sinus|le cosinus|la tangente) vaut ${M} : (?<ligne>${M})\.\nDonne leurs deux mesures principales, arrondies au centième\.`,
  "Pour chaque égalité, repère sur le cercle trigonométrique les angles θ qui la vérifient, puis donne leurs deux mesures principales, arrondies au centième.",
);
REGROUPEMENTS["56gen45"] = {
  formes: [
    { motif: re(String.raw`On considère le nombre (?<ligne>${M})\.\nDétermine sa valeur exacte à l'aide d'un angle associé\.`), consigne: "Détermine la valeur exacte de chaque nombre à l'aide d'un angle associé." },
    {
      motif: re(String.raw`On considère l'expression (?<ligne>${M}), où ${M} est un réel\.\nSimplifie ${M} pour l'écrire avec ${M} et ${M} seulement\.`),
      consigne: "Simplifie chaque expression pour l'écrire avec $\\sin a$ et $\\cos a$ seulement ($a$ est un réel).",
    },
  ],
};
REGROUPEMENTS["56gen46"] = {
  formes: [
    {
      motif: re(String.raw`On considère la fonction (?<ligne>${M}) \(${M} en radians\)\.\nDonne (?<q>.+)\.`),
      consigne: (g) => (g.q ? `Pour chaque fonction ($x$ en radians), donne ${g.q}.` : null),
    },
  ],
};

// 5e (6h), « Fonctions trigonométriques », copies 56gen29–56gen37 (chantier D1, 02/12/2026) : énoncés d'origine
// inchangés, donc mêmes découpes que la 4h ; les variantes ajoutées ont leurs propres phrases (non regroupées si le
// motif ne les reconnaît pas — chaque exercice garde alors son énoncé complet).
REGROUPEMENTS["56gen30"] = REGROUPEMENTS["5gen6"];
REGROUPEMENTS["56gen32"] = REGROUPEMENTS["5gen12"];
REGROUPEMENTS["56gen33"] = REGROUPEMENTS["5gen51"];
REGROUPEMENTS["56gen34"] = REGROUPEMENTS["5gen8"];
REGROUPEMENTS["56gen35"] = REGROUPEMENTS["5gen52"];
REGROUPEMENTS["56gen36"] = REGROUPEMENTS["5gen9"];
REGROUPEMENTS["56gen37"] = REGROUPEMENTS["5gen53"];
// 5e (6h), « Fonctions trigonométriques », nouveaux (chantier E2, 02/12/2026) : 56gen47 — la fonction est la ligne
// (toutes les variantes sauf la grande roue, contexte propre). 56gen48–56gen50 : données propres (courbe, réglages,
// marée), pas de regroupement.
REGROUPEMENTS["56gen47"] = {
  formes: [
    {
      motif: re(String.raw`On considère la fonction (?<ligne>${M})\.\nÉcris \$f\(x\)\$ sous la forme (?<forme>${M}), avec (?<prec>${M})\. Vérifie ton résultat en calculant \$f\(0\)\$ avec les deux expressions\.`),
      consigne: (g) => `Écris chaque fonction sous la forme ${g.forme}, avec ${g.prec}. Vérifie chaque résultat en calculant $f(0)$ avec les deux expressions.`,
    },
  ],
};

// 5e (6h), « Limites et asymptotes », copies 56gen51–56gen58 (chantier D1, 04/12/2026) : énoncés d'origine inchangés,
// regroupements de la 4h (56gen58 ← 5gen67 n'en a pas).
REGROUPEMENTS["56gen51"] = REGROUPEMENTS["5gen1"];
REGROUPEMENTS["56gen52"] = REGROUPEMENTS["5gen2"];
REGROUPEMENTS["56gen53"] = REGROUPEMENTS["5gen60"];
REGROUPEMENTS["56gen54"] = REGROUPEMENTS["5gen3"];
REGROUPEMENTS["56gen55"] = REGROUPEMENTS["5gen4"];
REGROUPEMENTS["56gen56"] = REGROUPEMENTS["5gen22"];
REGROUPEMENTS["56gen57"] = REGROUPEMENTS["5gen20"];
// 5e (6h), « Limites et asymptotes » — copies 56gen59–56gen64 (chantier D2, 04/12/2026) : regroupements de la 4h.
REGROUPEMENTS["56gen59"] = REGROUPEMENTS["5gen64"];
REGROUPEMENTS["56gen60"] = REGROUPEMENTS["5gen21"];
REGROUPEMENTS["56gen62"] = REGROUPEMENTS["5gen65"];
REGROUPEMENTS["56gen64"] = REGROUPEMENTS["5gen24"];

// 5e (6h), « Limites et asymptotes », nouveaux (chantier E2, 04/12/2026) : 56gen71 (la limite est la ligne ; la fonction
// et le point pour « un seul côté » ; le théorème a un énoncé propre), 56gen72 (la limite), 56gen73 (la limite, ou la
// fonction et le point), 56gen74 (la fonction).
REGROUPEMENTS["56gen71"] = {
  formes: [
    {
      motif: re(String.raw`On considère la limite (?<ligne>${M})\.\nCalcule cette limite en écrivant la fonction comme une composée (?<gf>${M})\.`),
      consigne: (g) => `Calcule chaque limite en écrivant la fonction comme une composée ${g.gf}.`,
    },
    {
      motif: re(String.raw`On considère la fonction (?<h>${M}), près de (?<pt>${M})\.\nDe quel côté de ce nombre la fonction \$h\$ est-elle définie \? Calcule sa limite de ce côté\.`),
      consigne: "Pour chaque fonction, dis de quel côté du nombre indiqué elle est définie, puis calcule sa limite de ce côté.",
      ligne: (g) => `${g.h}, près de ${g.pt}`,
    },
  ],
};
REGROUPEMENTS["56gen72"] = simple(
  String.raw`Soit \$r\$ un nombre réel\. On considère la limite (?<ligne>${M})\.\nDiscute cette limite selon la valeur de \$r\$\.`,
  "Soit $r$ un nombre réel. Discute chaque limite selon la valeur de $r$.",
);
REGROUPEMENTS["56gen73"] = {
  formes: [
    { motif: re(String.raw`On considère la limite (?<ligne>${M})\.\nCalcule cette limite \(angles en radians\)\.`), consigne: "Calcule chaque limite (angles en radians)." },
    {
      motif: re(String.raw`On considère la fonction (?<fx>${M}), près de (?<pt>${M})\.\nCalcule les limites de \$f\$ à gauche et à droite de ce nombre \(angles en radians\)\.`),
      consigne: "Pour chaque fonction, calcule les limites à gauche et à droite du nombre indiqué (angles en radians).",
      ligne: (g) => `${g.fx}, près de ${g.pt}`,
    },
  ],
};
REGROUPEMENTS["56gen74"] = simple(
  String.raw`On considère la fonction (?<ligne>${M})\.\nDétermine le domaine de \$f\$, puis les équations de toutes ses asymptotes, en distinguant \$\+\\infty\$ et \$-\\infty\$\.`,
  "Pour chaque fonction, détermine le domaine, puis les équations de toutes ses asymptotes, en distinguant $+\\infty$ et $-\\infty$.",
);
// 5e (6h), « Limites et asymptotes », nouveaux générateurs (chantier E1, 04/12/2026). 56gen69 : la limite et f sont la
// ligne (une consigne pour le sandwich, une pour la comparaison) ; 56gen70 : les deux limites données (une consigne par
// opération, le point de la limite reste dans la ligne) ou l'expression (« technique »). 56gen66 (données ou figure
// propres), 56gen67 (tableau propre) et 56gen68 (marge numérique dans la consigne) : pas de regroupement. Même chose
// pour sa copie 5e (4h) 5gen83 (point 9 de « Fonctions : rappels et compléments »).
REGROUPEMENTS["56gen69"] = {
  formes: [
    {
      motif: re(String.raw`On cherche (?<l>${M}), avec (?<f>${M})\.\nDétermine cette limite à l'aide du théorème du sandwich, si c'est possible\. Justifie\.`),
      consigne: "Détermine chaque limite à l'aide du théorème du sandwich, si c'est possible. Justifie.",
      ligne: (g) => `${g.l}, avec ${g.f}`,
    },
    {
      motif: re(String.raw`On cherche (?<l>${M}), avec (?<f>${M})\.\nDétermine cette limite à l'aide d'un encadrement de f\(x\)\. Justifie\.`),
      consigne: "Détermine chaque limite à l'aide d'un encadrement de f(x). Justifie.",
      ligne: (g) => `${g.l}, avec ${g.f}`,
    },
  ],
};
REGROUPEMENTS["56gen70"] = {
  formes: [
    {
      motif: re(String.raw`On sait que (?<f>${M}) et que (?<g>${M})\.\nDétermine (?<op>${M}) si les règles du cours le permettent ; sinon, nomme la forme indéterminée obtenue\.`),
      consigne: (g) =>
        `Dans chaque cas, détermine la limite de ${/\\cdot/.test(g.op ?? "") ? f("f(x)\\cdot g(x)") : /\\dfrac/.test(g.op ?? "") ? f("\\dfrac{f(x)}{g(x)}") : f("f(x)+g(x)")} au même point si les règles du cours le permettent ; sinon, nomme la forme indéterminée obtenue.`,
      ligne: (g) => `${g.f} et ${g.g}`,
    },
    { motif: re(String.raw`On cherche la limite (?<ligne>${M})\.\nDétermine cette limite\. Précise la forme obtenue et la technique utilisée\.`), consigne: "Détermine chaque limite. Précise la forme obtenue et la technique utilisée." },
  ],
};

// 5e (6h), « Continuité », nouveaux générateurs (chantier GÉNÉRATEURS, 06/12/2026). 56gen75 : la fonction et le réel ;
// 56gen76 : la fonction et le réel de raccord ; 56gen78 : la fonction (ou l'équation, ou les deux fonctions) et
// l'intervalle ; 56gen79 : la fonction et l'intervalle, la précision dans la consigne (une consigne par précision).
// 56gen77 (trois nombres, une équation et un réel propres à l'instance) et 56gen80 (marge dans la consigne) : pas de
// regroupement.
REGROUPEMENTS["56gen75"] = {
  formes: [
    {
      motif: re(String.raw`On considère la fonction (?<f>${M}) et le réel (?<a>${M})\.\nLa fonction \$f\$ est-elle continue en \$a\$ \? Justifie à l'aide de la définition\.`),
      consigne: "Dans chaque cas, la fonction $f$ est-elle continue en $a$ ? Justifie à l'aide de la définition.",
      ligne: (g) => `${g.f} et ${g.a}`,
    },
  ],
};
REGROUPEMENTS["56gen76"] = {
  formes: [
    {
      motif: re(String.raw`Soit \$a\$ un nombre réel\. On considère la fonction (?<f>${M})\.\nDétermine la ou les valeurs du paramètre \$a\$ pour lesquelles \$f\$ est continue en (?<c>${M}), s'il y en a\.`),
      consigne: "Soit $a$ un nombre réel. Pour chaque fonction, détermine la ou les valeurs du paramètre $a$ pour lesquelles $f$ est continue au réel indiqué, s'il y en a.",
      ligne: (g) => `${g.f}, en ${g.c}`,
    },
  ],
};
REGROUPEMENTS["56gen78"] = {
  formes: [
    {
      motif: re(String.raw`On considère la fonction (?<f>${M}) sur l'intervalle (?<i>${M})\.\nÀ l'aide du théorème de Bolzano, que peux-tu affirmer sur les zéros de \$f\$ dans (?<o>${M}) \? Justifie\.`),
      consigne: "À l'aide du théorème de Bolzano, que peux-tu affirmer sur les zéros de chaque fonction $f$ à l'intérieur de l'intervalle indiqué ? Justifie.",
      ligne: (g) => `${g.f} sur ${g.i}`,
    },
    {
      motif: re(String.raw`On considère la fonction (?<f>${M}) et l'équation (?<eq>${M}) sur (?<i>${M})\.\nÀ l'aide du théorème de Bolzano, que peux-tu affirmer sur les solutions de cette équation dans (?<o>${M}) \? Justifie\.`),
      consigne: "À l'aide du théorème de Bolzano, que peux-tu affirmer sur les solutions de chaque équation à l'intérieur de l'intervalle indiqué ? Justifie.",
      ligne: (g) => `${g.f} : l'équation ${g.eq} sur ${g.i}`,
    },
    {
      motif: re(String.raw`On considère les fonctions (?<f>${M}) et (?<g>${M}), sur (?<i>${M})\.\nÀ l'aide du théorème de Bolzano, que peux-tu affirmer sur les points d'intersection de leurs graphiques d'abscisse comprise dans (?<o>${M}) \? Justifie\.`),
      consigne: "Dans chaque cas, que peux-tu affirmer, à l'aide du théorème de Bolzano, sur les points d'intersection des graphiques de $f$ et $g$ d'abscisse intérieure à l'intervalle indiqué ? Justifie.",
      ligne: (g) => `${g.f} et ${g.g}, sur ${g.i}`,
    },
  ],
};
REGROUPEMENTS["56gen79"] = {
  formes: [
    {
      motif: re(String.raw`On considère la fonction (?<f>${M}) sur l'intervalle (?<i>${M})(?<r> \(angles en radians\))?\.\nSi c'est possible, détermine par dichotomie un zéro de \$f\$ à (?<p>${M}) près\. Sinon, justifie\.`),
      consigne: (g) => `Si c'est possible, détermine par dichotomie un zéro de chaque fonction à ${g.p} près. Sinon, justifie.`,
      ligne: (g) => `${g.f} sur ${g.i}${g.r ? " (angles en radians)" : ""}`,
    },
  ],
};

// 5e (6h), « Dérivées et applications » : copies 56gen82–56gen91 (chantier D1, 07/12/2026) —
// `REGROUPEMENTS["56genN"] = REGROUPEMENTS["5genM"]` quand l'énoncé d'origine est inchangé.
REGROUPEMENTS["56gen82"] = REGROUPEMENTS["5gen26"];
REGROUPEMENTS["56gen83"] = REGROUPEMENTS["5gen28"];
REGROUPEMENTS["56gen85"] = REGROUPEMENTS["5gen27"];
REGROUPEMENTS["56gen87"] = REGROUPEMENTS["5gen29"];
REGROUPEMENTS["56gen90"] = REGROUPEMENTS["5gen30"];
// Copies 56gen92–56gen100 (chantier D2, 07/12/2026) : regroupements de la 4h (seuls 5gen68 et 5gen69 en ont).
REGROUPEMENTS["56gen93"] = REGROUPEMENTS["5gen69"];
REGROUPEMENTS["56gen95"] = REGROUPEMENTS["5gen68"];
// 5e (6h), « Dérivées et applications », nouveaux générateurs 56gen102–56gen105 (chantier E1, 07/12/2026). La donnée
// propre (le nombre A, la fonction et son intervalle ou son domaine) va dans la ligne ; jamais pour les vrai / faux de
// 56gen102 (deux égalités, déjà une paire) ni pour les contextes de 56gen104 (situation propre).
REGROUPEMENTS["56gen102"] = {
  formes: [
    {
      motif: re(String.raw`On considère le nombre (?<A>${M})\.\nCalcule la valeur exacte de \$A\$ sans calculatrice, en l'écrivant d'abord comme une puissance d'un nombre entier\.`),
      consigne: "Calcule la valeur exacte de chaque nombre sans calculatrice, en l'écrivant d'abord comme une puissance d'un nombre entier.",
      ligne: (g) => `${g.A}`,
    },
    {
      motif: re(String.raw`Pour \$x>0\$, on considère (?<f>${M}) et (?<g>${M})\.\nÉcris \$f\(x\)\$ sous la forme d'une puissance de \$x\$, puis écris \$g\(x\)\$ avec un radical\.`),
      consigne: "Pour $x>0$, écris chaque fonction $f$ sous la forme d'une puissance de $x$, puis chaque fonction $g$ avec un radical.",
      ligne: (g) => `${g.f} et ${g.g}`,
    },
    {
      motif: re(String.raw`Pour \$x>0\$, on considère la fonction (?<f>${M})\.\nÉcris \$f\(x\)\$ avec une puissance de \$x\$, puis calcule \$f'\(x\)\$\.`),
      consigne: "Pour $x>0$, écris chaque fonction avec une puissance de $x$, puis calcule sa dérivée.",
      ligne: (g) => `${g.f}`,
    },
  ],
};
REGROUPEMENTS["56gen103"] = {
  formes: [
    {
      motif: re(String.raw`On considère la fonction (?<f>${M})\.\nCalcule \$f'\(x\)\$(?<p_radians> \(angles en radians\))?\.`),
      consigne: "Calcule la dérivée de chaque fonction.",
      ligne: (g) => `${g.f}`,
    },
  ],
  precisions: { radians: { texte: "Les angles sont en radians." } },
};
REGROUPEMENTS["56gen104"] = {
  formes: [
    {
      motif: re(String.raw`On considère la fonction (?<f>${M}) sur l'intervalle (?<i>${M})\.\nPeut-on appliquer le théorème de Lagrange à \$f\$ sur cet intervalle \? Justifie, et dis ce qu'il permet d'affirmer\.`),
      consigne: "Peut-on appliquer le théorème de Lagrange à chaque fonction sur l'intervalle indiqué ? Justifie, et dis ce qu'il permet d'affirmer.",
      ligne: (g) => `${g.f} sur ${g.i}`,
    },
    {
      motif: re(String.raw`On considère la fonction (?<f>${M}) sur l'intervalle (?<i>${M})\.\nDétermine tous les réels (?<c>${M}) où la tangente au graphique de \$f\$ est parallèle à la sécante passant par les points d'abscisses (?<a>${M}) et (?<b>${M})\.`),
      consigne: "Pour chaque fonction, détermine tous les réels $c$ intérieurs à l'intervalle indiqué où la tangente est parallèle à la sécante qui joint les points du graphique situés aux deux bornes.",
      ligne: (g) => `${g.f} sur ${g.i}`,
    },
    {
      motif: re(String.raw`On considère la fonction (?<f>${M}) sur l'intervalle (?<i>${M})\.\nVérifie que (?<eq>${M}), puis détermine tous les réels (?<c>${M}) où la tangente au graphique de \$f\$ est horizontale\.`),
      consigne: "Pour chaque fonction, vérifie qu'elle prend la même valeur aux deux bornes de l'intervalle indiqué, puis détermine tous les réels $c$ intérieurs à cet intervalle où la tangente est horizontale.",
      ligne: (g) => `${g.f} sur ${g.i}`,
    },
  ],
};
REGROUPEMENTS["56gen105"] = {
  formes: [
    {
      motif: re(String.raw`On considère la fonction (?<f>${M}), de domaine (?<d>${M})\.\nDétermine les points critiques de \$f\$ et la nature de chacun : extremum, inflexion à tangente horizontale ou point non dérivable\. Justifie\.`),
      consigne: "Détermine les points critiques de chaque fonction et la nature de chacun : extremum, inflexion à tangente horizontale ou point non dérivable. Justifie.",
      ligne: (g) => `${g.f}, de domaine ${g.d}`,
    },
    {
      motif: re(String.raw`On considère la fonction (?<f>${M}), de domaine (?<d>${M})\.\nCalcule \$f''\(x\)\$ et détermine les points d'inflexion de \$f\$, s'il y en a\. Justifie\.`),
      consigne: "Pour chaque fonction, calcule sa dérivée seconde et détermine ses points d'inflexion, s'il y en a. Justifie.",
      ligne: (g) => `${g.f}, de domaine ${g.d}`,
    },
  ],
};
// 5e (6h), « Dérivées et applications », nouveaux (chantier E2, 07/12/2026) : 56gen106 (la limite est la ligne, même
// consigne que la forme soit indéterminée ou non), 56gen107 (la fonction et le départ). 56gen108 : contexte propre à
// chaque instance, pas de regroupement.
REGROUPEMENTS["56gen106"] = {
  formes: [
    {
      motif: re(String.raw`On considère la limite (?<l>${M})(?<r> \(angles en radians\))?\.\nCalcule cette limite, à l'aide de la règle de L'Hospital s'il y a lieu\.`),
      consigne: "Calcule chaque limite, à l'aide de la règle de L'Hospital s'il y a lieu.",
      ligne: (g) => `${g.l}${g.r ? " (angles en radians)" : ""}`,
    },
  ],
};
REGROUPEMENTS["56gen107"] = {
  formes: [
    {
      motif: re(String.raw`On considère la fonction (?<f>${M}) et le départ (?<x>${M})(?<r> \(angles en radians\))?\.\nApplique la méthode de Newton-Raphson : calcule \$x_\{2\}\$ et \$x_\{3\}\$ \(arrondis au millionième\)\. Si la suite s'approche d'un zéro de \$f\$, donne ce zéro à \$10\^\{-4\}\$ près ; sinon, explique ce qui se passe\.`),
      consigne: "Pour chaque fonction, applique la méthode de Newton-Raphson depuis le départ indiqué : calcule $x_{2}$ et $x_{3}$ (arrondis au millionième). Si la suite s'approche d'un zéro de $f$, donne ce zéro à $10^{-4}$ près ; sinon, explique ce qui se passe.",
      ligne: (g) => `${g.f}, départ ${g.x}${g.r ? " (angles en radians)" : ""}`,
    },
  ],
};
// 5e (6h), « Statistique à deux variables » : copies 56gen109–56gen118 (08/12/2026) ; regroupements de la 4h (seuls 5gen76 et
// 5gen80 en ont).
REGROUPEMENTS["56gen110"] = REGROUPEMENTS["5gen76"];
REGROUPEMENTS["56gen116"] = REGROUPEMENTS["5gen80"];
// 5e (6h), « Équations et inéquations trigonométriques » (08/12/2026) : copies 56gen119 ← 5gen10, 56gen120 ← 5gen55,
// 56gen121 ← 5gen11 (regroupements de la 4h) ; nouveaux 56gen122–56gen125 : voir plus bas.
REGROUPEMENTS["56gen119"] = REGROUPEMENTS["5gen10"];
REGROUPEMENTS["56gen120"] = REGROUPEMENTS["5gen55"];
REGROUPEMENTS["56gen121"] = REGROUPEMENTS["5gen11"];
// 5e (6h), « Équations et inéquations trigonométriques » : nouveaux 56gen122–56gen125 (08/12/2026). 56gen122 : une forme par
// variante (valeur exacte, quadrants, produit ⁄ somme) ; 56gen123–56gen125 : l'équation ⁄ l'inéquation est la ligne, la
// consigne est la même pour toutes les instances (même sans solution).
REGROUPEMENTS["56gen122"] = {
  formes: [
    { motif: re(String.raw`\n?Calcule la valeur exacte de (?<ligne>${M}) à l'aide d'une formule d'addition, sans calculatrice\.`), consigne: "Calcule la valeur exacte de chaque nombre à l'aide d'une formule d'addition, sans calculatrice." },
    { motif: re(String.raw`On sait que (?<d>.+?)\.\nCalcule la valeur exacte de (?<c>${M})\.`), consigne: "Dans chaque cas, calcule la valeur exacte du nombre demandé.", ligne: (g) => `${g.d} ; on cherche ${g.c}` },
    { motif: re(String.raw`\n?Transforme (?<ligne>${M}) en produit\.`), consigne: "Transforme chaque expression en produit." },
    { motif: re(String.raw`\n?Transforme (?<ligne>${M}) en somme ou en différence\.`), consigne: "Transforme chaque expression en somme ou en différence." },
  ],
};
REGROUPEMENTS["56gen123"] = { formes: [{ motif: re(String.raw`On considère l'équation (?<ligne>${M})\.\n(?<c>Résous cette équation .+)`), consigne: (g) => chaque(g.c, "cette équation", "chaque équation") }] };
REGROUPEMENTS["56gen124"] = {
  formes: [{ motif: re(String.raw`On considère l'équation (?<ligne>${M})\.\n(?<c>Résous cette équation .+)`), consigne: (g) => chaque(g.c?.replace("son premier membre", "le premier membre"), "cette équation", "chaque équation") }],
};
REGROUPEMENTS["56gen125"] = { formes: [{ motif: re(String.raw`On considère l'inéquation (?<ligne>${M})\.\n(?<c>Résous cette inéquation .+)`), consigne: (g) => chaque(g.c, "cette inéquation", "chaque inéquation") }] };
// --- 56gen165–176 (chantier GÉNÉRATEURS B, 5e (6h), « Géométrie analytique de l'espace », 14/12/2026). Les données (matrice,
// système, points, droites, ensemble) vont dans la LIGNE, la consigne est commune. Laissés seuls : 56gen165 « genre » (terme et
// nombre propres à l'instance dans la consigne), 56gen168 « transformation » et 56gen173 « trois plans » (données longues
// propres à l'instance), 56gen175 (détective : copie d'élève). ---
REGROUPEMENTS["56gen165"] = {
  formes: [
    {
      motif: re(String.raw`La matrice \$A=\(a_\{ij\}\)\$ est de genre (?<g>\S+ × \S+) et son terme général est (?<t>${M})\.\nÉcris la matrice A\.`),
      consigne: "Écris chaque matrice $A=(a_{ij})$, de genre et de terme général donnés.",
      ligne: (g) => `genre ${g.g}, ${g.t}`,
    },
    { motif: re(String.raw`On donne le système (?<ligne>${M}) \(inconnues x, y et z\)\.\nÉcris la matrice de ce système\.`), consigne: "Écris la matrice de chaque système (inconnues x, y et z)." },
  ],
};
REGROUPEMENTS["56gen166"] = {
  formes: [
    { motif: re(String.raw`On donne la matrice (?<ligne>${M})\.\nCalcule le déterminant de A\.`), consigne: "Calcule le déterminant de chaque matrice." },
    { motif: re(String.raw`On donne la matrice (?<ligne>${M})\.\nCalcule le déterminant de A par la règle de Sarrus\.`), consigne: "Calcule le déterminant de chaque matrice par la règle de Sarrus." },
  ],
};
REGROUPEMENTS["56gen167"] = {
  formes: [{ motif: re(String.raw`On donne la matrice (?<ligne>${M})\.\nCalcule \$\|A\|\$ en développant selon la rangée la plus pratique\.`), consigne: "Calcule le déterminant de chaque matrice en développant selon la rangée la plus pratique." }],
};
REGROUPEMENTS["56gen168"] = {
  formes: [
    {
      motif: re(String.raw`On donne la matrice (?<ligne>${M})\.\nCalcule \$\|A\|\$ par la méthode la plus directe ; si une propriété permet de conclure sans calcul, cite-la\.`),
      consigne: "Calcule le déterminant de chaque matrice par la méthode la plus directe ; si une propriété permet de conclure sans calcul, cite-la.",
    },
  ],
};
REGROUPEMENTS["56gen169"] = {
  formes: [
    {
      motif: re(String.raw`Dans un repère de l'espace, on donne les points (?<ligne>${M}, ${M} et ${M}), non alignés\.\nÉcris une équation cartésienne du plan π = \(ABC\) à l'aide d'un déterminant, sous la forme ax \+ by \+ cz = d\.`),
      consigne: "Dans un repère de l'espace, pour chaque triplet de points non alignés, écris une équation cartésienne du plan π = (ABC) à l'aide d'un déterminant, sous la forme ax + by + cz = d.",
    },
    {
      motif: re(String.raw`Dans un repère de l'espace, le plan π comprend le point (?<a>${M}) et a pour vecteurs directeurs (?<u>${M}) et (?<v>${M})\.\nÉcris une équation cartésienne du plan π à l'aide d'un déterminant, sous la forme ax \+ by \+ cz = d\.`),
      consigne: "Dans un repère de l'espace, chaque plan π comprend le point A et a pour vecteurs directeurs $\\vec{u}$ et $\\vec{v}$. Écris une équation cartésienne de chaque plan à l'aide d'un déterminant, sous la forme ax + by + cz = d.",
      ligne: (g) => `${g.a}, ${g.u} et ${g.v}`,
    },
  ],
};
REGROUPEMENTS["56gen170"] = {
  formes: [
    {
      motif: re(String.raw`On donne le système (?<s>${M}) et sa matrice (?<m>${M})\.\nRésous ce système par la méthode de Gauss \(écris chaque opération sur les lignes\), puis interprète géométriquement la solution\.`),
      consigne: "Résous chaque système par la méthode de Gauss (écris chaque opération sur les lignes), puis interprète géométriquement la solution.",
      ligne: (g) => `${g.s} de matrice ${g.m}`,
    },
  ],
};
REGROUPEMENTS["56gen171"] = { formes: [{ motif: re(String.raw`On donne le système (?<ligne>${M})\.\nRésous ce système par la règle de Cramer\.`), consigne: "Résous chaque système par la règle de Cramer." }] };
REGROUPEMENTS["56gen172"] = {
  formes: [
    { motif: re(String.raw`On donne le système (?<ligne>${M})\.\nCe système a-t-il une solution unique \? Réponds avec un minimum de calculs et justifie\.`), consigne: "Chaque système a-t-il une solution unique ? Réponds avec un minimum de calculs et justifie." },
    {
      motif: re(String.raw`On donne l'ensemble (?<ligne>${M})\.\nCet ensemble peut-il être l'ensemble des solutions d'un système d'équations linéaires à trois inconnues \? Justifie\.`),
      consigne: "Chaque ensemble peut-il être l'ensemble des solutions d'un système d'équations linéaires à trois inconnues ? Justifie.",
    },
  ],
};
REGROUPEMENTS["56gen173"] = {
  formes: [
    {
      motif: re(String.raw`Dans un repère du plan, on donne les droites (?<ligne>${M} et ${M})\.\nDétermine la position relative des droites d₁ et d₂ et l'ensemble de leurs points communs\.`),
      consigne: "Dans un repère du plan, détermine, dans chaque cas, la position relative des droites d₁ et d₂ et l'ensemble de leurs points communs.",
    },
  ],
};
REGROUPEMENTS["56gen174"] = {
  formes: [
    {
      motif: re(String.raw`On donne le système (?<ligne>${M}), où m est un paramètre réel\.\nDiscute ce système en fonction de m : pour quelles valeurs de m a-t-il une solution unique \? Que se passe-t-il pour les autres valeurs \?`),
      consigne: "Discute chaque système en fonction du paramètre réel m : pour quelles valeurs de m a-t-il une solution unique ? Que se passe-t-il pour les autres valeurs ?",
    },
  ],
};
// --- fin 56gen165–176 ---
// --- 6e (4h), « Fonctions exponentielles et logarithmes » (14/12/2026) : 64gen1–8 (GÉNÉRATEURS A). Copies de générateurs
// de la 6e (6h) : mêmes énoncés papier que leurs originaux, donc mêmes découpes. 64gen1 (← 6gen154, vraies questions) et
// 64gen2 (← 6gen146) ne se regroupaient pas en 6e (6h) : rien. 64gen6 réunit les découpes de 6gen10 (« Résous chaque
// inéquation. ») et de 6gen15 (« Résous chaque inéquation logarithmique. ») — deux consignes, donc deux groupes.
REGROUPEMENTS["64gen3"] = REGROUPEMENTS["6gen148"];
REGROUPEMENTS["64gen4"] = REGROUPEMENTS["6gen13"];
REGROUPEMENTS["64gen5"] = REGROUPEMENTS["6gen14"];
REGROUPEMENTS["64gen6"] = {
  formes: [...REGROUPEMENTS["6gen10"].formes, ...REGROUPEMENTS["6gen15"].formes],
  precisions: { ...REGROUPEMENTS["6gen10"].precisions, ...REGROUPEMENTS["6gen15"].precisions },
};
REGROUPEMENTS["64gen7"] = REGROUPEMENTS["6gen7"];
REGROUPEMENTS["64gen8"] = REGROUPEMENTS["6gen16"];
// --- fin 64gen1–8 ---
// --- 64gen9–16 (chantier GÉNÉRATEURS B, 6e (4h) « Fonctions exponentielles et logarithmes », 14/12/2026) : les copies
// reprennent le regroupement de leur générateur 6e (6h) (mêmes énoncés papier) ; 64gen10 réunit ceux de 6gen8 et 6gen20. ---
REGROUPEMENTS["64gen9"] = REGROUPEMENTS["6gen6"]!;
REGROUPEMENTS["64gen10"] = { ...REGROUPEMENTS["6gen8"]!, formes: [...REGROUPEMENTS["6gen8"]!.formes, ...REGROUPEMENTS["6gen20"]!.formes] };
// --- fin 64gen9–16 ---
// --- 64gen16–21 (chantier GÉNÉRATEURS A, 6e (4h) « Intégrales et primitives », 14/12/2026) : découpes des originaux (mêmes
// énoncés papier). 6gen78 et 6gen84 n'ont pas de regroupement. ---
REGROUPEMENTS["64gen16"] = REGROUPEMENTS["6gen23"]!;
REGROUPEMENTS["64gen17"] = REGROUPEMENTS["6gen24"]!;
REGROUPEMENTS["64gen19"] = REGROUPEMENTS["6gen25"]!;
REGROUPEMENTS["64gen20"] = REGROUPEMENTS["6gen77"]!;
// --- fin 64gen16–21 ---
// --- 64gen22–27 (chantier GÉNÉRATEURS B, 6e (4h) « Intégrales et primitives », 14/12/2026) : les copies reprennent le
// regroupement de leur générateur 6e (6h) (mêmes énoncés papier) ; 6gen29 et 6gen83 n'en ont pas. ---
REGROUPEMENTS["64gen22"] = REGROUPEMENTS["6gen26"]!;
REGROUPEMENTS["64gen24"] = REGROUPEMENTS["6gen27"]!;
// --- fin 64gen22–27 ---
// --- 64gen49–56 (chantier GÉNÉRATEURS B, 6e (4h) « Géométrie analytique de l'espace », 14/12/2026) : 64gen52 a le même énoncé
// papier que 56gen170 (système et sa matrice dans la ligne) ; 56gen173 ne se regroupait qu'en « deux droites » (famille retirée de
// 64gen53) ; 56gen159–161 et 56gen175 n'en ont pas. ---
REGROUPEMENTS["64gen52"] = REGROUPEMENTS["56gen170"]!;
// --- fin 64gen49–56 ---
// --- 64gen57–62 (chantier GÉNÉRATEURS A, 6e (4h) « Probabilité », 14/12/2026) : les copies reprennent le regroupement de
// leur générateur 6e (6h) (mêmes énoncés papier) ; seul 6gen160 en a un (variante « valeurs »). ---
REGROUPEMENTS["64gen60"] = REGROUPEMENTS["6gen160"]!;
// --- fin 64gen57–62 ---
// --- 64gen70–75 (chantier GÉNÉRATEURS A, 6e (4h) « Analyse combinatoire », 14/12/2026) : les copies reprennent le regroupement
// de leur générateur 6e (6h) quand l'énoncé papier est le même (6gen43, 6gen44, 6gen103) ; 64gen71 a sa propre consigne
// (questions 2 et 3 seulement si l'ordre compte) ; 64gen72 (plus d'équation) et 64gen74 (6gen105 n'en a pas) : aucun. ---
REGROUPEMENTS["64gen70"] = REGROUPEMENTS["6gen43"]!;
REGROUPEMENTS["64gen71"] = simple(
  String.raw`(?<ligne>[^\n]+)\nReconnais le type de groupement en répondant aux questions du cours .+, puis calcule le nombre demandé\.`,
  "Pour chaque situation, reconnais le type de groupement en répondant aux questions du cours (l'ordre compte-t-il ? si oui : la répétition est-elle permise ? tous les éléments sont-ils utilisés ?), puis calcule le nombre demandé.",
);
REGROUPEMENTS["64gen73"] = REGROUPEMENTS["6gen103"]!;
REGROUPEMENTS["64gen75"] = REGROUPEMENTS["6gen44"]!;
// --- fin 64gen70–75 ---
// --- 64gen76–82 (chantier GÉNÉRATEURS B, 6e (4h) « Analyse combinatoire », 14/12/2026) : les copies reprennent le
// regroupement de leur générateur 6e (6h) (mêmes énoncés papier) : 6gen46 (tout), 6gen47 (A), 6gen102 (identité) ; 6gen109 n'en
// a pas (copie d'élève). ---
REGROUPEMENTS["64gen76"] = REGROUPEMENTS["6gen46"]!;
REGROUPEMENTS["64gen77"] = REGROUPEMENTS["6gen47"]!;
REGROUPEMENTS["64gen78"] = REGROUPEMENTS["6gen102"]!;
// --- fin 64gen76–82 ---
// --- 64gen83–89 (chantier GÉNÉRATEURS A, 6e (4h) « Variables aléatoires et lois de probabilités », 15/12/2026) : les copies
// reprennent le regroupement de leur générateur 6e (6h) (mêmes énoncés papier) : 6gen49, 6gen50, 6gen114 ; 6gen110, 6gen112,
// 6gen113, 6gen115 n'en ont pas (tableau, figure ou événements propres à l'instance). ---
REGROUPEMENTS["64gen83"] = REGROUPEMENTS["6gen49"]!;
REGROUPEMENTS["64gen85"] = REGROUPEMENTS["6gen50"]!;
REGROUPEMENTS["64gen88"] = REGROUPEMENTS["6gen114"]!;
// --- fin 64gen83–89 ---
// --- 64gen90–99 (chantier GÉNÉRATEURS B, 6e (4h) « Variables aléatoires et lois de probabilités », 15/12/2026) : les copies
// reprennent le regroupement de leur générateur 6e (6h) quand il en a un qui s'applique (mêmes énoncés papier) : 6gen116 (tout),
// 6gen53 (tout). 6gen51 : son regroupement ne vise que les familles A et C, retirées de 64gen90 ; 6gen117, 6gen118, 6gen120, 6gen122 n'en
// ont pas. ---
REGROUPEMENTS["64gen91"] = REGROUPEMENTS["6gen116"]!;
REGROUPEMENTS["64gen95"] = REGROUPEMENTS["6gen53"]!;
// --- fin 64gen90–99 ---
