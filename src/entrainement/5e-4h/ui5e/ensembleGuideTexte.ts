import type { EnsembleReelGuide } from "../core5e/domaineDefinition.types";
import type { DefinitionEcrans } from "./ecransTrigo.types";
import { decoderLigne, encoderLigne, VALEUR_VIDE } from "./ecransTrigo.types";

/**
 * Ensemble construit avec `EnsembleReelGuideBuilder` (« ℝ (tout) », « ℝ (sauf) », « Intervalle(s) », « ∅ (vide) »)
 * → écriture lue par les vérifications qui lisaient un ensemble TAPÉ (`lireEnsemble` de `moteur5e/ensemblesReels.ts`) :
 * « ℝ », « ℝ ∖ {a ; b} », « ]−∞ ; a] ∪ [b ; +∞[ », « ∅ ». Partagé par le mode « ensemble » du socle d'écrans
 * (`EtapeEcransTrigo`, lot 2 de la saisie) et par les écrans « voie 1 » du lot 1 (`5e-6h/commun56/ecransVoie1.tsx`).
 */
export function guideVersTexte(g: EnsembleReelGuide): string {
  if (g.forme === "reel") return "ℝ";
  if (g.forme === "prive_points") return `ℝ ∖ {${g.points.map(nombreVersTexte).join(" ; ")}}`;
  if (g.morceaux.length === 0) return "∅";
  return g.morceaux
    .map((m) => `${m.infInclus && m.inf !== null ? "[" : "]"}${m.inf === null ? "-∞" : nombreVersTexte(m.inf)} ; ${m.sup === null ? "+∞" : nombreVersTexte(m.sup)}${m.supInclus && m.sup !== null ? "]" : "["}`)
    .join(" ∪ ");
}

/** Borne lue par le constructeur (entier, décimal ou fraction a/b) → écriture exacte « a/b » (les lecteurs
 * rationnels comparent des fractions exactes). */
export function nombreVersTexte(x: number): string {
  if (Number.isInteger(x)) return String(x);
  for (let d = 2; d <= 10000; d++) {
    const n = Math.round(x * d);
    if (Math.abs(n / d - x) < 1e-12 * Math.max(1, Math.abs(x))) return `${n}/${d}`;
  }
  return String(x);
}

/** Lignes du mode « intervalles » du socle (crochets à bascule, bornes tapées) → écriture lue par `lireEnsemble`
 * (« ]−inf ; 2] ∪ [3 ; 3] », « ∅ ») ; une saisie qui n'est pas en lignes est rendue telle quelle. */
export function lignesVersTexte(valeurs: string[]): string {
  if (valeurs.length === 1 && valeurs[0] === VALEUR_VIDE) return "∅";
  if (!valeurs.every((v) => v.includes("\u0001"))) return valeurs.join(" ");
  return valeurs
    .map((v) => {
      const l = decoderLigne(v);
      return `${l.ouvrant}${l.gauche.trim()} ; ${l.droite.trim()}${l.fermant}`;
    })
    .join(" ∪ ");
}

/** Nombre simple (entier, décimal à virgule ou point, fraction a/b, « −∞ » / « +∞ ») ; `null` sinon. */
function evaluerSimple(s: string): number | null {
  const t = s.replace(/[−–—]/g, "-").replace(/\s+/g, "").replace(",", ".");
  if (/^-(∞|inf)$/i.test(t)) return -Infinity;
  if (/^\+?(∞|inf)$/i.test(t)) return Infinity;
  const m = /^(-?\d+(?:\.\d+)?)(?:\/(\d+(?:\.\d+)?))?$/.exec(t);
  if (!m) return null;
  return m[2] === undefined ? Number(m[1]) : Number(m[1]) / Number(m[2]);
}

/** Borne écrite par le constructeur → borne d'une ligne (« −∞ » / « +∞ » → « -inf » / « +inf », le reste tel quel). */
function borneLigne(s: string): string {
  const t = s.trim();
  if (/^[-−]\s*∞$/.test(t)) return "-inf";
  if (/^\+?\s*∞$/.test(t)) return "+inf";
  return t;
}

/**
 * Texte d'un ensemble CONSTRUIT (`EnsembleReelGuideBuilder` : `guideVersTexte`, ou mode exact `texteEnsemble` —
 * « ℝ », « ℝ ∖ {a ; b} », « {a ; b} », « [a ; b] ∪ ]c ; +∞[ », « ∅ ») → lignes d'intervalles encodées, lues par les
 * vérifications écrites pour l'écran « intervalles » (lot 3 de la saisie : 5gen62, 6gen154, 6gen157–6gen159…).
 * `evaluer` (valeur numérique d'une borne, `null` si illisible) sert seulement à ranger les valeurs exclues de « ℝ (sauf) »
 * dans l'ordre ; sans valeur lisible, l'ordre de saisie est gardé (la vérification lit ensuite chaque borne). Un texte qui
 * n'est pas un ensemble construit est rendu tel quel (une seule « ligne » illisible).
 */
export function texteEnsembleVersLignes(texte: string, evaluer: (s: string) => number | null = evaluerSimple): string[] {
  const t = texte.trim();
  const ligne = (o: "[" | "]", a: string, b: string, f: "[" | "]") => encoderLigne({ ouvrant: o, gauche: a, droite: b, fermant: f });
  if (t === "∅") return [VALEUR_VIDE];
  if (t === "ℝ") return [ligne("]", "-inf", "+inf", "[")];
  const sauf = /^ℝ\s*∖\s*\{([\s\S]*)\}$/.exec(t);
  if (sauf) {
    const pts = sauf[1].split(" ; ").map((x) => x.trim());
    const v = pts.map((x) => evaluer(x));
    const ranges = v.every((x) => x !== null) ? pts.map((p, i) => ({ p, x: v[i] as number })).sort((a, b) => a.x - b.x).map((o) => o.p) : pts;
    const bornes = ["-inf", ...ranges, "+inf"];
    return bornes.slice(0, -1).map((a, i) => ligne("]", a, bornes[i + 1], "["));
  }
  const valeurs = /^\{([\s\S]*)\}$/.exec(t);
  if (valeurs) return valeurs[1].split(" ; ").map((x) => ligne("[", x.trim(), x.trim(), "]"));
  const morceaux = t.split(" ∪ ").map((m) => /^([[\]])([\s\S]*?) ; ([\s\S]*)([[\]])$/.exec(m.trim()));
  if (morceaux.length === 0 || morceaux.some((m) => m === null)) return [t];
  return morceaux.map((m) => ligne(m![1] as "[" | "]", borneLigne(m![2]), borneLigne(m![3]), m![4] as "[" | "]"));
}

/** Valeurs transmises par l'écran : texte d'un ensemble construit → lignes encodées ; lignes déjà encodées (ou ∅) : telles
 * quelles. À placer devant une vérification écrite pour l'écran « intervalles ». */
export function lignesDeSaisie(valeurs: string[], evaluer?: (s: string) => number | null): string[] {
  if (valeurs.length !== 1 || valeurs[0] === VALEUR_VIDE || valeurs[0].includes("\u0001")) return valeurs;
  return texteEnsembleVersLignes(valeurs[0], evaluer);
}

/** Ensemble construit → lignes d'intervalles encodées (mode « intervalles » du socle, lecture `lireEnsembleSaisi`). */
export function guideVersLignes(g: EnsembleReelGuide): string[] {
  const ligne = (o: "[" | "]", a: string, b: string, f: "[" | "]") => encoderLigne({ ouvrant: o, gauche: a, droite: b, fermant: f });
  if (g.forme === "reel") return [ligne("]", "-inf", "+inf", "[")];
  if (g.forme === "prive_points") {
    const pts = [...g.points].sort((a, b) => a - b).map(nombreVersTexte);
    const bornes = ["-inf", ...pts, "+inf"];
    return bornes.slice(0, -1).map((a, i) => ligne("]", a, bornes[i + 1], "["));
  }
  if (g.morceaux.length === 0) return [VALEUR_VIDE];
  return g.morceaux.map((m) => ligne(m.infInclus && m.inf !== null ? "[" : "]", m.inf === null ? "-inf" : nombreVersTexte(m.inf), m.sup === null ? "+inf" : nombreVersTexte(m.sup), m.supInclus && m.sup !== null ? "]" : "["));
}

/**
 * Définition d'ÉCRAN (lot 3 de la saisie) : les écrans « intervalles » (crochets à bascule, bornes tapées) des phases
 * où `prefixe` rend une étiquette deviennent des écrans d'ensemble CONSTRUIT avec le constructeur du professeur
 * (`EnsembleReelGuideBuilder` en mode exact : « ℝ (tout) », « ℝ (sauf) », « Intervalle(s) », « ∅ (vide) » si `avecVide`,
 * bornes √ / π gardées telles qu'écrites). Le texte construit est converti en lignes (`lignesDeSaisie`) avant la
 * vérification d'origine, qui lit donc exactement ce qu'elle lisait. Le papier ne lit pas la définition.
 */
export function avecEnsemblesConstruits<E, P extends string>(def: DefinitionEcrans<E, P>, prefixe: (e: E, p: P) => string | null, options?: { avecVide?: (e: E, p: P) => boolean; evaluer?: (s: string) => number | null }): DefinitionEcrans<E, P> {
  const conv = (e: E, p: P, v: string[]) => (prefixe(e, p) !== null ? lignesDeSaisie(v, options?.evaluer) : v);
  const self: DefinitionEcrans<E, P> = {
    ...def,
    mode: (e, p) => {
      const pre = prefixe(e, p);
      return pre === null ? def.mode(e, p) : { type: "ensemble", prefixApercu: pre, avecVide: options?.avecVide?.(e, p) ?? false, exact: true };
    },
    diagnostiquer: (e, p, v) => def.diagnostiquer(e, p, conv(e, p, v)),
    piege: (e, p, v) => def.piege(e, p, conv(e, p, v)),
  };
  if (def.approchee) self.approchee = (e, p, v) => def.approchee!(e, p, conv(e, p, v));
  if (def.aReprendre) self.aReprendre = (e, p, v) => def.aReprendre!(e, p, conv(e, p, v));
  return self;
}
